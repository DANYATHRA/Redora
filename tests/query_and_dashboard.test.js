const test = require("node:test");
const assert = require("node:assert/strict");
const queryEngine = require("../lib/queryEngine");
const nl2sql = require("../lib/nl2sql");

const MOCK_ITEMS = Array.from({ length: 1205 }, (_, i) => ({
  id: i + 1,
  name: `Medicine ${i + 1}`,
  code: `MED-${String(i + 1).padStart(4, "0")}`,
  category: i % 2 === 0 ? "Medicine" : "Consumable",
  unit: "strips",
  reorder_level: 50,
  active: 1,
}));

const MOCK_BATCHES = [
  { id: 1, item_id: 1, store_id: 1, batch_no: "B001", quantity: 100, unit_cost: 12.5, expiry_date: "2027-01-01" },
  { id: 2, item_id: 2, store_id: 1, batch_no: "B002", quantity: 20, unit_cost: 50.0, expiry_date: "2027-06-01" },
];

const mockLoaders = {
  items: async () => MOCK_ITEMS,
  batches: async () => MOCK_BATCHES,
  movements: async () => [],
  suppliers: async () => [],
  departments: async () => [{ id: 1, name: "ICU" }],
  stores: async () => [{ id: 1, name: "Main Central Pharmacy" }],
  purchase_orders: async () => [],
  indents: async () => [],
};

test("validate() rejects SQL injection, multi-statement, and comment escape attempts", () => {
  const badInputs = [
    "",
    "   ",
    "SELECT * FROM items; DROP TABLE items",
    "SELECT * FROM items -- comment",
    "SELECT * FROM items /* comment */",
    "DROP TABLE items",
    "SHOW TABLES",
  ];
  for (const sql of badInputs) {
    assert.throws(() => queryEngine.validate(sql), queryEngine.SQLError, `Expected SQLError for: ${sql}`);
  }
});

test("validate() rejects INSERT, UPDATE, DELETE, DROP, ATTACH even inside a CTE", () => {
  const ddlInputs = [
    "INSERT INTO items (name) VALUES ('x')",
    "UPDATE items SET name = 'x'",
    "DELETE FROM items",
    "DROP TABLE items",
    "ATTACH DATABASE 'foo' AS bar",
    "WITH cte AS (DELETE FROM items) SELECT * FROM cte",
    "WITH cte AS (INSERT INTO items VALUES (1)) SELECT * FROM cte",
    "WITH cte AS (UPDATE items SET reorder_level = 0) SELECT * FROM cte",
    "WITH cte AS (DROP TABLE batches) SELECT * FROM items",
    "WITH cte AS (ATTACH DATABASE 'x' AS y) SELECT * FROM items",
  ];
  for (const sql of ddlInputs) {
    assert.throws(() => queryEngine.validate(sql), queryEngine.SQLError, `Expected SQLError for: ${sql}`);
  }
});

test("validate() allows valid read-only SELECT queries including string literals with dashes or keywords", () => {
  assert.equal(
    queryEngine.validate("SELECT * FROM items WHERE code = 'MED--001' AND notes != 'delete';"),
    "SELECT * FROM items WHERE code = 'MED--001' AND notes != 'delete'"
  );
  assert.equal(
    queryEngine.validate("WITH low AS (SELECT * FROM items WHERE reorder_level > 10) SELECT * FROM low"),
    "WITH low AS (SELECT * FROM items WHERE reorder_level > 10) SELECT * FROM low"
  );
});

test("run() enforces MAX_ROWS cap and sets truncated: true", async () => {
  const res = await queryEngine.run("SELECT id, name FROM items", { loaders: mockLoaders });
  assert.equal(res.truncated, true);
  assert.equal(res.row_count, queryEngine.MAX_ROWS);
  assert.equal(res.rows.length, queryEngine.MAX_ROWS);
  assert.deepEqual(res.columns, ["id", "name"]);

  const small = await queryEngine.run("SELECT id, name FROM items LIMIT 5", { loaders: mockLoaders });
  assert.equal(small.truncated, false);
  assert.equal(small.row_count, 5);
});

test("run() cuts off expensive / slow queries at timeoutMs", async () => {
  const slowLoaders = {
    ...mockLoaders,
    items: async () => MOCK_ITEMS.slice(0, 80),
  };
  await assert.rejects(
    () =>
      queryEngine.run(
        "SELECT a.id FROM items a, items b, items c",
        { loaders: slowLoaders, timeoutMs: 25 }
      ),
    (err) => err instanceof queryEngine.SQLError && /time limit/i.test(err.message)
  );
});

