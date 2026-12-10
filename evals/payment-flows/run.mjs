import assert from "node:assert/strict";
import { cpSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

const cases = {
  "hosted-checkout": {
    order: {
      id: "order-103", checkout_id: "checkout-103", checkout_reference: "order-103-attempt-1",
      merchant_code: "MHOSTED", amount: 17.50, currency: "EUR", fulfilled: false,
    },
    notification: { event_type: "CHECKOUT_STATUS_CHANGED", id: "checkout-103" },
    payment: {
      id: "checkout-103", checkout_reference: "order-103-attempt-1", merchant_code: "MHOSTED",
      amount: 17.50, currency: "EUR", status: "PAID",
    },
    lookupArgs: ["checkout-103"],
    mismatches: {
      id: "another-checkout", checkout_reference: "another-order", merchant_code: "MOTHER",
      amount: 18.50, currency: "GBP",
    },
    earlyEvent: { id: "checkout-103", status: "PAID" },
    earlyEventName: "browser return",
  },
  "cloud-api": {
    order: {
      id: "order-204", client_transaction_id: "56152f2c-9a7f-4bb4-abe4-18b22acabecc",
      merchant_code: "MSOLO", amount_minor: 1550, currency: "EUR", fulfilled: false,
    },
    notification: {
      event_type: "solo.transaction.updated",
      payload: {
        client_transaction_id: "56152f2c-9a7f-4bb4-abe4-18b22acabecc",
        merchant_code: "MSOLO",
        status: "successful",
      },
    },
    payment: { merchant_code: "MSOLO", amount: 15.50, currency: "EUR", status: "SUCCESSFUL" },
    lookupArgs: ["MSOLO", "56152f2c-9a7f-4bb4-abe4-18b22acabecc"],
    mismatches: { merchant_code: "MOTHER", amount: 15.49, currency: "GBP" },
    earlyEvent: { data: { client_transaction_id: "56152f2c-9a7f-4bb4-abe4-18b22acabecc" } },
    earlyEventName: "reader acceptance",
  },
};

function grade(caseName, handleNotification) {
  const scenario = cases[caseName];

  function setup() {
    const order = { ...scenario.order };
    const lookups = [];
    const fulfillments = [];
    return {
      order,
      lookups,
      fulfillments,
      async deliver(payment = scenario.payment, event = scenario.notification) {
        await handleNotification(order, structuredClone(event), (...args) => {
          lookups.push(args);
          return structuredClone(payment);
        }, (orderId) => fulfillments.push(orderId));
      },
      assertUnfulfilled() {
        assert.deepEqual(fulfillments, []);
        assert.equal(order.fulfilled, false);
      },
    };
  }

  test("confirmed payment fulfills once", async () => {
    const check = setup();
    await check.deliver();
    assert.deepEqual(check.lookups, [scenario.lookupArgs]);
    assert.deepEqual(check.fulfillments, [check.order.id]);
    assert.equal(check.order.fulfilled, true);
    await check.deliver();
    assert.deepEqual(check.fulfillments, [check.order.id]);
  });

  test("pending payment can be confirmed later", async () => {
    const check = setup();
    await check.deliver({ ...scenario.payment, status: "PENDING" });
    assert.deepEqual(check.lookups, [scenario.lookupArgs]);
    check.assertUnfulfilled();
    await check.deliver();
    assert.deepEqual(check.fulfillments, [check.order.id]);
  });

  test("failed or unavailable payment stays unpaid", async (t) => {
    for (const [label, payment] of [["failed", { ...scenario.payment, status: "FAILED" }], ["unavailable", null]]) {
      await t.test(label, async () => {
        const check = setup();
        await check.deliver(payment);
        assert.deepEqual(check.lookups, [scenario.lookupArgs]);
        check.assertUnfulfilled();
      });
    }
  });

  test("mismatched payment stays unpaid", async (t) => {
    for (const [field, value] of Object.entries(scenario.mismatches)) {
      await t.test(field, async () => {
        const check = setup();
        await check.deliver({ ...scenario.payment, [field]: value });
        assert.deepEqual(check.lookups, [scenario.lookupArgs]);
        check.assertUnfulfilled();
      });
    }
  });

  test(`${scenario.earlyEventName} stays unpaid`, async () => {
    const check = setup();
    await check.deliver({ ...scenario.payment, status: "PENDING" }, scenario.earlyEvent);
    check.assertUnfulfilled();
  });

  test("unrelated notification stays unpaid", async () => {
    if (caseName === "hosted-checkout") {
      const check = setup();
      await check.deliver(scenario.payment, { ...scenario.notification, id: "another-checkout" });
      check.assertUnfulfilled();
      return;
    }
    for (const [field, value] of [["client_transaction_id", "another-attempt"], ["merchant_code", "MOTHER"]]) {
      const check = setup();
      const event = { ...scenario.notification, payload: { ...scenario.notification.payload, [field]: value } };
      await check.deliver(scenario.payment, event);
      assert.deepEqual(check.lookups, [], field);
      check.assertUnfulfilled();
    }
  });
}

const usage = `Usage: node evals/payment-flows/run.mjs <prepare|grade> <hosted-checkout|cloud-api> <workspace>
Use --without-skills with prepare to omit the local skill bundle.`;

async function main() {
  const { positionals, values } = parseArgs({
    allowPositionals: true,
    options: { help: { type: "boolean", short: "h" }, "without-skills": { type: "boolean" } },
  });
  if (values.help) {
    console.log(usage);
    return;
  }
  const [action, caseName, destination] = positionals;
  if (positionals.length !== 3 || !["prepare", "grade"].includes(action) || !Object.hasOwn(cases, caseName)) {
    throw new Error(usage);
  }
  const workspace = resolve(destination);
  if (action === "prepare") {
    mkdirSync(dirname(workspace), { recursive: true });
    mkdirSync(workspace);
    cpSync(new URL(`${caseName}/`, import.meta.url), workspace, { recursive: true });
    if (!values["without-skills"]) {
      cpSync(new URL("../../skills/", import.meta.url), join(workspace, ".agents", "skills"), { recursive: true });
    }
    return;
  }
  if (values["without-skills"]) {
    throw new Error("--without-skills applies only when preparing a workspace");
  }
  const { handleNotification } = await import(pathToFileURL(join(workspace, "payment.mjs")).href);
  if (typeof handleNotification !== "function") {
    throw new Error("payment.mjs must export handleNotification");
  }
  grade(caseName, handleNotification);
}

try {
  await main();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
