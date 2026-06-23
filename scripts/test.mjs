import assert from "node:assert/strict";
import { compileApp } from "../src/compiler.js";

const prompt =
  "Build a CRM with login, contacts, dashboard, role-based access, and premium plan with payments. Admins can see analytics.";

const first = compileApp(prompt);
const second = compileApp(prompt);
const stressed = compileApp(prompt, { stressRepair: true });

assert.equal(first.config.validation.valid, true, "compiled config must be valid");
assert.equal(first.config.runtime.executable, true, "compiled config must be executable");
assert.deepEqual(first.config.database, second.config.database, "database output must be deterministic");
assert.deepEqual(first.config.api, second.config.api, "api output must be deterministic");
assert.deepEqual(first.config.ui, second.config.ui, "ui output must be deterministic");
assert.ok(first.config.api.endpoints.length >= first.config.database.tables.length, "api should expose generated entities");
assert.ok(first.config.auth.roles.some((role) => role.id === "admin"), "admin role is required");
assert.ok(first.pipeline.length === 5, "pipeline must have five explicit stages");
assert.equal(stressed.config.validation.valid, true, "stressed config must repair to valid");
assert.equal(stressed.config.runtime.executable, true, "stressed config must repair to executable");
assert.ok(stressed.config.validation.repairs.length >= 2, "stress mode must demonstrate targeted repairs");

console.log("All compiler tests passed.");
