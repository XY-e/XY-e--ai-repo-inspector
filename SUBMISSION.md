# Submission

## What did you investigate first, and why?

I first inspected the CLI interface, MCP server integration, Git change detection, validation execution, and existing tests.

These areas represent the main workflow of the repository inspector and are critical because issues in these components can directly affect the reliability, correctness, and usability of the tool.

I also reviewed the project structure and existing implementation to understand the current architecture before making changes. The shared `reviewRepository` function was identified as the core logic used by both CLI and MCP interfaces, so improvements were prioritised around maintaining consistent behaviour across both entry points.

---

## What did you choose to implement or fix?

I implemented several reliability and maintainability improvements:

### 1. Fixed MCP input contract mismatch

The MCP tool schema defined the repository input as `repo_path`, but the implementation attempted to read `repoPath`.

This inconsistency could cause AI clients calling the MCP tool to provide valid input that the application could not process.

I updated the implementation to use the same field name defined in the MCP schema.

### 2. Improved validation command handling

Previously, if a validation command failed, the entire review process would terminate with an error.

I changed the behaviour so failed validation commands are captured as results in the review report instead of crashing the application.

This allows developers and AI agents to see validation failures as part of the inspection output.

### 3. Added validation execution timeout

Validation commands can potentially run indefinitely.

I added a timeout limit to prevent long-running commands from blocking the repository inspection process.

### 4. Improved Git branch handling

The original implementation assumed that every repository used the `main` branch.

I improved this by attempting to detect the repository default branch automatically while still providing a fallback value.

This makes the tool more reliable across repositories using different default branch names.

### 5. Added validation tests

I added automated tests covering:

- Successful validation command execution.
- Failed validation command execution.

These tests ensure validation failures are handled correctly without breaking the inspection workflow.

---

## What did you intentionally not do?

I intentionally did not implement AI-generated code review functionality or advanced repository analysis.

The current tool focuses on repository inspection, changed file detection, validation execution, and reporting. Adding AI-based code analysis would require additional design decisions, model integration, and evaluation criteria beyond the current scope.

I also did not implement advanced sandboxing for validation commands.

Although sandboxing would improve security, it requires a larger architectural change involving process isolation and permission management.

---

# Interface decision

- Decision: Hybrid

## Primary user and execution environment

The primary users are:

- Software developers running the tool locally through the CLI.
- AI coding agents accessing repository inspection capabilities through MCP.

The CLI provides a simple and direct workflow for developers who want to inspect repositories manually.

The MCP interface enables integration with AI assistants and automated development workflows.

---

## Trust boundary and allowed capabilities

The tool operates within a user's local development environment.

It is allowed to:

- Inspect Git repository changes.
- Execute user-provided validation commands.
- Generate repository review reports.

However, validation commands should only be executed in trusted repositories and environments because they run with the permissions of the current user.

---

## Reliability, discoverability, latency/context, and output tradeoffs

The hybrid approach provides flexibility for different users.

The CLI offers:

- Simple discovery.
- Easy local execution.
- Clear developer workflows.

The MCP interface provides:

- Integration with AI coding agents.
- Automated repository inspection workflows.

Reliability was improved by adding validation failure handling and execution timeouts.

For AI usage, keeping reports structured and concise helps reduce unnecessary context usage while still providing useful repository information.

---

## How supported interfaces remain consistent

Both CLI and MCP use the same `reviewRepository` core function.

This ensures:

- Identical repository inspection logic.
- Consistent validation behaviour.
- Consistent report generation.

Only the input/output adapter differs between interfaces.

---

## Evidence that would change this decision

The current decision is based on supporting both human developers and AI coding agents.

This decision could change if usage data shows that one workflow dominates:

- If most users interact through AI agents and automated workflows, MCP-first may become more suitable.
- If most users manually inspect repositories, CLI-first may provide the best experience.

---

# How did you use an AI coding agent?

I used AI assistance to help identify potential reliability issues, suggest possible improvements, and review implementation approaches.

I verified all suggested changes manually by inspecting the code, applying only suitable improvements, and running automated verification commands.

---

# Where did you check, correct, or reject an AI suggestion? (required)

I identified that unrestricted validation command execution could create reliability risks because a command could run indefinitely and block the inspection process.

Instead of allowing unrestricted execution, I implemented a timeout mechanism.

This keeps the existing functionality while improving reliability and preventing long-running validation tasks from blocking repository reviews.

---

# Commands used to verify the result, with outcomes

The following commands were used:

```bash
npm install
npm run typecheck
npm run build
npm test


Results:

- TypeScript compilation passed.
- Production build completed successfully.
- All automated tests passed.

## A blocker you hit and how you approached it

The initial npm installation failed because the command was executed in the parent folder without `package.json`.

I inspected the directory structure, moved into the correct project folder, and continued setup successfully.

## Known limitations and the next three things you would do

Known limitations:

- Validation commands are still executed with the current user's permissions.
- Git handling could support more complex diff scenarios.
- Reports only support basic Markdown formatting.

Next improvements:

1. Add command sandboxing and stricter validation controls.
2. Add more integration tests covering full repository reviews.
3. Add structured JSON report generation.

## Approximate focused-work time

- Start: 
- Finish: