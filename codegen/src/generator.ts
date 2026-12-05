import { mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { camelCase, kebabCase, snakeCase } from "change-case";
import { OpenAPIV3, type OpenAPIV3_1 } from "openapi-types";
import { format } from "prettier";
import { annotationsForOperation } from "./annotations.js";
import { EXCLUDED_OPERATION_IDS } from "./exclusions.js";
import { formatPropertyKey, toTemplateLiteral } from "./utils.js";
import {
  collectObjectFields,
  type ObjectField,
  type SchemaToZodOptions,
  schemaToZod,
} from "./zod.js";

type NormalizedField = ObjectField & {
  originalName: string;
  description?: string;
  location?: "path" | "query" | "body";
};

type OperationDetails = {
  tag: string;
  path: string;
  method: string;
  operationId: string;
  summary: string;
  description: string;
  sdkMethod: string;
  toolConst: string;
  toolName: string;
  paramConst: string;
  resultConst: string;
  pathParams: NormalizedField[];
  queryParams: NormalizedField[];
  bodyFields: NormalizedField[];
  bodyDescription?: string;
  responses?: OpenAPIV3_1.ResponsesObject;
  oauthScopes: string[];
  annotations: ReturnType<typeof annotationsForOperation>;
};

export type CodegenOptions = {
  outputDir: string;
};

const HTTP_METHODS = [
  OpenAPIV3.HttpMethods.GET,
  OpenAPIV3.HttpMethods.POST,
  OpenAPIV3.HttpMethods.PUT,
  OpenAPIV3.HttpMethods.PATCH,
  OpenAPIV3.HttpMethods.DELETE,
];

export async function generate(
  spec: OpenAPIV3_1.Document,
  options: CodegenOptions,
) {
  const excludedOperationIds = new Set<string>(EXCLUDED_OPERATION_IDS);
  const operationsByTag = collectOperations(spec, excludedOperationIds);
  if (!operationsByTag) {
    return;
  }

  const entries = Array.from(operationsByTag.entries()).sort(([a], [b]) =>
    a.localeCompare(b),
  );
  const generatedTagDirs = new Set(entries.map(([tag]) => kebabCase(tag)));
  const entryModes = getTransactionEntryModes(spec);
  const schemaOptions = {
    enumAliases: entryModes
      ? new Map([[entryModes.schema, entryModes.aliases]])
      : undefined,
  };

  cleanupStaleGeneratedTagDirs(options.outputDir, generatedTagDirs);

  for (const [tag, operations] of entries) {
    const tagDir = resolve(options.outputDir, kebabCase(tag));
    mkdirSync(tagDir, { recursive: true });
    await writeParametersFile(tagDir, operations, schemaOptions);
    await writeToolsFile(tagDir, operations, tag, entryModes);
    await writeIndexFile(tagDir, operations);
  }

  await writeRegistryFile(options.outputDir, entries);
}

// The transaction API uses lowercase entry modes. Keep the uppercase forms
// that toolkit callers have used and translate them when sending filters.
function getTransactionEntryModes(spec: OpenAPIV3_1.Document) {
  const schema = spec.components?.schemas?.EntryMode;
  if (!schema || "$ref" in schema || !schema.enum?.length) return;
  const modes = schema.enum.filter(
    (value): value is string => typeof value === "string",
  );
  if (modes.length !== schema.enum.length) return;

  const canonical = new Set(modes);
  const aliases = modes
    .map(
      (mode) =>
        [
          mode === "na" ? "N/A" : mode.toUpperCase().replaceAll(" ", "_"),
          mode,
        ] as const,
    )
    .filter(([alias]) => !canonical.has(alias));
  if (aliases.length === 0) return;

  return {
    schema,
    aliases: aliases.map(([alias]) => alias),
    wireValues: Object.fromEntries([
      ...modes.map((mode) => [mode, mode] as const),
      ...aliases,
    ]),
  };
}

function cleanupStaleGeneratedTagDirs(
  outputDir: string,
  generatedTagDirs: Set<string>,
) {
  for (const entry of readdirSync(outputDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) {
      continue;
    }

    if (generatedTagDirs.has(entry.name)) {
      continue;
    }

    const dirPath = resolve(outputDir, entry.name);
    const filenames = new Set(readdirSync(dirPath));
    const looksGenerated =
      filenames.has("index.ts") &&
      filenames.has("parameters.ts") &&
      filenames.has("tools.ts");

    if (looksGenerated) {
      rmSync(dirPath, { recursive: true, force: true });
    }
  }
}

function collectOperations(
  spec: OpenAPIV3_1.Document,
  excludedOperationIds: Set<string>,
) {
  const map = new Map<string, OperationDetails[]>();

  for (const [path, pathItem] of Object.entries(spec.paths ?? {})) {
    if (!pathItem) continue;

    const sharedParams = pathItem.parameters ?? [];

    for (const method of HTTP_METHODS) {
      const operation = pathItem[method];
      if (!operation) {
        continue;
      }

      if ("$ref" in operation) {
        continue;
      }

      if (
        !operation.operationId ||
        !operation.tags ||
        operation.tags.length === 0
      ) {
        continue;
      }

      if (operation.deprecated) {
        continue;
      }

      const tag = operation.tags[0]!;
      const operationId = operation.operationId;
      if (excludedOperationIds.has(operationId)) {
        continue;
      }
      const description = (operation.description ?? "").trim();
      const summary = (operation.summary ?? "").trim();

      const nameOverride =
        typeof (operation as Record<string, unknown>)["x-codegen"] === "object"
          ? // biome-ignore lint/suspicious/noExplicitAny: necessary
            ((operation as Record<string, any>)["x-codegen"]?.method_name as
              | string
              | undefined)
          : undefined;
      const sdkMethod = camelCase(nameOverride ?? operationId);
      const toolConst = camelCase(operationId);
      const paramConst = `${toolConst}Parameters`;
      const resultConst = `${toolConst}Result`;
      const toolName = snakeCase(operationId);

      const allParams = [
        ...sharedParams,
        ...(operation.parameters ?? []),
      ] as OpenAPIV3_1.ParameterObject[];
      const normalized = normalizeParameters(allParams);

      const pathParams = normalized.filter(
        (param) => param.location === "path",
      );
      const queryParams = normalized.filter(
        (param) => param.location === "query",
      );

      const { bodyFields, bodyDescription } = normalizeRequestBody(
        operation.requestBody as OpenAPIV3_1.RequestBodyObject | undefined,
      );

      const details: OperationDetails = {
        tag,
        path,
        method,
        operationId,
        summary,
        description,
        sdkMethod,
        toolConst,
        toolName,
        paramConst,
        resultConst,
        pathParams,
        queryParams,
        bodyFields,
        bodyDescription,
        responses: operation.responses,
        oauthScopes: collectOAuthScopes(spec, operation),
        annotations: annotationsForOperation(operationId, method),
      };

      const existing = map.get(tag);
      if (existing) {
        existing.push(details);
      } else {
        map.set(tag, [details]);
      }
    }
  }

  for (const [, list] of map) {
    list.sort((a, b) => a.operationId.localeCompare(b.operationId));
  }

  return map;
}

function collectOAuthScopes(
  spec: OpenAPIV3_1.Document,
  operation: OpenAPIV3_1.OperationObject,
) {
  const securityRequirements = operation.security ?? spec.security ?? [];
  const scopes = new Set<string>();

  for (const requirement of securityRequirements) {
    for (const [schemeName, schemeScopes] of Object.entries(requirement)) {
      if (!Array.isArray(schemeScopes)) {
        continue;
      }

      const scheme = spec.components?.securitySchemes?.[schemeName];
      if (
        scheme &&
        !("$ref" in scheme) &&
        scheme.type !== "oauth2" &&
        scheme.type !== "openIdConnect"
      ) {
        continue;
      }

      for (const scope of schemeScopes) {
        if (typeof scope === "string" && scope.length > 0) {
          scopes.add(scope);
        }
      }
    }
  }

  return Array.from(scopes).sort((a, b) => a.localeCompare(b));
}

function normalizeParameters(params: OpenAPIV3_1.ParameterObject[]) {
  const seen = new Map<
    string,
    NormalizedField & { location: "path" | "query" }
  >();

  for (const param of params) {
    if (!param || (param.in !== "path" && param.in !== "query")) {
      continue;
    }
    const schema = resolveParameterSchema(param);
    if (!schema) continue;

    const name =
      param.in === "path"
        ? camelCase(param.name)
        : schema.type === "array" && param.name.endsWith("[]")
          ? param.name.slice(0, -2)
          : param.name;
    const key = `${param.in}:${name}`;

    if (seen.has(key)) {
      continue;
    }

    seen.set(key, {
      name,
      originalName: param.name,
      schema: schema as OpenAPIV3_1.SchemaObject,
      required: param.required ?? param.in === "path",
      description: param.description,
      location: param.in,
    });
  }

  return Array.from(seen.values());
}

function resolveParameterSchema(param: OpenAPIV3_1.ParameterObject) {
  if (param.schema) {
    return param.schema as OpenAPIV3_1.SchemaObject;
  }

  const content = param.content ?? {};
  const first = content["application/json"] ?? Object.values(content)[0];
  return first?.schema as OpenAPIV3_1.SchemaObject | undefined;
}

function normalizeRequestBody(requestBody?: OpenAPIV3_1.RequestBodyObject) {
  if (!requestBody || !requestBody.content) {
    return { bodyFields: [], bodyDescription: undefined };
  }

  const jsonContent =
    requestBody.content["application/json"] ??
    requestBody.content["application/x-www-form-urlencoded"] ??
    Object.values(requestBody.content)[0];

  const schema = jsonContent?.schema as OpenAPIV3_1.SchemaObject | undefined;
  if (!schema) {
    return { bodyFields: [], bodyDescription: undefined };
  }

  const fields = collectObjectFields(schema).map((field) => ({
    ...field,
    originalName: field.name,
  }));

  return {
    bodyFields: fields,
    bodyDescription: schema.description?.trim(),
  };
}

async function writeParametersFile(
  dir: string,
  operations: OperationDetails[],
  schemaOptions: SchemaToZodOptions,
) {
  const parts: string[] = [`import { z } from "zod";`, ""];

  for (const operation of operations) {
    parts.push(
      `export const ${operation.paramConst} = ${buildParameterSchema(operation, schemaOptions)};`,
      "",
    );
    parts.push(
      `export const ${operation.resultConst} = ${buildResultSchema(operation, schemaOptions)};`,
      "",
    );
  }

  const content = await format(parts.join("\n").trimEnd(), {
    parser: "typescript",
  });
  writeFileSync(join(dir, "parameters.ts"), `${content}\n`);
}

function buildParameterSchema(
  operation: OperationDetails,
  schemaOptions: SchemaToZodOptions,
) {
  const fields = [
    ...operation.pathParams,
    ...operation.queryParams,
    ...operation.bodyFields,
  ];
  const shape: string[] = [];

  for (const field of fields) {
    const schemaResult = schemaToZod(field.schema, schemaOptions);
    let expr = schemaResult.code;
    if (!field.required) {
      expr += ".optional()";
    }

    if (!schemaResult.hasDescription && field.description) {
      expr += `.describe(${toTemplateLiteral(field.description)})`;
    }

    shape.push(`${formatPropertyKey(field.name)}: ${expr}`);
  }

  let expression = `z.object({${shape.length > 0 ? `\n  ${shape.join(",\n  ")}\n` : ""}})`;

  if (operation.bodyDescription) {
    expression += `.describe(${toTemplateLiteral(operation.bodyDescription)})`;
  }

  return expression;
}

function buildResultSchema(
  operation: OperationDetails,
  schemaOptions: SchemaToZodOptions,
) {
  const responses = operation.responses ?? operation.responses;
  if (!responses || typeof responses !== "object") {
    return "z.any()";
  }

  // Collect all 2xx responses
  const successEntries = Object.entries(responses)
    .filter(([code]) => /^2\d\d$/.test(code))
    .sort(([a], [b]) => a.localeCompare(b));

  // If no explicit 2xx, fall back to the first response if present
  const [, responseObj] =
    successEntries[0] ?? Object.entries(responses)[0] ?? [];

  if (!responseObj || typeof responseObj !== "object") {
    return "z.any()";
  }

  const resp = responseObj as OpenAPIV3_1.ResponseObject;
  const content = resp.content;
  if (!content || typeof content !== "object") {
    return "z.any()";
  }

  // Prioritize JSON types, fall back to first available
  const json =
    content["application/json"] ??
    content["application/*+json"] ??
    Object.values(content)[0];

  if (!json || !json.schema) {
    return "z.any()";
  }

  const schema = json.schema as OpenAPIV3_1.SchemaObject;
  const schemaResult = schemaToZod(schema, {
    ...schemaOptions,
    allowNullableAdditionalProperties: true,
    looseEmptyObject: true,
    passthroughObjects: true,
  });

  let expr = schemaResult.code;

  // Add description if the schema did not already include one
  if (!schemaResult.hasDescription && typeof resp.description === "string") {
    expr += `.describe(${toTemplateLiteral(resp.description.trim())})`;
  }

  return expr;
}

async function writeToolsFile(
  dir: string,
  operations: OperationDetails[],
  tag: string,
  entryModes?: ReturnType<typeof getTransactionEntryModes>,
) {
  const resourceProperty = camelCase(tag);
  const paramImports = operations.map((op) => op.paramConst).join(",\n  ");
  const resultImports = operations.map((op) => op.resultConst).join(",\n  ");

  const parts: string[] = [
    `import type SumUp from "@sumup/sdk";`,
    `import type { Tool } from "../types";`,
    "",
    `import {`,
    `  ${paramImports},`,
    `  ${resultImports}`,
    `} from "./parameters";`,
    "",
  ];

  const normalizedOperation =
    entryModes &&
    operations.find(
      (operation) =>
        operation.operationId === "ListTransactionsV2.1" &&
        operation.queryParams.some(
          (field) =>
            field.name === "entry_modes" &&
            field.schema.type === "array" &&
            field.schema.items === entryModes.schema,
        ),
    );
  if (normalizedOperation && entryModes) {
    parts.push(
      `const transactionEntryModes = ${JSON.stringify(entryModes.wireValues)} as const;`,
      "",
    );
  }

  for (const operation of operations) {
    const pathNames = operation.pathParams.map((param) => param.name);
    const hasPathParams = pathNames.length > 0;
    const destructured = hasPathParams
      ? `{ ${pathNames.join(", ")}, ...args }`
      : "args";
    const requestArgs =
      operation === normalizedOperation
        ? "{ ...args, entry_modes: args.entry_modes?.map((mode) => transactionEntryModes[mode]) }"
        : "args";
    const callArgs = [...pathNames, requestArgs];
    const description = operation.description
      ? toTemplateLiteral(operation.description)
      : "`No description provided.`";

    parts.push(
      `export const ${operation.toolConst}: Tool<typeof ${operation.paramConst}, typeof ${operation.resultConst}> = {`,
      `  name: ${JSON.stringify(operation.toolName)},`,
      `  title: ${toTemplateLiteral(operation.summary)},`,
      `  description: ${description},`,
      `  parameters: ${operation.paramConst},`,
      `  result: ${operation.resultConst},`,
      `  callback: async (`,
      `    sumup: SumUp,`,
      `    ${destructured},`,
      `  ) => {`,
      `    return await sumup.${resourceProperty}.${operation.sdkMethod}(${callArgs.join(", ")});`,
      `  },`,
      `  annotations: {`,
      `    title: ${toTemplateLiteral(operation.summary)},`,
      `    readOnly: ${operation.annotations.readOnly},`,
      `    openWorld: ${operation.annotations.openWorld},`,
      `    requiresApproval: ${!operation.annotations.readOnly},`,
      `    destructive: ${operation.annotations.destructive},`,
      `    idempotent: ${operation.method === OpenAPIV3.HttpMethods.PUT},`,
      `    oauthScopes: [${operation.oauthScopes.map((scope) => JSON.stringify(scope)).join(", ")}],`,
      `  },`,
      `};`,
      "",
    );
  }

  const content = await format(parts.join("\n").trimEnd(), {
    parser: "typescript",
  });
  writeFileSync(join(dir, "tools.ts"), `${content}\n`);
}

async function writeIndexFile(dir: string, operations: OperationDetails[]) {
  const params = operations.map((op) => op.paramConst).join(",\n  ");
  const tools = operations.map((op) => op.toolConst).join(",\n  ");

  const code = [
    `export {`,
    `  ${params}`,
    `} from "./parameters";`,
    `export {`,
    `  ${tools}`,
    `} from "./tools";`,
  ].join("\n");

  const content = await format(code, { parser: "typescript" });
  writeFileSync(join(dir, "index.ts"), `${content}\n`);
}

async function writeRegistryFile(
  outputDir: string,
  entries: [string, OperationDetails[]][],
) {
  const parts = [
    "// Generated by @sumup/agent-toolkit-codegen. Do not edit manually.",
    `import type { Tool } from "./types";`,
    "",
  ];
  const registeredOperations: OperationDetails[] = [];
  for (const [tag, operations] of entries) {
    registeredOperations.push(...operations);
    parts.push(
      `import { ${operations.map((operation) => operation.toolConst).join(", ")} } from "./${kebabCase(tag)}";`,
    );
  }

  registeredOperations.sort((a, b) => a.toolConst.localeCompare(b.toolConst));

  parts.push(
    "",
    "/** Names of tools available for registration, excluding unsupported operations. */",
    `export type ToolName = ${registeredOperations.map((operation) => JSON.stringify(operation.toolName)).join(" | ") || "never"};`,
    "",
    "export const registerTools = (reg: (tool: Tool) => void) => {",
    ...registeredOperations.map(
      (operation) => `  reg(${operation.toolConst});`,
    ),
    "};",
  );

  const content = await format(parts.join("\n"), { parser: "typescript" });
  writeFileSync(join(outputDir, "registry.ts"), `${content}\n`);
}
