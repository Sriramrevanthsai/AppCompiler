# Architecture

## Goal

The system converts open-ended product requests into a strict, executable app configuration. It is intentionally structured like a compiler so reliability is handled by stages, contracts, validation, repair, and runtime checks instead of one large generation step.

## Pipeline

1. Intent extraction
   - Normalizes the prompt.
   - Detects domain, features, entities, roles, ambiguity, conflicts, and assumptions.
   - Produces a stable intermediate representation.

2. System design
   - Converts intent into architecture decisions.
   - Defines pages, flows, ownership model, roles, and non-functional constraints.

3. Schema generation
   - Generates the strict app config:
     - UI pages and components.
     - API endpoints, methods, request fields, response fields, and role access.
     - Database tables, fields, types, required markers, and primary keys.
     - Auth strategy, roles, and permissions.
     - Business rules such as premium gating and analytics access.

4. Validation and repair
   - Checks required top-level fields, UI data sources, API-to-DB mappings, auth roles, primary keys, and business-logic references.
   - Repairs only the failing part. For example, a dangling UI data source is rewired without regenerating the whole config.
   - Stress Repair mode injects deterministic defects, such as hallucinated API fields, dangling UI data sources, and orphaned business-rule entities, so the repair engine can be measured under pressure.

5. Runtime simulation
   - Simulates page mounting, route binding, table backing, role availability, and business-rule execution.
   - Marks the output executable only when all checks pass.
   - Produces deterministic preview data so the browser can render a working app shell from the same contract.

## Generated App Preview

The browser demo does not stop at JSON. It renders a live app shell from the compiled configuration:

- Navigation comes from `ui.pages`.
- Tables and form fields come from the database schema.
- Endpoint badges come from the API schema.
- The active role comes from auth.
- Business-rule chips come from the business logic layer.

This proves the output is internally consistent enough to drive a runtime, even though the demo is not a full production app builder.

## Determinism

The demo avoids randomness and external inference calls. It uses normalized text, stable sorting, deterministic naming, fixed schemas, and a deterministic hash. The same prompt produces the same structural output.

## Failure Handling

The compiler handles vague, conflicting, and incomplete prompts by documenting assumptions and preferring production-safe defaults:

- Underspecified prompts get a standard dashboard, CRUD workflow, and admin role.
- Role-based access implies authentication even if the prompt forgets login.
- Payment conflicts become optional payments with a free default plan.
- Sensitive healthcare conflicts prefer least-privilege privacy rules.

## Cost vs Quality

The current demo has zero model cost because it is deterministic and local. In a production version, an LLM would be used only for intent extraction and maybe high-level design suggestions. The strict schema validator, repair engine, and runtime simulator should stay deterministic because they are the control layer.

This creates a practical tradeoff:

- Low latency: local validation and repair are fast.
- Lower cost: no full retries for the entire output.
- Higher quality: only invalid subgraphs are repaired.
- Better control: execution checks gate the final result.