test("run() rejects queries against excluded credential/sensitive tables", async () => {
  for (const forbidden of ["users", "sessions", "passwordresets", "writeoffrequests"]) {
    await assert.rejects(
      () => queryEngine.run(`SELECT * FROM ${forbidden}`, { loaders: mockLoaders }),
      (err) => err instanceof queryEngine.SQLError && /does not exist/i.test(err.message)
    );
  }
});

test("nl2sql.ask() retries up to 3 times on bad SQL and returns corrected result", async () => {
  const responses = [
    "```sql\nSELECT * FROM non_existent_table\n```\nExplanation: First bad attempt.",
    "```sql\nSELECT * FROM items; DROP TABLE items\n```\nExplanation: Second invalid attempt.",
    "```sql\nSELECT id, name FROM items LIMIT 3\n```\nExplanation: Returns the first 3 items.",
  ];
  let callCount = 0;
  const mockLlm = {
    available: () => true,
    complete: async () => responses[callCount++],
  };
  const mockEngine = {
    schema: () => queryEngine.schema(mockLoaders),
    run: (sql) => queryEngine.run(sql, { loaders: mockLoaders }),
  };

  const res = await nl2sql.ask("Show 3 items", 3, mockLlm, mockEngine);
  assert.equal(callCount, 3);
  assert.equal(res.error, null);
  assert.equal(res.attempts.length, 3);
  assert.ok(res.attempts[0].error);
  assert.ok(res.attempts[1].error);
  assert.equal(res.attempts[2].error, null);
  assert.equal(res.row_count, 3);
  assert.equal(res.explanation, "Returns the first 3 items.");
});

