import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const pluginsDir = join(root, "plugins");
export const marketplacePath = join(root, ".claude-plugin", "marketplace.json");
export const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const SEMVER = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;

export const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));
export const writeJson = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2) + "\n");
export const isDir = (path) => existsSync(path) && statSync(path).isDirectory();
export const subdirs = (path) => (isDir(path) ? readdirSync(path).filter((d) => isDir(join(path, d))) : []);

export function frontmatter(text) {
  const match = text.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---/);
  if (!match) return null;
  const fields = {};
  let key = null;
  for (const line of match[1].split("\n")) {
    const field = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (field) {
      key = field[1];
      fields[key] = field[2].replace(/^(["'])(.*)\1$/, "$2").trim();
    } else if (key && /^\s+\S/.test(line)) {
      fields[key] = `${fields[key]} ${line.trim()}`.trim();
    }
  }
  for (const k of Object.keys(fields)) if (/^[>|][+-]?$/.test(fields[k])) fields[k] = "";
  return fields;
}

export function fill(template, values) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, k) => values[k] ?? "");
}

export function copyTemplate(from, to, values) {
  mkdirSync(to, { recursive: true });
  for (const entry of readdirSync(from)) {
    const src = join(from, entry);
    const dst = join(to, entry);
    if (isDir(src)) copyTemplate(src, dst, values);
    else writeFileSync(dst, fill(readFileSync(src, "utf8"), values));
  }
}

export function args(argv) {
  const positional = [];
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      const name = argv[i].slice(2);
      flags[name] = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
    } else positional.push(argv[i]);
  }
  return { positional, flags };
}

export const titleCase = (name) => name.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ");
