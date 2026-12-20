# AGENTS.md — GymTracker

Read [project-context.toml](project-context.toml) for consumer sources and controls.
The only active engineering procedure is the locally incorporated AEK
[engineering-tdd-workflow](.agents/skills/engineering-tdd-workflow/SKILL.md).
This project policy and current session authorization remain mandatory; AEK
does not grant permissions or weaken the product restrictions below.
See [integration and recovery](docs/AEK_INTEGRATION.md) for provenance and history.

## 1. Project Overview

GymTracker is an existing Progressive Web Application for managing workout routines, recording training sessions, reviewing workout history, and visualizing exercise progress.

This project is also used as a practical environment for learning AI-assisted software engineering and multi-agent development with Codex and ECC.

## 2. Current Technology Stack

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- shadcn/ui and Radix UI.
- IndexedDB through the idb library.
- Recharts.
- Progressive Web App support.
- GitHub Pages.
- Git and GitHub.

Express, MongoDB, authentication, and remote synchronization are potential future additions. They are not part of the current architecture and must not be introduced without approval.

## 3. Communication

- Communicate with the user in Spanish.
- Write source code, identifiers, and code comments in English.
- Write commit messages in English.
- Preserve the existing Spanish user interface.
- Explain important technical decisions and trade-offs.
- Distinguish verified facts from assumptions.
- Report limitations and incomplete verifications.

## 4. Development Workflow

Follow the installed [workflow](.agents/skills/engineering-tdd-workflow/core/WORKFLOW.md)
and [G0–G6](.agents/skills/engineering-tdd-workflow/core/QUALITY_GATES.md): inspect
existing behavior/contracts, define scope, risks, acceptance, ownership and controls,
and obtain approval before implementation. Honor an existing approval that already
covers the concrete phases, paths and effects; do not request it redundantly.
Prefer small, focused, reversible changes; preserve existing functionality unless
an approved change requires otherwise. Review changes and acceptance, update
relevant documentation, and report actual checks, risks and limitations.

## 5. Architecture Principles

- Follow SOLID, KISS, DRY, and YAGNI.
- Prefer separation of concerns and clear responsibilities.
- Preserve the existing architecture unless changes are justified and approved.
- Avoid premature abstractions and unnecessary dependencies.
- Prefer incremental refactoring over complete rewrites.
- Document significant architecture decisions.
- Do not introduce global state management, monorepos, microservices, or new frameworks without justification and approval.

## 6. Data Integrity and Persistence

IndexedDB is the current persistence mechanism.

- Protect existing workout routines and training history.
- Never delete, reset, or overwrite personal training data without explicit authorization.
- Preserve existing identifiers and relationships between workout records.
- Use synthetic or isolated data for testing.
- Never use personal workout data as test fixtures.
- Review schema compatibility before modifying IndexedDB.
- Require a backup and recovery strategy before data migrations.
- Before any schema change affecting existing data, require specific authorization
  and AC-022 evidence: an independent intact backup, recovery rehearsed into an
  empty isolated destination, values/IDs/relationships verified, and failure
  recovery documented. Prior synthetic evidence does not authorize a real migration.
- Do not replace IndexedDB with remote storage without an approved migration and synchronization strategy.

## 7. PWA and Offline Support

- Preserve existing offline capabilities.
- Consider offline behavior when designing new features.
- Do not introduce mandatory network dependencies into existing workflows without approval.
- Review service worker behavior when modifying application caching.
- Preserve manifest configuration, installation support, and application icons.
- Verify compatibility with the existing GitHub Pages base path.
- Do not deploy changes without explicit authorization.

## 8. Code Quality

- Use meaningful names and explicit types.
- Preserve TypeScript strictness.
- Avoid unnecessary use of any and unsafe type assertions.
- Validate data at application boundaries.
- Handle errors explicitly.
- Prefer reusable components when justified.
- Follow existing React and UI conventions.
- Consider accessibility and mobile usability.
- Preserve established visual behavior unless changes are approved.

## 9. Testing and Verification

- Inspect the available testing infrastructure before selecting tools.
- Establish characterization tests before significant refactoring.
- Prefer unit, integration, and end-to-end tests according to risk.
- Use isolated browser profiles and databases for destructive tests.
- Verify existing workout, routine, history, and progress workflows.
- Verify persistence after page reload.
- Verify offline behavior when applicable.
- Select relevant build, type-checking, linting, and testing controls by risk and
  current authorization; inspect effects and isolation before execution. Preserve
  valid results rather than repeating unaffected checks by routine.
- Never report a check as successful unless it was actually executed successfully.
- Clearly identify missing or unavailable testing infrastructure.

## 10. Security and Permissions

- Never expose credentials, tokens, or personal data.
- Do not use sudo.
- Do not modify operating system files.
- Do not modify unrelated files outside the workspace.
- Reading installed ECC definitions is permitted when needed for an authorized task.
- Request explicit approval before installing or updating dependencies.
- Request explicit approval before external network operations.
- Request explicit approval before destructive operations.
- Do not execute automatic forced dependency fixes.
- Do not enable hooks or install additional plugins without approval.
- Do not introduce external telemetry or analytics without approval.

## 11. Git Workflow

- Protect the main branch.
- Use dedicated branches for features, fixes, and refactoring.
- Follow Conventional Commits.
- Keep changes focused and independently reviewable.
- Inspect Git status and diffs before and after implementation.
- Do not commit, push, merge, publish, or deploy without explicit user approval.
- Do not rewrite Git history without authorization.
- Never include secrets, generated artifacts, caches, or personal data in commits.

## 12. ECC Skills and Agent Collaboration

Use only the six installed `engineering_*` profiles with the AEK skill. Read the
selected definition and verify exact native availability before dispatch; applying
a profile manually is not independent delegation. Follow the installed
[handoff](.agents/skills/engineering-tdd-workflow/core/HANDOFF.md) for objectives,
acceptance, exclusive file/resource ownership and actual participant identities.
The main agent coordinates, records evidence and reviews deliveries; parallelize
only independent work and preserve all permissions across participants.
Reviewers are static, do not write reports or execute controls, and no profile
subdelegates. Use relevant installed ECC skills only when helpful and compatible;
ECC is optional. Report skills and actual agents used. Role restrictions are
behavioral, not a separate sandbox.

`docs/AGENT_WORKFLOW.md` and the methodological section of
`docs/TESTING_STRATEGY.md` describe the previous GymTracker procedure and are
historical, not a second active workflow. Their dated results, infrastructure,
test isolation and verification limits remain evidence/sources; contrast older
statements with later closures in `docs/ENGINEERING_BACKLOG.md`. Historical
documents and evidence must not be rewritten, nor treated as current permission.
Use current product sources from the context, preserve IDs, and distinguish
approved DP decisions, draft requirements and open P-001–P-012 questions.

## 13. Definition of Done

A task is complete when:

- Approved requirements and acceptance criteria are satisfied.
- Existing functionality and personal data are protected.
- Changes follow project standards.
- Relevant tests and checks have been executed successfully.
- Changes have been reviewed.
- Documentation has been updated when necessary.
- Remaining risks and verification gaps are documented.
- Required user approvals have been obtained.
