import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { NAME, args, copyTemplate, marketplacePath, pluginsDir, readJson, root, writeJson } from "./lib.mjs";

const { positional, flags } = args(process.argv.slice(2));
const [name] = positional;
if (!name) {
  console.error('usage: node scripts/new-plugin.mjs <name> [--description "..."] [--category productivity]');
  process.exit(2);
}
if (!NAME.test(name)) throw new Error(`plugin name must be kebab-case: ${name}`);
const dir = join(pluginsDir, name);
if (existsSync(dir)) throw new Error(`plugins/${name} already exists`);

const description = flags.description || `${name} plugin for Claude Code.`;
copyTemplate(join(root, "templates", "plugin"), dir, { name, description });

const marketplace = readJson(marketplacePath);
marketplace.plugins.push({
  name,
  source: `./plugins/${name}`,
  description,
  category: flags.category || "productivity",
});
marketplace.plugins.sort((a, b) => a.name.localeCompare(b.name));
writeJson(marketplacePath, marketplace);

execFileSync(process.execPath, [join(root, "scripts", "new-skill.mjs"), name, "hello", "--description", "Example skill. Replace it."], {
  stdio: "inherit",
});

console.log(`created plugins/${name} and registered it in .claude-plugin/marketplace.json`);
console.log(`next: add skills with node scripts/new-skill.mjs ${name} <skill>, list the plugin in README.md and README.ru.md, test with claude --plugin-dir plugins/${name}`);