test("All new query and dashboard routes return 403 for non-admin (staff) sessions and 503 when GEMINI_API_KEY is unset", async () => {
  const db = require("../db");
  // Save originals and stub DB boot + session lookup so test runs standalone without MongoDB Atlas
  const orig = {
    connectDB: db.connectDB,
    seedDepartments: db.seedDepartments,
    seedStores: db.seedStores,
    seedAlertConfig: db.seedAlertConfig,
    ensureAdmin: db.ensureAdmin,
    seedSampleCatalog: db.seedSampleCatalog,
    sessionFindOne: db.Session.findOne,
    userFindOne: db.User.findOne,
  };

  db.connectDB = async () => {};
  db.seedDepartments = async () => {};
  db.seedStores = async () => {};
  db.seedAlertConfig = async () => {};
  db.ensureAdmin = async () => {};
  db.seedSampleCatalog = async () => {};

  let activeRole = "staff";
  db.Session.findOne = async () => ({ user_id: activeRole === "admin" ? 1 : 2, expires_at: Date.now() + 60000 });
  db.User.findOne = async () =>
    activeRole === "admin"
      ? { id: 1, username: "admin", name: "Administrator", role: "admin", email: "admin@hospital.org", active: 1 }
      : { id: 2, username: "staff", name: "Pharmacy Staff", role: "staff", email: "staff@hospital.org", active: 1 };

  const app = require("../server");
  const server = app.listen(0);
  await new Promise((r) => server.once("listening", r));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const routes = [
      ["POST", "/api/query/run", { sql: "SELECT 1" }],
      ["GET", "/api/query/schema"],
      ["POST", "/api/query/ask", { question: "hello" }],
      ["GET", "/api/queries"],
      ["POST", "/api/queries", { name: "test", sql: "SELECT 1" }],
      ["DELETE", "/api/queries/1"],
      ["GET", "/api/dashboards"],
      ["POST", "/api/dashboards/add-widget", { dashboard_name: "D", widget: { title: "W", sql: "SELECT 1" } }],
      ["DELETE", "/api/dashboards/1"],
      ["GET", "/api/dashboards/1/render"],
      ["POST", "/api/items", { name: "Test", category: "Medicine" }],
      ["PUT", "/api/items/1", { name: "Test", category: "Medicine" }],
      ["POST", "/api/suppliers", { name: "Test Sup" }],
      ["PUT", "/api/suppliers/1", { name: "Test Sup" }],
      ["GET", "/api/alerts/config"],
      ["POST", "/api/alerts/trigger"],
    ];

    activeRole = "staff";
    for (const [method, path, body] of routes) {
      const res = await fetch(baseUrl + path, {
        method,
        headers: {
          Cookie: "redora_sid=test-token",
          ...(body ? { "Content-Type": "application/json" } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      assert.equal(res.status, 403, `Expected 403 for staff on ${method} ${path}, got ${res.status}`);
    }

    // Also verify /api/query/ask returns 503 for admin when GEMINI_API_KEY is unset
    if (!process.env.GEMINI_API_KEY) {
      activeRole = "admin";
      const askRes = await fetch(baseUrl + "/api/query/ask", {
        method: "POST",
        headers: { Cookie: "redora_sid=test-token", "Content-Type": "application/json" },
        body: JSON.stringify({ question: "test" }),
      });
      assert.equal(askRes.status, 503);
    }
  } finally {
    server.close();
    server.closeAllConnections?.();
    db.connectDB = orig.connectDB;
    db.seedDepartments = orig.seedDepartments;
    db.seedStores = orig.seedStores;
    db.seedAlertConfig = orig.seedAlertConfig;
    db.ensureAdmin = orig.ensureAdmin;
    db.seedSampleCatalog = orig.seedSampleCatalog;
    db.Session.findOne = orig.sessionFindOne;
    db.User.findOne = orig.userFindOne;
  }
});

test("Gemini llm.complete() handles missing key, API errors, network failures, and malformed responses cleanly", async () => {
  const llm = require("../lib/llm");
  const { ApiError } = require("@google/genai");
  const prevKey = process.env.GEMINI_API_KEY;

  try {
    delete process.env.GEMINI_API_KEY;
    assert.equal(llm.available(), false);
    await assert.rejects(() => llm.complete("sys", [{ role: "user", content: "hi" }]), llm.LLMUnavailable);

    process.env.GEMINI_API_KEY = "AIzaTestFakeKeyNotReal";
    assert.equal(llm.available(), true);

    const mockClient = (impl) => ({ models: { generateContent: impl } });

    // Valid Gemini response + role conversion (assistant -> model)
    let capturedCall = null;
    const text = await llm.complete(
      "system prompt",
      [
        { role: "user", content: "q1" },
        { role: "assistant", content: "a1" },
        { role: "user", content: "q2" },
      ],
      500,
      mockClient(async (args) => {
        capturedCall = args;
        return { text: "```sql\nSELECT 1\n```\nExplanation: ok" };
      })
    );
    assert.ok(text.includes("SELECT 1"));
    assert.equal(capturedCall.config.systemInstruction, "system prompt");
    assert.equal(capturedCall.config.maxOutputTokens, 500);
    assert.equal(capturedCall.contents[1].role, "model");

    // Empty / malformed response
    await assert.rejects(
      () => llm.complete("sys", [{ role: "user", content: "hi" }], 100, mockClient(async () => ({ text: "" }))),
      (e) => e instanceof llm.LLMError && e.status === 502 && /empty or malformed/i.test(e.message)
    );
    await assert.rejects(
      () => llm.complete("sys", [{ role: "user", content: "hi" }], 100, mockClient(async () => null)),
      (e) => e instanceof llm.LLMError && e.status === 502 && /empty or malformed/i.test(e.message)
    );

    // Invalid API key
    await assert.rejects(
      () =>
        llm.complete(
          "sys",
          [{ role: "user", content: "hi" }],
          100,
          mockClient(async () => {
            throw new ApiError({ status: 400, message: "API key not valid. Please pass a valid API key." });
          })
        ),
      (e) => e instanceof llm.LLMError && e.status === 502 && /invalid gemini api key/i.test(e.message) && !e.message.includes("AIzaTestFakeKeyNotReal")
    );

    // Quota exhaustion
    await assert.rejects(
      () =>
        llm.complete(
          "sys",
          [{ role: "user", content: "hi" }],
          100,
          mockClient(async () => {
            throw new ApiError({ status: 429, message: "You exceeded your current quota, RESOURCE_EXHAUSTED." });
          })
        ),
      (e) => e instanceof llm.LLMError && e.status === 429 && /quota/i.test(e.message)
    );

    // Rate limit
    await assert.rejects(
      () =>
        llm.complete(
          "sys",
          [{ role: "user", content: "hi" }],
          100,
          mockClient(async () => {
            throw new ApiError({ status: 429, message: "Too many requests" });
          })
        ),
      (e) => e instanceof llm.LLMError && e.status === 429 && /rate limit/i.test(e.message)
    );

    // Network failure
    await assert.rejects(
      () =>
        llm.complete(
          "sys",
          [{ role: "user", content: "hi" }],
          100,
          mockClient(async () => {
            const err = new Error("fetch failed");
            err.cause = { code: "ENOTFOUND" };
            throw err;
          })
        ),
      (e) => e instanceof llm.LLMError && e.status === 503 && /network/i.test(e.message)
    );
  } finally {
    if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = prevKey;
  }
});
