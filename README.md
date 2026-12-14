# lunstack for Claude Code

**English** · [Русский](README.ru.md)

Rigorous agent workflows for Claude Code. lunstack makes Claude work like a careful senior engineer: understand first, design before typing, verify every claim against the real thing, and use parallel subagents only where they pay off.

It is one plugin with 59 slash-command skills, 2 subagents and a short guide:

- **`/lun-mode`**, a working style plus 22 playbooks (feature, bug fix, perf, refactor, shipping, overnight runs and more) that pick the right process for the task.
- **Parallel panels**: `/arena`, `/swarm` and `/interrogate` run several subagents at once (each in its own git worktree) and merge or judge the results.
- **Understanding tools**: `/how`, `/why`, `/teach` and `/recall` explain code and history instead of guessing.
- **Verification**: `/tdd`, `/create-verification-skill` and formal verification with TLA+ or Lean (`/statechart`).
- **Writing**: `/unslop-writing`, `/technical-writing`, `/no-prose` and `/no-comments` cut AI-sounding text and stale comments.
- **24 engineering principles** (`/principle-*`) that the playbooks apply at the right moment.

---

## Install

You need read access to this private repo and working git credentials (for example `gh auth login`).

In Claude Code:

```
/plugin marketplace add lunxon/plugins
/plugin install lunstack@lunxon
```

Restart Claude Code. Type `/` and you should see `/lun-mode`, `/how`, `/arena` and the rest.

From a terminal instead:

```powershell
claude plugin marketplace add lunxon/plugins
claude plugin install lunstack@lunxon
```

**Update:** `/plugin marketplace update lunxon`, then restart. To get updates automatically, set `GITHUB_TOKEN` in your environment, because the repo is private.

**Uninstall:** `/plugin uninstall lunstack@lunxon`.

> If you already have a skill with the same name (for example another `/tdd`), use the namespaced form: `/lunstack:tdd`.

## Quick start

1. **Optional:** run `/setup-lunstack`. It asks for a budget (large, medium or small) and writes `~/.claude/rules/lunstack-models.md`, which sets the model and effort for each role. Skip it to use the defaults.
2. Start a real task with `/lun-mode`, a goal and a check that can pass or fail:

   ```
   /lun-mode fix the flaky login test. Done when `npm test -- login` passes 20 runs in a row.
   ```

3. Lost? Ask `/lun-help which skill should I use to ...`.

## How it works

- **Skills run when you call them.** Every skill except `/setup-lunstack` is hidden from automatic triggering (`disable-model-invocation`), so lunstack never takes over a chat on its own and costs almost no context until you type a command.
- **Skills call each other.** `/lun-mode` picks a playbook, the playbook calls skills like `/architect`, `/tdd` or `/interrogate`, and those apply `principle-*` skills. A small SessionStart hook tells Claude where the plugin lives, so it can open one skill from inside another.
- **Subagents do the heavy lifting.** `lun-agent` is the delegate that `/lun-mode` spawns for code-writing steps. It reads the lun-mode rules first. `comment-sicko` is the comment hunter behind `/no-comments`. Panels (`/arena`, `/swarm`, `/interrogate`) run each worker in an isolated git worktree, so workers never overwrite each other.
- **Models by role.** Each role (feature, bug-fix, arena runners, swarm workers and so on) has a default such as `opus xhigh` or `opus high`. `/setup-lunstack` overrides these in `~/.claude/rules/lunstack-models.md`. `inherit-parent` means "use the model this chat runs on".
- **Proof, not vibes.** Playbooks end with a check against the real artifact: run the feature, read the value, inspect the diff. "It compiles" does not count.

## Commands

### Start here

| Command | What it does |
| --- | --- |
| `/lun-mode` | Work in lunstack's style. Matches the task to a playbook, plans, delegates to subagents, and verifies the result. Use it for any non-trivial task. |
| `/lun-help` | Ask which skill, playbook or principle fits your task, or how to set up lunstack. |
| `/setup-lunstack` | Choose a budget and a model per role. Writes `~/.claude/rules/lunstack-models.md`. |
| `/figure-it-out` | Designs its own auditable playbook when no ready-made one fits: big migrations, multi-part changes, unattended work. |

### Understand code and context

