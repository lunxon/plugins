#!/bin/sh
root="${CLAUDE_PLUGIN_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
cat <<EOF
pstack plugin is installed. Its skills live at $root/skills/<name>/SKILL.md and its guide at $root/docs/guide/.
Most pstack skills set disable-model-invocation, so the Skill tool refuses them. When a pstack skill says to run or apply another pstack skill ("the **name** skill" or \`/name\`), Read $root/skills/<name>/SKILL.md and follow it.
pstack subagents (Agent subagent_type): pstack:lun-agent, pstack:comment-sicko. Per-role model overrides live in ~/.claude/rules/pstack-models.md (written by /setup-pstack); without it every role uses its skill default.
EOF
