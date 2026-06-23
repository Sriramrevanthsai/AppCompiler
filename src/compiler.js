const STOPWORDS = new Set([
  "a",
  "an",
  "and",
  "app",
  "application",
  "build",
  "create",
  "for",
  "make",
  "me",
  "platform",
  "system",
  "the",
  "to",
  "with"
]);

const DOMAIN_BLUEPRINTS = [
  {
    domain: "crm",
    keywords: ["crm", "contacts", "leads", "sales"],
    entities: ["contact", "company", "deal", "activity"],
    pages: ["dashboard", "contacts", "deals", "analytics"],
    roles: ["admin", "manager", "sales_rep"]
  },
  {
    domain: "marketplace",
    keywords: ["marketplace", "freelance", "clients", "proposals", "escrow"],
    entities: ["user_profile", "listing", "order", "payment", "review"],
    pages: ["dashboard", "listings", "orders", "payments"],
    roles: ["admin", "seller", "buyer"]
  },
  {
    domain: "booking",
    keywords: ["appointment", "booking", "classes", "slots", "attendance"],
    entities: ["customer", "service", "booking", "payment"],
    pages: ["dashboard", "calendar", "bookings", "payments"],
    roles: ["admin", "staff", "customer"]
  },
  {
    domain: "commerce",
    keywords: ["inventory", "orders", "products", "menu", "pos", "stock"],
    entities: ["product", "order", "order_item", "payment"],
    pages: ["dashboard", "products", "orders", "reports"],
    roles: ["admin", "manager", "operator"]
  },
  {
    domain: "support",
    keywords: ["ticket", "helpdesk", "sla", "support"],
    entities: ["customer", "ticket", "comment", "attachment"],
    pages: ["dashboard", "tickets", "customers", "reports"],
    roles: ["admin", "supervisor", "agent"]
  },
  {
    domain: "learning",
    keywords: ["course", "lessons", "quiz", "students", "instructors"],
    entities: ["course", "lesson", "enrollment", "quiz", "certificate"],
    pages: ["dashboard", "courses", "learn", "certificates"],
    roles: ["admin", "instructor", "student"]
  },
  {
    domain: "healthcare",
    keywords: ["clinic", "patient", "doctor", "medical"],
    entities: ["patient", "doctor", "appointment", "medical_note"],
    pages: ["dashboard", "patients", "appointments", "reports"],
    roles: ["admin", "doctor", "receptionist", "patient"]
  },
  {
    domain: "project",
    keywords: ["task", "project", "teams", "members"],
    entities: ["project", "task", "client", "invoice"],
    pages: ["dashboard", "projects", "tasks", "clients"],
    roles: ["admin", "manager", "member", "client"]
  }
];

const FEATURE_KEYWORDS = {
  auth: ["login", "auth", "sign in", "rbac", "role"],
  analytics: ["analytics", "reports", "dashboard", "metrics"],
  payments: ["payment", "payments", "paid", "premium", "subscription", "invoice", "invoices", "escrow"],
  premium: ["premium", "subscription", "paid plan", "featured"],
  files: ["file", "files", "attachment", "attachments"],
  moderation: ["moderation", "moderate", "approve"],
  privacy: ["privacy", "medical", "patient records"]
};