| Command | What it does |
| --- | --- |
| `/how` | Explains how something works, and where new code should live, by exploring the code. |
| `/why` | Explains why the code is the way it is, with citations from history, PRs and data. |
| `/teach` | Combines `/how` and `/why` into one plain explanation, so you really understand it. |
| `/recall` | Rebuilds your recent context from chat history, live state and shared records into a short brief. |
| `/ketchup` | Catches you up on what happened in this chat since your last message and lists what waits on you. |
| `/ketchup-video` | The same as `/ketchup`, as a short subtitled slide video. |
| `/bro` | Restates the last message in plain language, without jargon. |
| `/in-your-own-words` | Claude restates your goal and problem, so you can check it understood you. |
| `/reframe` | Teaches the expert vocabulary for what you are building, then rewrites your description with it. |
| `/sharpen` | Makes a task deeper rather than bigger, and rewrites the prompt. |

### Design and build

| Command | What it does |
| --- | --- |
| `/architect` | Sketches types, signatures and modules before code, then guides implementation. |
| `/tdd` | Test-driven development: a failing test first, then the fix. |
| `/blast-radius` | Finds what a change could break outside the diff, and proves safety by running real code. |
| `/benchmark-checklist` | Vets a performance measurement before you report or act on it. |
| `/typescript-best-practices` | TypeScript rules: branded types, boundary parsing, strict typing. |

### Parallel work

| Command | What it does |
| --- | --- |
| `/arena` | Runs N candidates at the same task, picks the best base and grafts in the strongest parts of the others. |
| `/swarm` | Fans out N workers (coverage, races, gauntlets, exploration) and returns one report. |
| `/interrogate` | Adversarial review: several subagents try to break your change. |

### Verify

| Command | What it does |
| --- | --- |
| `/create-verification-skill` | Generates a project skill that drives your real app like a user (CLI, web, desktop) to prove changes work. |
| `/maintain-verification-skill` | Keeps that skill and its feature map in step with the code. |
| `/create-formal-verification-skill` | Generates a project skill that formally verifies the riskiest code (TLA+, Lean or another tool that fits). |
| `/maintain-formal-verification-skill` | Updates models and proofs after the code changes. |
| `/statechart` | Checks a TLA+ model or Lean proof and draws it as a Mermaid diagram with plain-English bug paths. |

### Writing and cleanup

| Command | What it does |
| --- | --- |
| `/unslop-writing` | Removes AI tells from any text: filler, hedging, stock phrases. |
| `/technical-writing` | A layered standard for docs, RFCs and PR descriptions. |
| `/no-comments` | Spawns `comment-sicko` to delete useless comments and flag code that needs a rename instead of a comment. |
| `/no-prose` | Audits agent-facing prose (CLAUDE.md, rules, skills) and replaces enforceable rules with code, lints and tests. |
| `/correct` | Finds mistakes agents keep repeating in this repo and makes each one impossible. |

### Learn and adapt

| Command | What it does |
| --- | --- |
| `/reflect` | Mines this chat for lasting lessons and turns each into an edit to a skill. |
| `/automate-me` | Builds or updates a personal `-mode` skill that captures how you like to work. |
| `/show-me-your-work` | Keeps a TSV decision log (what, why, evidence, result) for long or unattended runs. |

### Principles

Each principle is a small skill you can call directly, such as `/principle-fix-root-causes`. The playbooks apply them automatically.

| Principle | In one line |
| --- | --- |
| `attack-the-premise` | Two fixes on one premise failed? Test the premise. |
| `boundary-discipline` | Validate at the edges and trust internal types. |
| `build-the-lever` | Build the tool (codemod, script, checker) instead of doing it by hand. |
| `encode-lessons-in-structure` | A repeated instruction becomes a lint, check or script. |
| `exhaust-the-design-space` | Prototype 2 or 3 options before you commit to one. |
| `experience-first` | Fewer, polished features over many rough ones. |
| `explain-the-number` | Know what limits a number before you trust it. |
| `fix-root-causes` | Fix where it first went wrong, not where it hurts. |
| `foundational-thinking` | Get data structures right first. |
| `guard-the-context-window` | Send bulk work to subagents and keep summaries in the main chat. |
| `laziness-protocol` | Prefer deletion and the smallest change. |
| `make-operations-idempotent` | Re-running converges to the same state. |
| `migrate-callers-then-delete-legacy-apis` | No compatibility layers: migrate callers, then delete the old API. |
| `minimize-reader-load` | Fewer layers and less hidden state. |
| `model-the-domain` | Model states explicitly instead of branching everywhere. |
| `never-block-on-the-human` | Don't ask permission for reversible work. |
| `outcome-oriented-execution` | Aim at the target architecture, not smooth intermediate states. |
| `prove-it-works` | Verify on the real artifact. |
| `redesign-from-first-principles` | Fold a new requirement into the design instead of patching it on. |
| `separate-before-serializing-shared-state` | Remove sharing before you add locks. |
| `sequence-verifiable-units` | Small steps, each one checkable. |
| `subtract-before-you-add` | Delete dead code first, then build. |
| `test-behavior-not-implementation` | Tests assert what users can observe. |
| `type-system-discipline` | Make illegal states unrepresentable. |

