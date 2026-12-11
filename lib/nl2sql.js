const llm = require("./llm");
const queryEngine = require("./queryEngine");

const SYSTEM = `You are a careful data analyst who writes AlaSQL (SQLite-like) queries over a hospital
inventory database.
Rules:
- Output exactly one \`\`\`sql fenced block containing ONE read-only SELECT (CTEs allowed), then one
  line starting "Explanation:".
- Use only the tables and columns in the schema below. Quote identifiers that need it with double quotes.
- Add LIMIT 1000 unless aggregating.
- If the question cannot be answered from the schema, return SELECT 'cannot answer from available data' AS message.`;

function extractSql(text) {
  const m = String(text || "").match(/```(?:sql)?\s*([\s\S]*?)```/i);
  return (m ? m[1] : String(text || "")).trim();
}

async function ask(question, maxAttempts = 3, llmClient = llm, engine = queryEngine) {
  if (typeof llmClient.available === "function" && !llmClient.available()) {
    throw new llm.LLMUnavailable("Set ANTHROPIC_API_KEY to enable AI features.");
  }
  const q = String(question || "").trim();
  if (!q) {
    return { sql: "", explanation: "", attempts: [], error: "Question is required.", columns: [], rows: [], row_count: 0, truncated: false };
  }
  const schema = await engine.schema();
  const schemaText = schema
    .map(
      (t) =>
        `TABLE ${t.table} (${t.row_count} rows)\n` +
        t.columns.map((c) => `  ${c.name} ${c.dtype}`).join("\n")
    )
    .join("\n\n");
  const msgs = [{ role: "user", content: `Schema:\n${schemaText}\n\nQuestion: ${q}` }];
  const attempts = [];
  let lastErr = null;
  for (let i = 0; i < maxAttempts; i++) {
    const text = await llmClient.complete(SYSTEM, msgs);
    const sql = extractSql(text);
    const explMatch = String(text || "").match(/Explanation:\s*(.*)/i);
    const explanation = explMatch ? explMatch[1].trim() : "";
    const isLast = i === maxAttempts - 1;
    try {
      const res = await engine.run(sql);
      if (res.row_count === 0 && !isLast) {
        attempts.push({ sql, error: "Query returned zero rows" });
        msgs.push(
          { role: "assistant", content: text },
          { role: "user", content: "The query ran but returned zero rows. Re-check filters and literal values against the schema and try again." }
        );
        continue;
      }
      attempts.push({ sql, error: null });
      return { sql, explanation, attempts, error: null, ...res };
    } catch (e) {
      lastErr = e.message;
      attempts.push({ sql, error: lastErr });
      msgs.push(
        { role: "assistant", content: text },
        { role: "user", content: `That query failed with: ${lastErr}\nFix it and return a corrected query.` }
      );
    }
  }
  const last = attempts[attempts.length - 1] || { sql: "" };
  return { sql: last.sql, explanation: "", attempts, error: lastErr, columns: [], rows: [], row_count: 0, truncated: false };
}

module.exports = { ask, extractSql };
