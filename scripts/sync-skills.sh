#!/bin/bash
# Verifies the plugin layout and the generated Grok skills.

set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SKILLS_DIR="$REPO_ROOT/skills"
GROK_SKILLS_DIR="$REPO_ROOT/providers/grok/skills"

test -d "$SKILLS_DIR"
test -f "$REPO_ROOT/plugin.json"
test -f "$REPO_ROOT/.agents/plugins/marketplace.json"
test -f "$REPO_ROOT/.claude-plugin/plugin.json"
test -f "$REPO_ROOT/.claude-plugin/marketplace.json"
test -f "$REPO_ROOT/.codex-plugin/plugin.json"
test -f "$REPO_ROOT/.cursor-plugin/plugin.json"
test -f "$REPO_ROOT/.cursor-plugin/marketplace.json"
test -f "$REPO_ROOT/.mcp.json"
test -f "$REPO_ROOT/scripts/export-agent-skills-discovery.go"
test -f "$REPO_ROOT/gemini-extension.json"
test -f "$REPO_ROOT/GEMINI.md"
test -f "$REPO_ROOT/mcp.json"
test -f "$REPO_ROOT/mcp_config.json"
test -f "$REPO_ROOT/.antigravity-plugin/plugin.json"
test -f "$REPO_ROOT/.grok-plugin/marketplace.json"
test -f "$REPO_ROOT/providers/grok/.grok-plugin/plugin.json"
test -f "$REPO_ROOT/providers/grok/.mcp.json"

if [[ "${1:-}" == "--write" ]]; then
  mkdir -p "$GROK_SKILLS_DIR"
  rsync -a --delete "$SKILLS_DIR/" "$GROK_SKILLS_DIR/"
fi

if ! diff -qr "$SKILLS_DIR" "$GROK_SKILLS_DIR"; then
  echo "Regenerate the Grok skills with ./scripts/sync-skills.sh --write" >&2
  exit 1
fi

echo "Plugin layout and Grok skills are ready"