## Playbooks

`/lun-mode` picks a playbook from your request. You can also name one: `/lun-mode use the perf-issue playbook for ...`.

| Area | Playbooks |
| --- | --- |
| Build | `feature`, `prototype`, `refactoring`, `multi-phase-plan`, `visual-parity`, `authoring-a-skill` |
| Debug | `bug-fix`, `investigation`, `perf-issue`, `runtime-forensics`, `trace-forensics`, `hillclimb`, `eval` |
| Ship | `opening-a-pr`, `babysit`, `shipping`, `autopilot-stack`, `autopilot-full` |
| Long runs | `autonomous-run`, `pause-safely`, `session-pickup`, `worktree-cleanup` |

## Optional tools

Most skills need nothing extra. Some steps use:

| Tool | Used by |
| --- | --- |
| `gh` (GitHub CLI) | PR playbooks (`opening-a-pr`, `babysit`, `shipping`), `/why`, `/recall` |
| Node 22.18+ or Deno 2 | `/statechart` |
| Java + TLA+ tools | `/statechart` and formal verification with TLA+ |
| Lean 4 (`elan`, `lake`) | `/statechart` and formal verification with Lean |
| Bun | the PR watcher script in `lun-mode` |

## Guide

A longer walkthrough lives in [`plugins/lunstack/docs/guide`](plugins/lunstack/docs/guide/README.md): setup, lun-mode, understanding code, design, building, verifying and shipping, overnight runs, principles, customizing, and recipes.

## Repository layout

```
.claude-plugin/marketplace.json   marketplace "lunxon"
plugins/lunstack/
  .claude-plugin/plugin.json      plugin manifest (name, version)
  skills/<name>/SKILL.md          59 skills; some carry references/, playbooks/, scripts/
  agents/                         lun-agent, comment-sicko
  hooks/                          SessionStart hook that tells Claude where the plugin lives
  docs/guide/                     user guide
```

## Changing lunstack

1. Edit or add `plugins/lunstack/skills/<name>/SKILL.md`. Its frontmatter needs `name` (equal to the folder name) and `description`. Keep `disable-model-invocation: true` unless the skill should trigger on its own.
2. Bump `version` in `plugins/lunstack/.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`, otherwise installed copies won't update.
3. Check it: `claude plugin validate .`
4. Test locally without pushing: `claude --plugin-dir plugins/lunstack`.
5. Push. Friends run `/plugin marketplace update lunxon`.

## Troubleshooting

| Problem | Fix |
| --- | --- |
| `marketplace add` fails with an auth error | Check that you can open the repo on GitHub and that `gh auth status` or your SSH key works. |
| Commands don't show up | Restart Claude Code after installing. Run `/plugin` to check that `lunstack` is enabled. |
| `/tdd` runs a different skill | Another skill uses the name. Use `/lunstack:tdd`. |
| A skill says "the Skill tool refused" | Expected: lunstack skills are user-invoked. The SessionStart hook tells Claude to open the file instead. Start a new chat if the hook didn't run. |
| Too many tokens | Run `/setup-lunstack` with a smaller budget, or set roles to `inherit-parent`. Save `/lun-mode` for work that needs rigor. |

## Credits

Based on [lunstack](https://github.com/cursor/plugins/tree/main/pstack) for Cursor, ported to Claude Code. MIT, see [LICENSE](LICENSE).
