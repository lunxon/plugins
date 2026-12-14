# Contributing

This repo is a Claude Code plugin marketplace named `lunxon`. Every plugin lives in its own folder under `plugins/`, and `.claude-plugin/marketplace.json` lists them. Users add the marketplace once and install only the plugins they want.

## Architecture

```
.claude-plugin/marketplace.json     the catalog Claude Code reads: one entry per plugin
plugins/<plugin>/
  .claude-plugin/plugin.json        name, version, description (the version lives only here)
  README.md, README.ru.md           what it does, commands, how it works
  CHANGELOG.md                      one section per version
  skills/<skill>/SKILL.md           slash commands and model-invoked skills
  agents/<agent>.md                 subagents, called as <plugin>:<agent>
  hooks/hooks.json                  optional lifecycle hooks
  .mcp.json                         optional MCP servers
templates/plugin, templates/skill   what the scaffolding scripts copy
scripts/                            new-plugin, new-skill, validate (Node 20+, no dependencies)
.github/workflows/validate.yml      runs the checks on every push and pull request
```

### Rules

- **One plugin, one job.** A plugin is a set of skills and agents that ship together and share a version. If something is useful on its own, make it a separate plugin rather than growing an existing one.
- **Plugins are self-contained.** A plugin never reads files from another plugin. Claude Code copies each plugin into its own cache folder, so paths outside the plugin do not exist after install.
- **Names.** Plugins, skills and agents use kebab-case. A plugin's folder name, `plugin.json` name and marketplace entry match. A skill's folder name matches its `name:` field. An agent's file name matches its `name:` field.
- **Namespaces.** Claude Code prefixes everything with the plugin name. Agents are called as `subagent_type: "<plugin>:<agent>"`. Users can type `/<skill>`, and `/<plugin>:<skill>` when two plugins share a skill name.
- **Invocation.** Add `disable-model-invocation: true` to a skill that should run only when the user types it. Leave it out for a skill Claude should pick up on its own, and write the description as "Use when ...". Every auto skill adds its description to every chat, so keep those few and specific.
- **Paths inside a plugin.** Link to files in the same skill with relative paths (`references/x.md`). To reach a sibling skill, use `../<skill>/SKILL.md`. In hooks and MCP configs, use `${CLAUDE_PLUGIN_ROOT}`.
- **Versions.** Use semver in `plugin.json`: patch for fixes and wording, minor for new skills or behavior, major for renames or removals. Installed copies update only when the version changes. CI fails a pull request that changes a plugin without bumping its version.
- **Language.** Skills, agents and docs are in English. Plugin READMEs also get a Russian copy.
- **Credit.** If you adapt someone else's work, keep its license and link the source in the plugin README.

## Add a plugin

```powershell
node scripts/new-plugin.mjs my-plugin --description "One sentence on what it does." --category productivity
```

This copies `templates/plugin` to `plugins/my-plugin`, adds an example `/hello` skill and registers the plugin in `marketplace.json`. Then:

1. Replace `/hello` with real skills (`node scripts/new-skill.mjs my-plugin <skill>`).
2. Fill in `README.md`, and add `README.ru.md` if you can.
3. Add a row to the catalog in the root `README.md` and `README.ru.md`.
4. Run the checks and test it (see below).

## Add a skill

```powershell
node scripts/new-skill.mjs lunstack my-skill --description "What it does. Use for /my-skill."
```

Add `--auto` for a skill Claude may trigger on its own. Write the steps, add the command to the plugin README, bump the plugin version and add a `CHANGELOG.md` line.

Good skills are short and concrete. Name the trigger in the description, give numbered steps, say what done looks like, and move long reference material into `references/` files that the skill links to.

## Check and test

```powershell
node scripts/validate.mjs
claude plugin validate .
claude --plugin-dir plugins/my-plugin
```

`validate.mjs` checks the marketplace entries, manifests, skill and agent frontmatter, hook script paths and every relative link in the markdown. `--base origin/main` also checks that every changed plugin has a new version. `claude --plugin-dir` starts a session with the plugin loaded from disk, without installing it.

## Release

Merge to `main`. Users get the new version with `/plugin marketplace update lunxon`, or on start if they turned on auto-update.
