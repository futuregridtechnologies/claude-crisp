# claude-crisp

Stop Claude Code from narrating its every thought.

```
npx claude-crisp install
```

That's it. Restart Claude Code and enjoy responses that start with the answer.

---

## The problem

You ask Claude to fix a bug. It says:

> "Certainly! I'd be happy to help with that. Let me start by analyzing the codebase to understand the structure. I'll begin by examining the relevant files, and then I'll carefully consider the best approach to solving this issue. Let me take a look..."

Then it fixes the bug in two lines.

## What this does

Injects a terse-response ruleset into `~/.claude/CLAUDE.md` — the global instruction file Claude Code reads at the start of every session. Claude then follows these rules across all your projects without any per-project setup.

**Rules enforced:**
- No opener filler: "Certainly!", "Of course!", "Sure!", "Absolutely!", "Happy to help!"
- No pre-action narration: "Let me think...", "I'll start by...", "Let me take a look..."
- No trailing summaries: "In summary", "To recap", "Hope that helps!"
- No filler cognitive verbs: "I'm contemplating", "I'm pondering", "I'm considering..."
- Response length matches task complexity — no padding
- Code tasks output code first, explanation after (only if non-obvious)

**After:**

> ```diff
> - if (user.role = 'admin') {
> + if (user.role === 'admin') {
> ```

---

## Install

```bash
npx claude-crisp install
```

Then restart Claude Code (or open a new session).

---

## Commands

```bash
# Install globally (all projects)
npx claude-crisp install

# Install for this project only (commits to ./CLAUDE.md)
npx claude-crisp install --local

# Install both
npx claude-crisp install --both

# Check status
npx claude-crisp status

# Upgrade rules to the latest version
npx claude-crisp install --force

# Undo (creates a .bak backup first)
npx claude-crisp remove
```

---

## How it works

Claude Code reads `~/.claude/CLAUDE.md` as global instructions before every session. `claude-crisp` appends a clearly-marked block to that file:

```
<!-- claude-crisp:start v1.0.0 -->
## Response Style (enforced)
...rules...
<!-- claude-crisp:end -->
```

Your existing content is never touched. The block is idempotent (safe to run `install` multiple times) and fully reversible (`remove` strips it cleanly and saves a `.bak`).

---

## Global npm install (optional)

If you prefer a persistent command over `npx`:

```bash
npm install -g claude-crisp
claude-crisp install
```

---

## License

MIT
