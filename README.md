# lunxon plugins

**English** · [Русский](README.ru.md)

Plugins for [Claude Code](https://docs.claude.com/en/docs/claude-code): workflows, skills and subagents that make Claude a more careful engineer. Add the marketplace once, then install the plugins you want.

## Install

In Claude Code:

```
/plugin marketplace add lunxon/plugins
/plugin install lunstack@lunxon
```

Restart Claude Code after installing. Run `/plugin` to browse, enable, disable or remove plugins.

From a terminal:

```powershell
claude plugin marketplace add lunxon/plugins
claude plugin install lunstack@lunxon
```

**Update:** `/plugin marketplace update lunxon`, then restart. To update on every start, turn on auto-update for `lunxon` in `/plugin` → Marketplaces.

## Plugins

| Plugin | What it gives you | Install |
| --- | --- | --- |
| [**lunstack**](plugins/lunstack/README.md) | Rigorous agent workflows: `/lun-mode` with 22 playbooks (features, bugs, perf, shipping, overnight runs), parallel subagent panels (`/arena`, `/swarm`, `/interrogate`), code understanding (`/how`, `/why`, `/teach`), TDD and formal verification, writing cleanup and 24 engineering principles. 59 commands. | `/plugin install lunstack@lunxon` |

## Repository layout

```
.claude-plugin/marketplace.json   the catalog Claude Code reads
plugins/<name>/                   one folder per plugin: skills, agents, hooks, docs
templates/                        what new plugins and skills start from
scripts/                          new-plugin, new-skill, validate
```

## Contributing

New plugins and skills are welcome. [CONTRIBUTING](CONTRIBUTING.md) explains the architecture, the naming and versioning rules, and the scripts:

```powershell
node scripts/new-plugin.mjs my-plugin --description "What it does."
node scripts/new-skill.mjs my-plugin my-skill
node scripts/validate.mjs
```

## License

MIT, see [LICENSE](LICENSE). lunstack is based on [pstack](https://github.com/cursor/plugins/tree/main/pstack).
