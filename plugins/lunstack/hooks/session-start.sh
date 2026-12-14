#!/bin/sh
root="${CLAUDE_PLUGIN_ROOT:-$(cd "$(dirname "$0")/.." && pwd)}"
cat <<EOF
lunstack plugin is installed. Its skills live at $root/skills/<name>/SKILL.md and its guide at $root/docs/guide/.
Most lunstack skills set disable-model-invocation, so the Skill tool refuses them. When a lunstack skill says to run or apply another lunstack skill ("the **name** skill" or \`/name\`), Read $root/skills/<name>/SKILL.md and follow it.
lunstack subagents (Agent subagent_type): lunstack:lun-agent, lunstack:comment-sicko. Per-role model overrides live in ~/.claude/rules/lunstack-models.md (written by /setup-lunstack); without it every role uses its skill default.
EOF
