const alasql = require("alasql");
const { Item, Batch, Movement, Supplier, Department, Store, PurchaseOrder, Indent } = require("../db");

// Collections the ad-hoc query layer is allowed to see. User, Session,
// PasswordReset and WriteOffRequest are deliberately left out: the first
// three hold credential material, the last is covered by its own
// admin-approval screen and carries free-text reasons best kept off a
// general query surface.
const TABLE_LOADERS = {
  items: () => Item.find({}).lean(),
  batches: () => Batch.find({}).lean(),
  movements: () => Movement.find({}).lean(),
  suppliers: () => Supplier.find({}).lean(),
  departments: () => Department.find({}).lean(),
  stores: () => Store.find({}).lean(),
  purchase_orders: () => PurchaseOrder.find({}).lean(),
  indents: () => Indent.find({}).lean(),
};

const TABLE_MODELS = {
  items: Item,
  batches: Batch,
  movements: Movement,
  suppliers: Supplier,
  departments: Department,
  stores: Store,
  purchase_orders: PurchaseOrder,
  indents: Indent,
};

class SQLError extends Error {}

function stripMongoFields(rows) {
  return rows.map(({ _id, __v, ...rest }) => rest);
}

function stripStringLiterals(sql) {
  // Replace single-quoted and double-quoted string literals so string contents
  // like '--' or 'delete' inside values aren't misread as tokens, while keeping structure intact.
  return sql.replace(/'(?:''|[^'])*'/g, "''");
}

function validate(sql) {
  sql = (sql || "").trim().replace(/;+\s*$/, "");
  if (!sql) throw new SQLError("Empty query.");

  const stripped = stripStringLiterals(sql);
  if (stripped.includes(";")) throw new SQLError("Only a single statement is allowed.");
  if (/--|\/\*/.test(stripped)) throw new SQLError("SQL comments are not allowed.");
  if (!/^\s*(with\b[\s\S]*?\bselect\b|select\b)/i.test(stripped)) {
    throw new SQLError("Only read-only SELECT queries are allowed.");
  }
  if (
    /\b(insert|update|delete|drop|alter|create|attach|detach|replace|truncate|merge|grant|revoke|exec|execute|pragma|vacuum|into\s+outfile)\b/i.test(
      stripped
    )
  ) {
    throw new SQLError("Only read-only SELECT queries are allowed.");
  }
  return sql;
}

const MAX_ROWS = 1000;
const TIMEOUT_MS = 8000;

async function loadTables(conn, sqlHint, loaders = TABLE_LOADERS) {
  for (const [table, loader] of Object.entries(loaders)) {
    if (sqlHint && !new RegExp(`\\b${table}\\b`, "i").test(sqlHint)) continue;
    const rows = stripMongoFields(await loader());
    conn.exec(`DROP TABLE IF EXISTS ${table}`);
    conn.exec(`CREATE TABLE ${table}`);
    conn.tables[table].data = rows;
  }
}

async function run(sql, { maxRows = MAX_ROWS, timeoutMs = TIMEOUT_MS, loaders = TABLE_LOADERS } = {}) {
  sql = validate(sql);
  const conn = new alasql.Database();

  const exec = (async () => {
    const started = Date.now();
    await loadTables(conn, sql, loaders);
    if (Date.now() - started > timeoutMs) {
      throw new SQLError(`Query exceeded the ${timeoutMs / 1000}s time limit.`);
    }
    try {
      // AlaSQL cannot nest a WITH CTE inside SELECT * FROM (...), so run CTEs directly and slice.
      const isCte = /^\s*with\b/i.test(sql);
      const rawRows = isCte
        ? conn.exec(sql)
        : conn.exec(`SELECT * FROM (${sql}) AS _q LIMIT ${maxRows + 1}`);
      if (Date.now() - started > timeoutMs) {
        throw new SQLError(`Query exceeded the ${timeoutMs / 1000}s time limit.`);
      }
      return Array.isArray(rawRows) ? rawRows : [];
    } catch (e) {
      if (e instanceof SQLError) throw e;
      throw new SQLError(e.message);
    }
  })();

  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(
      () => reject(new SQLError(`Query exceeded the ${timeoutMs / 1000}s time limit.`)),
      timeoutMs
    );
    if (timer.unref) timer.unref();
  });

  let rows;
  try {
    rows = await Promise.race([exec, timeout]);
  } finally {
    clearTimeout(timer);
  }

  const truncated = rows.length > maxRows;
  const trimmed = truncated ? rows.slice(0, maxRows) : rows;
  const columns = trimmed.length ? Object.keys(trimmed[0]) : [];
  return {
    columns,
    rows: trimmed.map((r) => columns.map((c) => r[c])),
    row_count: trimmed.length,
    truncated,
  };
}

async function schema(loaders = TABLE_LOADERS) {
  const out = [];
  for (const [table, loader] of Object.entries(loaders)) {
    const rows = stripMongoFields(await loader());
    let cols;
    if (rows.length) {
      cols = Object.keys(rows[0]).map((c) => ({ name: c, dtype: typeof rows[0][c] }));
    } else if (TABLE_MODELS[table]) {
      cols = Object.entries(TABLE_MODELS[table].schema.paths)
        .filter(([k]) => k !== "_id" && k !== "__v")
        .map(([name, p]) => ({ name, dtype: (p.instance || "string").toLowerCase() }));
    } else {
      cols = [];
    }
    out.push({ table, row_count: rows.length, columns: cols });
  }
  return out;
}

module.exports = { run, schema, validate, SQLError, TABLE_LOADERS, MAX_ROWS, TIMEOUT_MS };
