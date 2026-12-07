# Workspace Agent Guidelines — Velora E-Commerce

This repository integrates two developer productivity skills under `.agents/skills/`:

- **Ponytail** (`.agents/skills/ponytail/SKILL.md`, `ponytail-audit`, `ponytail-review`): Enforce the smallest complete change, reuse existing helpers and shared services (`src/lib/services/*`, `src/lib/order-status.ts`, `src/lib/validations/*`), avoid redundant dependencies or wrappers, and never skip trust-boundary validation, security, or accessibility.
- **Caveman** (`.agents/skills/caveman/SKILL.md`, `caveman-review`, `caveman-commit`): Keep terminal status, code review comments, and commit messages terse, accurate, and high-signal while preserving exact code, paths, and error payloads.

## Architecture Invariants
- App Router only (`src/app/`), MongoDB + Mongoose (`src/models/`), Auth.js (`src/auth.ts`), Zustand (`src/lib/stores/`), React Hook Form + Zod (`src/lib/validations/`).
- No TanStack Query, no Redux Toolkit, no real payment gateway (COD only).
- Server is the authoritative source for pricing, stock checks, order transitions, and role enforcement.
