import { existsSync, readFileSync, readdirSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join, relative, resolve } from "node:path";
import { NAME, SEMVER, args, frontmatter, isDir, marketplacePath, pluginsDir, readJson, root, subdirs } from "./lib.mjs";

const { flags } = args(process.argv.slice(2));
const errors = [];
const rel = (path) => relative(root, path).replaceAll("\\", "/");
const error = (where, message) => errors.push(`${rel(where)}: ${message}`);

function markdownFiles(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", "test", ".git"].includes(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...markdownFiles(path));
    else if (entry.name.endsWith(".md")) out.push(path);
  }
  return out;
}

function checkLinks(file) {
  const text = readFileSync(file, "utf8").replace(/```[\s\S]*?```/g, "").replace(/`[^`\n]*`/g, "");
  for (const [, target] of text.matchAll(/\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    if (/^(https?:|mailto:|#)/.test(target) || target.includes("<")) continue;
    const path = resolve(dirname(file), decodeURI(target.split("#")[0]));
    if (!existsSync(path)) error(file, `broken link ${target}`);
  }
}

function gitShow(ref, path) {
  try {
    return execFileSync("git", ["show", `${ref}:${path}`], { cwd: root, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return null;
  }
}

function changedSince(ref, path) {
  const out = execFileSync("git", ["diff", "--name-only", `${ref}...HEAD`, "--", path], { cwd: root, encoding: "utf8" });
  return out.trim().length > 0;
}

const marketplace = readJson(marketplacePath);
if (!NAME.test(marketplace.name ?? "")) error(marketplacePath, "marketplace name must be kebab-case");
if (!marketplace.owner?.name) error(marketplacePath, "owner.name is required");
if (!Array.isArray(marketplace.plugins)) error(marketplacePath, "plugins must be an array");

const listed = new Set();
const rootReadmes = ["README.md", "README.ru.md"].map((f) => join(root, f)).filter(existsSync);

for (const entry of marketplace.plugins ?? []) {
  const { name, source } = entry;
  if (!NAME.test(name ?? "")) error(marketplacePath, `plugin name must be kebab-case: ${name}`);
  if (listed.has(name)) error(marketplacePath, `duplicate plugin ${name}`);
  listed.add(name);
  if (source !== `./plugins/${name}`) error(marketplacePath, `${name}: source must be ./plugins/${name}`);
  if (entry.version) error(marketplacePath, `${name}: keep the version only in plugin.json`);
  if (!entry.description) error(marketplacePath, `${name}: description is required`);

  const dir = join(pluginsDir, name);
  const manifestPath = join(dir, ".claude-plugin", "plugin.json");
  if (!existsSync(manifestPath)) {
    error(dir, "missing .claude-plugin/plugin.json");
    continue;
  }
  const manifest = readJson(manifestPath);
  if (manifest.name !== name) error(manifestPath, `name must be ${name}`);
  if (!SEMVER.test(manifest.version ?? "")) error(manifestPath, "version must be semver");
  if (!manifest.description) error(manifestPath, "description is required");
  for (const doc of ["README.md", "CHANGELOG.md"]) if (!existsSync(join(dir, doc))) error(dir, `missing ${doc}`);
  for (const readme of rootReadmes)
    if (!readFileSync(readme, "utf8").includes(`plugins/${name}`)) error(readme, `catalog does not link plugins/${name}`);

  const skills = new Set();
  for (const skill of subdirs(join(dir, "skills"))) {
    const file = join(dir, "skills", skill, "SKILL.md");
    if (!existsSync(file)) {
      error(join(dir, "skills", skill), "missing SKILL.md");
      continue;
    }
    const fields = frontmatter(readFileSync(file, "utf8"));
    if (!fields) error(file, "missing frontmatter");
    else {
      if (fields.name !== skill) error(file, `name must equal folder name ${skill}`);
      if (!fields.description && !/^description:\s*[>|]/m.test(readFileSync(file, "utf8"))) error(file, "description is required");
    }
    if (!NAME.test(skill)) error(file, "skill folder must be kebab-case");
    skills.add(skill);
  }

  const agentsDir = join(dir, "agents");
  if (isDir(agentsDir))
    for (const agent of readdirSync(agentsDir).filter((f) => f.endsWith(".md"))) {
      const file = join(agentsDir, agent);
      const fields = frontmatter(readFileSync(file, "utf8"));
      if (!fields?.name || !fields?.description) error(file, "agent needs name and description");
      else if (`${fields.name}.md` !== agent) error(file, `name must equal file name ${agent}`);
    }

  const hooksPath = join(dir, "hooks", "hooks.json");
  if (existsSync(hooksPath)) {
    const text = readFileSync(hooksPath, "utf8");
    try {
      JSON.parse(text);
    } catch (e) {
      error(hooksPath, `invalid JSON: ${e.message}`);
    }
    for (const [, path] of text.matchAll(/\$\{CLAUDE_PLUGIN_ROOT\}\/([^"\\\s]+)/g))
      if (!existsSync(join(dir, path))) error(hooksPath, `references missing ${path}`);
  }

  for (const file of markdownFiles(dir)) checkLinks(file);

  if (typeof flags.base === "string") {
    const path = `plugins/${name}`;
    const before = gitShow(flags.base, `${path}/.claude-plugin/plugin.json`);
    if (before && changedSince(flags.base, path) && JSON.parse(before).version === manifest.version)
      error(manifestPath, `plugin changed since ${flags.base} but version is still ${manifest.version}; bump it`);
  }
}

for (const dir of subdirs(pluginsDir)) if (!listed.has(dir)) error(join(pluginsDir, dir), "not listed in marketplace.json");
for (const file of [...rootReadmes, join(root, "CONTRIBUTING.md")].filter(existsSync)) checkLinks(file);

for (const e of errors) console.log(`error ${e}`);
console.log(errors.length ? `\n${errors.length} problem(s)` : `ok: ${listed.size} plugin(s)`);
process.exit(errors.length ? 1 : 0);
