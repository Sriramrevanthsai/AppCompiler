import { compileApp } from "../src/compiler.js";
import { edgeCasePrompts } from "../src/datasets.js";

const promptEl = document.querySelector("#prompt");
const compileButton = document.querySelector("#compile");
const edgeButton = document.querySelector("#edge");
const stressButton = document.querySelector("#stress");
const copyButton = document.querySelector("#copy");
const jsonEl = document.querySelector("#json");
const stagesEl = document.querySelector("#stages");
const checksEl = document.querySelector("#checks");
const validEl = document.querySelector("#valid");
const repairsEl = document.querySelector("#repairs");
const latencyEl = document.querySelector("#latency");
const runtimeEl = document.querySelector("#runtime");
const hashEl = document.querySelector("#hash");
const runtimeSummaryEl = document.querySelector("#runtime-summary");
const previewRoleEl = document.querySelector("#preview-role");
const previewNavEl = document.querySelector("#preview-nav");
const previewEntityEl = document.querySelector("#preview-entity");
const previewPageEl = document.querySelector("#preview-page");
const previewEndpointEl = document.querySelector("#preview-endpoint");
const previewKpisEl = document.querySelector("#preview-kpis");
const previewTableHeadEl = document.querySelector("#preview-table-head");
const previewTableBodyEl = document.querySelector("#preview-table-body");
const previewFormEl = document.querySelector("#preview-form");
const previewRulesEl = document.querySelector("#preview-rules");

let edgeIndex = 0;
let latestJson = "";
let latestResult = null;
let activePreviewPage = 0;

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function summarizeStage(stage) {
  const output = stage.output;
  if (stage.name === "intent_extraction") {
    return `${output.domain}; ${output.entities.length} entities; ${output.roles.length} roles; ambiguity ${output.ambiguityScore}`;
  }
  if (stage.name === "system_design") {
    return `${output.pages.length} pages, ${output.flows.length} flows, audit logging enabled`;
  }
  if (stage.name === "schema_generation") {
    return `${output.database.tables.length} tables, ${output.api.endpoints.length} endpoints, ${output.ui.pages.length} UI pages`;
  }
  if (stage.name === "validation_repair") {
    return output.valid ? `${output.repairs.length} targeted repairs, no remaining issues` : `${output.issueCount} unresolved issues`;
  }
  if (stage.name === "runtime_simulation") {
    return output.summary;
  }
  return "Completed";
}

function render(result) {
  latestResult = result;
  latestJson = JSON.stringify(result.config, null, 2);
  jsonEl.textContent = latestJson;
  validEl.textContent = result.config.validation.valid ? "yes" : "no";
  repairsEl.textContent = String(result.metrics.repairs);
  latencyEl.textContent = `${result.metrics.latencyMs}ms`;
  runtimeEl.textContent = result.config.runtime.executable ? "pass" : "fail";
  hashEl.textContent = `hash ${result.config.source.deterministicHash}`;
  runtimeSummaryEl.textContent = result.config.runtime.executable ? "all checks passed" : "attention needed";
  runtimeSummaryEl.classList.toggle("failed", !result.config.runtime.executable);

  stagesEl.innerHTML = result.pipeline
    .map(
      (stage, index) => `
        <li>
          <strong>${index + 1}. ${stage.name.replace(/_/g, " ")}</strong>
          <p>${summarizeStage(stage)}</p>
        </li>
      `
    )
    .join("");

  checksEl.innerHTML = result.config.runtime.checks
    .slice(0, 12)
    .map(
      (check) => `
        <li>
          <strong>${check.passed ? "Pass" : "Fail"} - ${check.id}</strong>
          <p>${check.detail}</p>
        </li>
      `
    )
    .join("");

  renderPreview(result.config.runtime.preview, activePreviewPage);
}

function renderPreview(preview, pageIndex = 0) {
  if (!preview?.pages?.length) return;
  activePreviewPage = Math.min(pageIndex, preview.pages.length - 1);
  const page = preview.pages[activePreviewPage];
  const fields = page.fields.slice(0, 5);
  previewRoleEl.textContent = `role ${preview.activeRole}`;
  previewEntityEl.textContent = `${page.entity} module`;
  previewPageEl.textContent = page.title;
  previewEndpointEl.textContent = page.endpoint;

  previewNavEl.innerHTML = preview.navigation
    .map(
      (item, index) => `
        <button type="button" class="preview-tab ${index === activePreviewPage ? "active" : ""}" data-page-index="${index}">
          ${escapeHtml(item.title)}
        </button>
      `
    )
    .join("");

  previewKpisEl.innerHTML = [
    { label: "records", value: page.rows.length },
    { label: "fields", value: page.fields.length },
    { label: "components", value: page.components.length }
  ]
    .map(
      (item) => `
        <div>
          <strong>${escapeHtml(item.value)}</strong>
          <span>${escapeHtml(item.label)}</span>
        </div>
      `
    )
    .join("");

  previewTableHeadEl.innerHTML = `<tr>${fields.map((field) => `<th>${escapeHtml(field.name)}</th>`).join("")}</tr>`;
  previewTableBodyEl.innerHTML = page.rows
    .map((row) => `<tr>${fields.map((field) => `<td>${escapeHtml(row[field.name] ?? "-")}</td>`).join("")}</tr>`)
    .join("");

  previewFormEl.innerHTML = fields
    .filter((field) => field.name !== "id")
    .slice(0, 4)
    .map(
      (field) => `
        <label>
          <span>${escapeHtml(field.name)}${field.required ? " *" : ""}</span>
          <input value="${escapeHtml(field.type === "number" ? 0 : "")}" placeholder="${escapeHtml(field.type)}">
        </label>
      `
    )
    .join("");

  previewRulesEl.innerHTML = preview.businessRules.length
    ? preview.businessRules.map((rule) => `<span>${escapeHtml(rule.id)}</span>`).join("")
    : "<span>standard CRUD permissions</span>";
}

function compileCurrentPrompt() {
  render(compileApp(promptEl.value));
}

compileButton.addEventListener("click", compileCurrentPrompt);

edgeButton.addEventListener("click", () => {
  const item = edgeCasePrompts[edgeIndex % edgeCasePrompts.length];
  edgeIndex += 1;
  promptEl.value = item.prompt;
  compileCurrentPrompt();
});

stressButton.addEventListener("click", () => {
  render(compileApp(promptEl.value, { stressRepair: true }));
});

copyButton.addEventListener("click", async () => {
  await navigator.clipboard.writeText(latestJson);
  copyButton.textContent = "Copied";
  window.setTimeout(() => {
    copyButton.textContent = "Copy";
  }, 900);
});

previewNavEl.addEventListener("click", (event) => {
  const button = event.target.closest("[data-page-index]");
  if (!button || !latestResult) return;
  renderPreview(latestResult.config.runtime.preview, Number(button.dataset.pageIndex));
});

compileCurrentPrompt();
