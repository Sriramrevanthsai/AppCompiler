# Loom Video Script

Target length: 5-10 minutes.

## 1. Opening

This project is a deterministic app compiler. It turns natural language into a structured app config, validates it, repairs inconsistencies, and proves executability through a runtime simulator.

## 2. Why Multi-Stage

The task explicitly rejects single-prompt generation. I split the system into five stages:

1. Intent extraction.
2. System design.
3. Schema generation.
4. Validation and targeted repair.
5. Runtime simulation.

Each stage has a smaller responsibility, which makes the output easier to inspect, test, repair, and trust.

## 3. Walkthrough

Open the live app and use the CRM prompt. Show:

- The generated app preview.
- Page tabs generated from the UI schema.
- Table rows and form fields generated from the DB schema.
- Endpoint badges generated from the API schema.
- The generated JSON.
- Pipeline stage summaries.
- Validation status.
- Repair count.
- Runtime checks.
- Deterministic hash.

Then click Edge Case and show how the compiler handles ambiguity or conflicts by documenting assumptions.

Click Stress Repair to show actual targeted repairs. This intentionally introduces defects so the validation layer can catch and repair them.

## 4. Validation and Repair

Explain that the validator checks cross-layer consistency:

- UI pages must point to existing API endpoints.
- API fields must exist in database tables.
- Business rules must reference real entities.
- Endpoints must use known roles.
- Tables must have primary keys.

The repair engine does targeted fixes. It does not blindly regenerate the entire app.

## 5. Execution Awareness

The runtime simulator verifies that the config can power an app:

- Pages mount.
- Routes exist.
- Routes are backed by tables.
- Roles are present.
- Business rules can run.
- The preview renderer can produce a usable app shell from the same config.

If these checks fail, the generated output is not considered executable.

## 6. Evaluation Metrics

Run `npm run evaluate`. Show the report:

- 20 prompts total.
- 10 product prompts.
- 10 edge cases.
- Success rate.
- Average repairs per request.
- Average latency.
- Failure types.

Point out that these are measured numbers, not claims.

## 7. Tradeoffs

The demo uses deterministic local rules, so latency and cost are low. In production, I would use an LLM mainly for intent extraction, but keep validation, repair, and runtime simulation deterministic. That gives better control and avoids expensive full retries.

## 8. Close

The strongest part of the project is not the UI. It is the control system: staged compilation, strict schemas, targeted repair, deterministic output, and executable validation.
