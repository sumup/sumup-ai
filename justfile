set shell := ["bash", "-euo", "pipefail", "-c"]

default:
  @just help

# Show available commands.
help:
  @just --list --unsorted

# Verify the plugin layout and the generated Grok skills.
sync-skills:
  ./scripts/sync-skills.sh

# Validate the root Claude marketplace manifest.
validate-claude-marketplace:
  claude plugin validate .claude-plugin/marketplace.json --strict

# Validate the Claude plugin payload manifest.
validate-claude-plugin:
  claude plugin validate .claude-plugin/plugin.json --strict

# Validate portable schemas and consistency across client manifests.
verify-agent-plugin:
  uvx check-jsonschema --schemafile https://agent-plugins.org/schemas/1.0.0/plugin.schema.json plugin.json
  uvx check-jsonschema --schemafile https://agent-plugins.org/schemas/1.0.0/mcp.schema.json mcp.json
  uvx check-jsonschema --schemafile https://antigravity.google/schemas/v1/plugin.json .antigravity-plugin/plugin.json
  python3 scripts/validate-plugins.py

# Verify the Cursor plugin payload contains the manifest and root skill files.
verify-cursor-plugin:
  test -f .cursor-plugin/plugin.json
  test -f .cursor-plugin/marketplace.json
  test -f .mcp.json
  just verify-cursor-plugin-skills

# Verify the Codex plugin payload contains the manifest and root skill files.
verify-codex-plugin:
  test -f .codex-plugin/plugin.json
  test -f .mcp.json
  test -f .agents/plugins/marketplace.json
  just verify-codex-plugin-skills

# Verify all source skills are available to the Codex plugin payload.
verify-codex-plugin-skills:
  test -f skills/sumup/SKILL.md
  test -f skills/sumup-best-practices/SKILL.md
  test -f skills/upgrade-sumup/SKILL.md
  test -f skills/sumup-debug/SKILL.md
  test -f skills/sumup-mcp/SKILL.md
  test -f skills/sumup-testing/SKILL.md

# Verify all source skills are available to the Cursor plugin payload.
verify-cursor-plugin-skills:
  test -f skills/sumup/SKILL.md
  test -f skills/sumup-best-practices/SKILL.md
  test -f skills/upgrade-sumup/SKILL.md
  test -f skills/sumup-debug/SKILL.md
  test -f skills/sumup-mcp/SKILL.md
  test -f skills/sumup-testing/SKILL.md

# Verify the Gemini extension payload contains the manifest and skills.
verify-gemini-extension:
  test -f gemini-extension.json
  test -f skills/sumup/SKILL.md
  test -f skills/sumup-best-practices/SKILL.md
  test -f skills/upgrade-sumup/SKILL.md
  test -f skills/sumup-debug/SKILL.md
  test -f skills/sumup-mcp/SKILL.md
  test -f skills/sumup-testing/SKILL.md

# Verify the Agent Skills Discovery export can be generated deterministically.
verify-agent-skills-discovery:
  rm -rf /tmp/sumup-agent-skills-discovery
  GOCACHE=/tmp/sumup-skills-go-build go run scripts/export-agent-skills-discovery.go --out /tmp/sumup-agent-skills-discovery
  test -f /tmp/sumup-agent-skills-discovery/index.json
  test -f /tmp/sumup-agent-skills-discovery/sumup.zip
  test -f /tmp/sumup-agent-skills-discovery/sumup-best-practices.zip
  test -f /tmp/sumup-agent-skills-discovery/sumup-debug.zip
  test -f /tmp/sumup-agent-skills-discovery/sumup-mcp.zip
  test -f /tmp/sumup-agent-skills-discovery/sumup-testing.zip
  test -f /tmp/sumup-agent-skills-discovery/upgrade-sumup.zip

# Sync skills and run all available marketplace/plugin checks.
verify: sync-skills verify-agent-plugin validate-claude-marketplace validate-claude-plugin verify-codex-plugin verify-cursor-plugin verify-gemini-extension verify-agent-skills-discovery

promptfoo := "npx --yes --package=promptfoo@0.128.0 --package=@openai/codex-sdk@0.172.0 promptfoo"

# Evaluate which skills Codex selects.
[positional-arguments]
eval-routing *args:
    @just _eval routing "$@"

# Have a second Codex agent review generated payment handlers.
[positional-arguments]
eval-payments *args:
    @just _eval payments "$@"

# Browse local Promptfoo results.
eval-view:
    {{promptfoo}} view

[positional-arguments]
_eval suite *args:
    #!/usr/bin/env bash
    set -euo pipefail
    suite=$1
    shift
    export CODEX_HOME="${CODEX_HOME:-$HOME/.codex}"
    export SUMUP_EVAL_DIR
    SUMUP_EVAL_DIR=$(mktemp -d)
    trap 'rm -rf "$SUMUP_EVAL_DIR"' EXIT
    if [[ "$suite" == payments ]]; then
      cp -R evals/fixtures/. "$SUMUP_EVAL_DIR/"
      workspaces=("$SUMUP_EVAL_DIR"/*)
    else
      workspaces=("$SUMUP_EVAL_DIR")
    fi
    for workspace in "${workspaces[@]}"; do
      if [[ "${SUMUP_SKILLS:-skills}" != none ]]; then
        mkdir -p "$workspace/.agents"
        cp -R "${SUMUP_SKILLS:-skills}" "$workspace/.agents/skills"
      fi
    done
    {{promptfoo}} eval -c "evals/$suite.yaml" "$@"
