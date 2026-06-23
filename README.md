# App Compiler Demo

A dependency-free, deterministic system that behaves like a small compiler for software generation:

```text
natural language -> intent IR -> system design -> app config -> validation/repair -> runtime simulation
```

The project is built for the AI Engineer Internship demo task. It focuses on reliability, strict contracts, cross-layer consistency, targeted repair, execution awareness, and measurable evaluation.

## Quick Start

```bash
npm start
```

Open `http://localhost:4173`.

Run the quality checks and evaluation:

```bash
npm test
npm run evaluate
```

The evaluation writes metrics to `reports/evaluation-report.json`.

## What It Demonstrates

- Multi-stage generation pipeline instead of one prompt.
- Strict JSON contract with required sections for UI, API, DB, auth, business logic, assumptions, validation, and runtime.
- Validation and targeted repair for missing entities, dangling API references, UI/API mismatches, auth issues, and business-rule inconsistencies.
- Deterministic behavior using normalized parsing, stable ordering, fixed naming rules, and no randomness.
- Execution awareness through a minimal runtime simulator that mounts pages, checks API routes, validates DB-backed fields, and executes permission/gating checks.
- A generated app preview that renders pages, table rows, form fields, endpoint bindings, roles, and business rules directly from the compiled config.
- Evaluation framework with 10 product prompts and 10 edge cases, recording success rate, targeted repair counts, failure types, and latency.
- Stress Repair mode injects deterministic schema defects to prove the repair engine fixes specific broken layers instead of blindly retrying.

## Project Structure

```text
src/compiler.js          Core compiler pipeline, validator, repair engine, runtime simulator
src/datasets.js          Product and edge-case evaluation prompts
public/index.html        Browser interface
public/app.js            UI logic
public/styles.css        Polished static interface
scripts/server.mjs       Local static server
scripts/test.mjs         Determinism and contract tests
scripts/evaluate.mjs     Metrics runner
docs/ARCHITECTURE.md     End-to-end design explanation
docs/LOOM_SCRIPT.md      5-10 minute video outline
```

## Suggested Submission Notes

Use the live URL for the hosted `public` app, the GitHub repo for this code, and the Loom script in `docs/LOOM_SCRIPT.md` as your video guide.

In the video, position this as a compiler/control-layer prototype, not a full no-code builder. The strongest signal is that the same generated contract drives validation, repair, runtime checks, and the live app preview.