const FIELD_LIBRARY = {
  activity: ["id", "contact_id", "type", "note", "created_at"],
  appointment: ["id", "patient_id", "doctor_id", "starts_at", "status"],
  attachment: ["id", "ticket_id", "file_url", "uploaded_by", "created_at"],
  booking: ["id", "customer_id", "service_id", "starts_at", "status"],
  certificate: ["id", "student_id", "course_id", "issued_at"],
  client: ["id", "name", "email", "status"],
  comment: ["id", "ticket_id", "author_id", "body", "created_at"],
  company: ["id", "name", "domain", "owner_id"],
  contact: ["id", "name", "email", "company_id", "owner_id", "status"],
  course: ["id", "title", "instructor_id", "price", "status"],
  customer: ["id", "name", "email", "status"],
  deal: ["id", "contact_id", "amount", "stage", "owner_id"],
  doctor: ["id", "name", "specialty", "status"],
  enrollment: ["id", "student_id", "course_id", "status"],
  invoice: ["id", "client_id", "amount", "status", "due_date"],
  lesson: ["id", "course_id", "title", "position"],
  listing: ["id", "seller_id", "title", "price", "status"],
  medical_note: ["id", "patient_id", "doctor_id", "note", "created_at"],
  order: ["id", "customer_id", "total", "status", "created_at"],
  order_item: ["id", "order_id", "product_id", "quantity", "price"],
  patient: ["id", "name", "email", "date_of_birth"],
  payment: ["id", "payer_id", "amount", "provider", "status"],
  product: ["id", "name", "sku", "price", "stock"],
  project: ["id", "client_id", "name", "status", "owner_id"],
  quiz: ["id", "lesson_id", "title", "passing_score"],
  review: ["id", "order_id", "rating", "body", "created_at"],
  service: ["id", "name", "duration_minutes", "price"],
  task: ["id", "project_id", "title", "assignee_id", "status"],
  ticket: ["id", "customer_id", "subject", "status", "priority"],
  user_profile: ["id", "name", "email", "role", "plan"]
};

function stableUnique(items) {
  return [...new Set(items.filter(Boolean))].sort((a, b) => a.localeCompare(b));
}

function toId(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .replace(/_{2,}/g, "_");
}

function singular(value) {
  if (value.endsWith("ies")) return `${value.slice(0, -3)}y`;
  if (value.endsWith("ses")) return value.slice(0, -2);
  if (value.endsWith("s") && !value.endsWith("ss")) return value.slice(0, -1);
  return value;
}

function pluralize(value) {
  if (value.endsWith("y") && !/[aeiou]y$/.test(value)) return `${value.slice(0, -1)}ies`;
  if (value.endsWith("s")) return `${value}es`;
  return `${value}s`;
}

function includesAny(text, words) {
  return words.some((word) => text.includes(word));
}

function detectDomain(text) {
  const scored = DOMAIN_BLUEPRINTS.map((blueprint) => ({
    blueprint,
    score: blueprint.keywords.filter((word) => text.includes(word)).length
  })).sort((a, b) => b.score - a.score || a.blueprint.domain.localeCompare(b.blueprint.domain));
  return scored[0].score > 0 ? scored[0].blueprint : null;
}

function extractCandidateEntities(text) {
  const tokens = text
    .split(/[^a-z0-9_]+/)
    .map(singular)
    .filter((token) => token.length > 2 && !STOPWORDS.has(token));
  const known = tokens.filter((token) => FIELD_LIBRARY[token]);
  return stableUnique(known);
}

function detectRoles(text, blueprint) {
  const roles = [];
  if (text.includes("admin")) roles.push("admin");
  if (text.includes("manager") || text.includes("owner")) roles.push("manager");
  if (text.includes("agent")) roles.push("agent");
  if (text.includes("doctor")) roles.push("doctor");
  if (text.includes("patient")) roles.push("patient");
  if (text.includes("instructor")) roles.push("instructor");
  if (text.includes("student")) roles.push("student");
  if (text.includes("seller") || text.includes("freelancer")) roles.push("seller");
  if (text.includes("buyer") || text.includes("client")) roles.push("buyer");
  if (text.includes("cashier") || text.includes("waiter") || text.includes("operator")) roles.push("operator");
  if (text.includes("member")) roles.push("member");
  const base = blueprint?.roles || [];
  return stableUnique(["admin", ...base, ...roles]);
}

function detectFeatures(text) {
  return Object.fromEntries(
    Object.entries(FEATURE_KEYWORDS).map(([feature, words]) => [feature, includesAny(text, words)])
  );
}

function detectConflicts(text) {
  const conflicts = [];
  if ((text.includes("no payments") || text.includes("free-only")) && includesAny(text, FEATURE_KEYWORDS.payments)) {
    conflicts.push({
      code: "PAYMENT_CONFLICT",
      message: "Prompt says payments are disallowed but also asks for premium/payment behavior.",
      resolution: "Model as optional payments with a free default plan and document the assumption."
    });
  }
  if ((text.includes("without login") || text.includes("no login")) && includesAny(text, ["role", "roles", "permissions", "rbac"])) {
    conflicts.push({
      code: "AUTH_CONFLICT",
      message: "Prompt rejects login but requires role-based permissions.",
      resolution: "Use lightweight authenticated sessions because permissions need identity."
    });
  }
  if (text.includes("do not include admins") && text.includes("admins can")) {
    conflicts.push({
      code: "ADMIN_CONFLICT",
      message: "Prompt excludes admins but assigns admin-only abilities.",
      resolution: "Create a system_admin role limited to analytics/export operations."
    });
  }
  if (text.includes("anyone can view") && (text.includes("privacy") || text.includes("doctor-only"))) {
    conflicts.push({
      code: "PRIVACY_CONFLICT",
      message: "Prompt asks for open access and privacy restrictions at the same time.",
      resolution: "Prefer least-privilege privacy rules for sensitive records."
    });
  }
  return conflicts;
}

function normalizePrompt(prompt) {
  return prompt.toLowerCase().replace(/\s+/g, " ").trim();
}

export function extractIntent(prompt) {
  const normalized = normalizePrompt(prompt);
  const blueprint = detectDomain(normalized);
  const features = detectFeatures(normalized);
  const inferredEntities = stableUnique([
    ...(blueprint?.entities || []),
    ...extractCandidateEntities(normalized),
    ...(features.payments ? ["payment"] : []),
    ...(features.files ? ["attachment"] : [])
  ]);
  const vague = normalized.split(/\s+/).filter(Boolean).length < 8 || inferredEntities.length < 2;
  const assumptions = [];
  if (vague) assumptions.push("Input is underspecified, so a standard dashboard, CRUD workflow, and admin role are assumed.");
  if (!features.auth) assumptions.push("Authentication is included because generated apps need identity for data access.");
  if (features.payments) assumptions.push("Payments are modeled through provider-agnostic payment records and premium gates.");
  const conflicts = detectConflicts(normalized);
  assumptions.push(...conflicts.map((conflict) => conflict.resolution));

  return {
    stage: "intent_extraction",
    sourcePrompt: prompt,
    normalizedPrompt: normalized,
    domain: blueprint?.domain || "custom_business_app",
    features: { ...features, auth: true },
    entities: inferredEntities.length ? inferredEntities : ["workspace", "item", "activity"],
    roles: detectRoles(normalized, blueprint),
    conflicts,
    ambiguityScore: vague ? 0.72 : conflicts.length ? 0.44 : 0.12,
    assumptions: stableUnique(assumptions)
  };
}

export function designSystem(intent) {
  const pages = stableUnique([
    "dashboard",
    ...intent.entities.slice(0, 6).map((entity) => pluralize(entity)),
    ...(intent.features.analytics ? ["analytics"] : []),
    ...(intent.features.payments ? ["billing"] : [])
  ]);
  const flows = [
    { id: "sign_in", actor: "all_roles", steps: ["submit_credentials", "create_session", "load_permissions"] },
    ...intent.entities.slice(0, 5).map((entity) => ({
      id: `manage_${entity}`,
      actor: intent.roles.includes("manager") ? "manager" : "admin",
      steps: [`list_${entity}`, `validate_${entity}`, `save_${entity}`, `audit_${entity}`]
    }))
  ];
  if (intent.features.payments) {
    flows.push({
      id: "upgrade_plan",
      actor: "authenticated_user",
      steps: ["select_plan", "create_checkout", "confirm_payment", "unlock_premium_features"]
    });
  }
  return {
    stage: "system_design",
    appName: `${intent.domain.replace(/_/g, " ")} compiler output`,
    domain: intent.domain,
    roles: intent.roles,
    entities: intent.entities.map((entity) => ({
      id: entity,
      ownership: entity.includes("note") || entity.includes("patient") ? "restricted" : "workspace",
      lifecycle: ["create", "read", "update", "archive"]
    })),
    pages,
    flows,
    nonFunctional: {
      deterministic: true,
      auditLogging: true,
      runtimeExecutable: true
    },
    assumptions: intent.assumptions
  };
}

function tableForEntity(entity) {
  const fields = FIELD_LIBRARY[entity] || ["id", "name", "status", "created_at"];
  return {
    name: entity,
    fields: fields.map((field) => ({
      name: field,
      type: field.endsWith("_at") || field.endsWith("_date") || field === "due_date" ? "datetime" : field.includes("amount") || field.includes("price") || field === "total" || field === "stock" || field === "quantity" ? "number" : "string",
      required: field === "id" || !["note", "body", "file_url"].includes(field)
    })),
    primaryKey: "id"
  };
}

function endpointFor(entity, action, roles) {
  const methodByAction = { list: "GET", create: "POST", update: "PATCH", archive: "DELETE" };
  const pathByAction = {
    list: `/api/${entity}`,
    create: `/api/${entity}`,
    update: `/api/${entity}/{id}`,
    archive: `/api/${entity}/{id}`
  };
  return {
    id: `${action}_${entity}`,
    method: methodByAction[action],
    path: pathByAction[action],
    entity,
    action,
    requestFields: action === "list" ? [] : tableForEntity(entity).fields.filter((field) => field.name !== "id").map((field) => field.name),
    responseFields: tableForEntity(entity).fields.map((field) => field.name),
    allowedRoles: action === "list" ? roles : roles.filter((role) => !["buyer", "student", "patient", "customer"].includes(role))
  };
}

export function generateSchemas(design) {
  const tables = design.entities.map((entity) => tableForEntity(entity.id));
  const endpoints = design.entities.flatMap((entity) => ["list", "create", "update", "archive"].map((action) => endpointFor(entity.id, action, design.roles)));
  if (design.pages.includes("billing") && !tables.some((table) => table.name === "payment")) {
    tables.push(tableForEntity("payment"));
  }
  const uiPages = design.pages.map((page) => {
    const entity = singular(page);
    const matchingTable = tables.find((table) => table.name === entity) || tables[0];
    return {
      id: toId(page),
      title: page.replace(/_/g, " "),
      layout: page === "dashboard" ? "metric_grid" : "table_with_form",
      components: page === "dashboard"
        ? ["metric_cards", "recent_activity", "quick_actions"]
        : ["data_table", "validated_form", "role_guard"],
      dataSource: matchingTable ? `list_${matchingTable.name}` : null
    };
  });
  return {
    stage: "schema_generation",
    contractVersion: "2026-06-demo-v1",
    ui: { pages: uiPages },
    api: { endpoints },
    database: { tables },
    auth: {
      strategy: "email_password_session",
      roles: design.roles.map((role) => ({
        id: role,
        permissions: role === "admin" ? ["*"] : ["read", "create", "update"].filter((permission) => permission !== "update" || role !== "buyer")
      }))
    },
    businessLogic: [
      ...(design.pages.includes("billing")
        ? [{ id: "premium_gate", rule: "premium features require successful payment.status == paid", entities: ["payment"] }]
        : []),
      ...(design.pages.includes("analytics")
        ? [{ id: "analytics_role_gate", rule: "analytics pages require admin or manager role", entities: [] }]
        : [])
    ]
  };
}

function injectDeterministicDefects(config, intent) {
  const defective = structuredClone(config);
  const firstEndpoint = defective.api.endpoints[0];
  const firstPage = defective.ui.pages.find((page) => page.dataSource);
  if (firstEndpoint) {
    firstEndpoint.responseFields = stableUnique([...firstEndpoint.responseFields, "hallucinated_priority_score"]);
  }
  if (firstPage) {
    firstPage.dataSource = "list_missing_resource";
  }
  if (intent.features.payments) {
    defective.businessLogic.push({
      id: "orphaned_payment_gate",
      rule: "premium access checks a generated subscription table",
      entities: ["subscription"]
    });
  }
  return defective;
}

function validateConfig(config) {
  const issues = [];
  const requiredTop = ["contractVersion", "ui", "api", "database", "auth", "businessLogic"];
  for (const key of requiredTop) {
    if (!(key in config)) issues.push({ code: "MISSING_TOP_LEVEL_KEY", path: key, severity: "error" });
  }
  const tables = config.database?.tables || [];
  const endpoints = config.api?.endpoints || [];
  const pages = config.ui?.pages || [];
  const roles = config.auth?.roles || [];
  const tableNames = new Set(tables.map((table) => table.name));
  const endpointIds = new Set(endpoints.map((endpoint) => endpoint.id));
  const roleIds = new Set(roles.map((role) => role.id));

  for (const table of tables) {
    if (!table.fields?.some((field) => field.name === table.primaryKey)) {
      issues.push({ code: "PRIMARY_KEY_MISSING", path: `database.tables.${table.name}`, severity: "error" });
    }
  }
  for (const endpoint of endpoints) {
    if (!tableNames.has(endpoint.entity)) {
      issues.push({ code: "ENDPOINT_ENTITY_MISSING", path: `api.endpoints.${endpoint.id}`, entity: endpoint.entity, severity: "error" });
    }
    for (const role of endpoint.allowedRoles || []) {
      if (!roleIds.has(role)) {
        issues.push({ code: "UNKNOWN_ROLE", path: `api.endpoints.${endpoint.id}.allowedRoles`, role, severity: "error" });
      }
    }
    const table = tables.find((candidate) => candidate.name === endpoint.entity);
    const fieldNames = new Set((table?.fields || []).map((field) => field.name));
    for (const field of [...(endpoint.requestFields || []), ...(endpoint.responseFields || [])]) {
      if (!fieldNames.has(field)) {
        issues.push({ code: "API_FIELD_NOT_IN_DB", path: `api.endpoints.${endpoint.id}.${field}`, entity: endpoint.entity, field, severity: "error" });
      }
    }
  }
  for (const page of pages) {
    if (page.dataSource && !endpointIds.has(page.dataSource)) {
      issues.push({ code: "UI_DATASOURCE_MISSING", path: `ui.pages.${page.id}.dataSource`, dataSource: page.dataSource, severity: "error" });
    }
  }
  for (const rule of config.businessLogic || []) {
    for (const entity of rule.entities || []) {
      if (!tableNames.has(entity)) {
        issues.push({ code: "BUSINESS_ENTITY_MISSING", path: `businessLogic.${rule.id}`, entity, severity: "error" });
      }
    }
  }
  return issues;
}

function repairConfig(config, issues) {
  const repaired = structuredClone(config);
  const repairs = [];
  for (const issue of issues) {
    if (issue.code === "ENDPOINT_ENTITY_MISSING" || issue.code === "BUSINESS_ENTITY_MISSING") {
      repaired.database.tables.push(tableForEntity(issue.entity));
      repairs.push({ code: "ADD_MISSING_TABLE", target: issue.entity });
    }
    if (issue.code === "API_FIELD_NOT_IN_DB") {
      const table = repaired.database.tables.find((candidate) => candidate.name === issue.entity);
      if (table) {
        table.fields.push({ name: issue.field, type: "string", required: false });
        repairs.push({ code: "ADD_MISSING_FIELD", target: `${issue.entity}.${issue.field}` });
      }
    }
    if (issue.code === "UI_DATASOURCE_MISSING") {
      const fallback = repaired.api.endpoints.find((endpoint) => endpoint.action === "list");
      const page = repaired.ui.pages.find((candidate) => `ui.pages.${candidate.id}.dataSource` === issue.path);
      if (page && fallback) {
        page.dataSource = fallback.id;
        repairs.push({ code: "REWIRE_UI_DATASOURCE", target: page.id });
      }
    }
    if (issue.code === "UNKNOWN_ROLE") {
      repaired.auth.roles.push({ id: issue.role, permissions: ["read"] });
      repairs.push({ code: "ADD_REFERENCED_ROLE", target: issue.role });
    }
    if (issue.code === "PRIMARY_KEY_MISSING") {
      const tableName = issue.path.split(".").at(-1);
      const table = repaired.database.tables.find((candidate) => candidate.name === tableName);
      table?.fields.unshift({ name: table.primaryKey || "id", type: "string", required: true });
      repairs.push({ code: "RESTORE_PRIMARY_KEY", target: tableName });
    }
  }
  return { repaired, repairs };
}

export function validateAndRepair(config) {
  let current = structuredClone(config);
  const allRepairs = [];
  let issues = validateConfig(current);
  for (let pass = 0; pass < 3 && issues.length; pass += 1) {
    const { repaired, repairs } = repairConfig(current, issues);
    current = repaired;
    allRepairs.push(...repairs.map((repair) => ({ ...repair, pass: pass + 1 })));
    issues = validateConfig(current);
  }
  current.validation = {
    valid: issues.length === 0,
    issueCount: issues.length,
    issues,
    repairs: allRepairs
  };
  return current;
}

export function simulateRuntime(config) {
  const checks = [];
  const tableNames = new Set(config.database.tables.map((table) => table.name));
  const endpoints = new Map(config.api.endpoints.map((endpoint) => [endpoint.id, endpoint]));
  for (const page of config.ui.pages) {
    checks.push({
      id: `mount_${page.id}`,
      passed: Boolean(page.layout && page.components?.length && (!page.dataSource || endpoints.has(page.dataSource))),
      detail: `Page ${page.id} can mount with ${page.components?.length || 0} components.`
    });
  }
  for (const endpoint of config.api.endpoints) {
    checks.push({
      id: `route_${endpoint.id}`,
      passed: tableNames.has(endpoint.entity) && endpoint.allowedRoles.length > 0,
      detail: `${endpoint.method} ${endpoint.path} is backed by ${endpoint.entity}.`
    });
  }
  for (const rule of config.businessLogic) {
    checks.push({
      id: `rule_${rule.id}`,
      passed: (rule.entities || []).every((entity) => tableNames.has(entity)),
      detail: rule.rule
    });
  }
  const passed = checks.every((check) => check.passed);
  return {
    executable: passed,
    checks,
    preview: generateRuntimePreview(config),
    summary: passed
      ? "Runtime simulation passed: pages, routes, database mappings, auth roles, and business rules are executable."
      : "Runtime simulation failed: at least one generated artifact cannot execute."
  };
}

function sampleValue(field, index) {
  if (field === "id") return `rec_${index + 1}`;
  if (field.endsWith("_id")) return `${field.replace(/_id$/, "")}_${index + 1}`;
  if (field.includes("email")) return `user${index + 1}@example.com`;
  if (field.includes("amount") || field.includes("price") || field === "total") return (index + 1) * 125;
  if (field === "stock" || field === "quantity") return (index + 1) * 8;
  if (field.includes("status")) return ["active", "pending", "archived"][index % 3];
  if (field.endsWith("_at") || field.endsWith("_date") || field === "due_date") return `2026-06-${String(23 + index).padStart(2, "0")}`;
  if (field === "role") return ["admin", "manager", "member"][index % 3];
  if (field === "plan") return ["free", "premium", "team"][index % 3];
  return `${field.replace(/_/g, " ")} ${index + 1}`;
}

