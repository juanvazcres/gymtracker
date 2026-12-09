# AGENTS.md — GymTracker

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

Before implementation:

1. Inspect the existing code and relevant documentation.
2. Understand the current behavior and requirements.
3. Identify affected components and dependencies.
4. Evaluate potential regressions and data-loss risks.
5. Present an incremental implementation plan.
6. Define acceptance criteria and testing requirements.
7. Request user approval before implementation.

During implementation:

- Prefer small, focused, and reversible changes.
- Preserve existing functionality unless a change is explicitly approved.
- Apply Test-Driven Development when appropriate.
- Run relevant checks and tests.
- Avoid unrelated modifications.

After implementation:

- Review the resulting changes.
- Verify acceptance criteria.
- Update relevant documentation.
- Report test results, risks, and remaining limitations.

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
- Run the relevant build, type-checking, linting, and testing commands.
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

- Use relevant installed ECC skills when they improve the assigned task.
- Inspect agent definitions before using unfamiliar roles.
- Do not assume that installed agent definitions are registered as native Codex subagents.
- Distinguish between applying an agent profile and spawning an independent subagent.
- The main agent is responsible for coordinating delegated work.
- Assign clear objectives, scope, and acceptance criteria to each subagent.
- Prefer parallel execution only for independent tasks.
- Prevent concurrent modifications to overlapping files.
- Require review and verification before integrating delegated changes.
- Preserve all approval and security requirements across delegated tasks.
- Report the skills and agents actually used.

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
