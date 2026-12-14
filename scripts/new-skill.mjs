import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { NAME, args, fill, isDir, pluginsDir, root, titleCase } from "./lib.mjs";

const { positional, flags } = args(process.argv.slice(2));
const [plugin, skill] = positional;
if (!plugin || !skill) {
  console.error('usage: node scripts/new-skill.mjs <plugin> <skill> [--description "..."] [--auto]');
  process.exit(2);
}
if (!NAME.test(skill)) throw new Error(`skill name must be kebab-case: ${skill}`);
const pluginDir = join(pluginsDir, plugin);
if (!isDir(pluginDir)) throw new Error(`no plugin at plugins/${plugin}`);
const dir = join(pluginDir, "skills", skill);
if (existsSync(dir)) throw new Error(`plugins/${plugin}/skills/${skill} already exists`);

const description = flags.description || `Describe what /${skill} does and when to use it. Use for /${skill}.`;
let text = fill(readFileSync(join(root, "templates", "skill", "SKILL.md"), "utf8"), {
  name: skill,
  description,
  title: titleCase(skill),
});
if (flags.auto) text = text.replace("disable-model-invocation: true\n", "");
mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, "SKILL.md"), text);

console.log(`created plugins/${plugin}/skills/${skill}/SKILL.md`);
console.log(`next: write the steps, add the command to plugins/${plugin}/README.md, bump the version in plugins/${plugin}/.claude-plugin/plugin.json, run node scripts/validate.mjs`);