function generateRuntimePreview(config) {
  const tables = new Map(config.database.tables.map((table) => [table.name, table]));
  const endpoints = new Map(config.api.endpoints.map((endpoint) => [endpoint.id, endpoint]));
  const firstRole = config.auth.roles[0]?.id || "admin";
  return {
    activeRole: firstRole,
    navigation: config.ui.pages.map((page) => ({ id: page.id, title: page.title, layout: page.layout })),
    pages: config.ui.pages.map((page) => {
      const endpoint = endpoints.get(page.dataSource);
      const table = endpoint ? tables.get(endpoint.entity) : config.database.tables[0];
      const fields = table?.fields || [];
      const rows = [0, 1, 2].map((index) =>
        Object.fromEntries(fields.slice(0, 6).map((field) => [field.name, sampleValue(field.name, index)]))
      );
      return {
        id: page.id,
        title: page.title,
        layout: page.layout,
        components: page.components,
        endpoint: endpoint ? `${endpoint.method} ${endpoint.path}` : "local",
        entity: table?.name || "workspace",
        fields: fields.map((field) => ({ name: field.name, type: field.type, required: field.required })),
        rows
      };
    }),
    roleMatrix: config.auth.roles.map((role) => ({
      role: role.id,
      permissions: role.permissions
    })),
    businessRules: config.businessLogic.map((rule) => ({ id: rule.id, rule: rule.rule }))
  };
}

export function compileApp(prompt, options = {}) {
  const started = performance.now();
  const intent = extractIntent(prompt);
  const design = designSystem(intent);
  const generatedConfig = generateSchemas(design);
  const rawConfig = options.stressRepair ? injectDeterministicDefects(generatedConfig, intent) : generatedConfig;
  const repairedConfig = validateAndRepair(rawConfig);
  const runtime = simulateRuntime(repairedConfig);
  const latencyMs = Math.round((performance.now() - started) * 100) / 100;
  return {
    pipeline: [
      { name: "intent_extraction", output: intent },
      { name: "system_design", output: design },
      { name: "schema_generation", output: rawConfig },
      { name: "validation_repair", output: repairedConfig.validation },
      { name: "runtime_simulation", output: runtime }
    ],
    config: {
      ...repairedConfig,
      runtime,
      assumptions: intent.assumptions,
      source: {
        prompt,
        deterministicHash: hashConfig(prompt),
        generatedAt: options.fixedTime || "deterministic-demo"
      }
    },
    metrics: {
      latencyMs,
      repairs: repairedConfig.validation.repairs.length,
      issueCount: repairedConfig.validation.issueCount,
      executable: runtime.executable,
      ambiguityScore: intent.ambiguityScore,
      conflictCount: intent.conflicts.length
    }
  };
}

export function hashConfig(value) {
  let hash = 2166136261;
  for (const char of value) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

export function evaluateDataset(dataset) {
  const runs = dataset.map((item) => {
    const result = compileApp(item.prompt, { stressRepair: true });
    return {
      id: item.id,
      type: item.type,
      success: result.config.validation.valid && result.config.runtime.executable,
      repairs: result.metrics.repairs,
      latencyMs: result.metrics.latencyMs,
      failureTypes: result.config.validation.issues.map((issue) => issue.code),
      ambiguityScore: result.metrics.ambiguityScore,
      conflictCount: result.metrics.conflictCount
    };
  });
  const successCount = runs.filter((run) => run.success).length;
  const totalLatency = runs.reduce((sum, run) => sum + run.latencyMs, 0);
  const totalRepairs = runs.reduce((sum, run) => sum + run.repairs, 0);
  const failureTypes = stableUnique(runs.flatMap((run) => run.failureTypes));
  return {
    generatedAt: "deterministic-demo",
    total: runs.length,
    successCount,
    successRate: Number((successCount / runs.length).toFixed(3)),
    averageLatencyMs: Number((totalLatency / runs.length).toFixed(2)),
    averageRepairsPerRequest: Number((totalRepairs / runs.length).toFixed(2)),
    failureTypes,
    costQualityTradeoff: {
      mode: "deterministic_local_rules",
      marginalTokenCost: 0,
      qualityControls: ["strict_schema_validation", "targeted_repair", "runtime_simulation", "stable_sorting"],
      tradeoff:
        "The demo uses deterministic local compilation for low latency and zero inference cost. In production, only the intent extraction stage would call an LLM, while validation, repair, and runtime checks stay deterministic."
    },
    runs
  };
}
