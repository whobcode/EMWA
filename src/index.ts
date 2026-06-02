import { Hono } from "hono";

type Bindings = { AI: Ai; ASSETS: Fetcher; DB: D1Database };

const app = new Hono<{ Bindings: Bindings }>();

const CATEGORIES = ["Food & Dining","Groceries","Transport","Housing","Utilities","Health","Entertainment","Shopping","Travel","Education","Income","Other"];

// AI categorization: map a free-text description to one of the known categories.
async function categorize(ai: Ai, description: string): Promise<string> {
  try {
    const out = (await ai.run("@cf/meta/llama-3.1-8b-instruct", {
      messages: [
        { role: "system", content: `Classify the expense into exactly one of: ${CATEGORIES.join(", ")}. Reply with only the category name.` },
        { role: "user", content: description },
      ],
    })) as { response?: string };
    const guess = (out.response ?? "").trim();
    return CATEGORIES.find((c) => guess.toLowerCase().includes(c.toLowerCase())) ?? "Other";
  } catch {
    return "Other";
  }
}

app.get("/api/expenses", async (c) => {
  const { results } = await c.env.DB.prepare("SELECT * FROM expenses ORDER BY spent_on DESC, id DESC LIMIT 500").all();
  return c.json({ data: results });
});

app.get("/api/summary", async (c) => {
  const { results } = await c.env.DB.prepare(
    "SELECT category, ROUND(SUM(amount),2) AS total, COUNT(*) AS n FROM expenses GROUP BY category ORDER BY total DESC"
  ).all();
  const totalRow = await c.env.DB.prepare("SELECT ROUND(SUM(amount),2) AS total FROM expenses").first<{ total: number }>();
  return c.json({ byCategory: results, total: totalRow?.total ?? 0 });
});

app.post("/api/expenses", async (c) => {
  const body = await c.req.json().catch(() => null) as any;
  if (!body || typeof body.description !== "string" || typeof body.amount !== "number") {
    return c.json({ error: "description (string) and amount (number) required" }, 400);
  }
  let category = typeof body.category === "string" && body.category ? body.category : null;
  if (!category) category = await categorize(c.env.AI, body.description);
  const spent_on = typeof body.spent_on === "string" && body.spent_on ? body.spent_on : undefined;
  const res = await c.env.DB.prepare(
    "INSERT INTO expenses (description, amount, category" + (spent_on ? ", spent_on" : "") + ") VALUES (?, ?, ?" + (spent_on ? ", ?" : "") + ")"
  ).bind(...(spent_on ? [body.description, body.amount, category, spent_on] : [body.description, body.amount, category])).run();
  return c.json({ id: res.meta.last_row_id, description: body.description, amount: body.amount, category }, 201);
});

app.delete("/api/expenses/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isFinite(id)) return c.json({ error: "bad id" }, 400);
  await c.env.DB.prepare("DELETE FROM expenses WHERE id = ?").bind(id).run();
  return c.json({ ok: true });
});

// Re-categorize a description without saving (used by the "suggest" button).
app.post("/api/categorize", async (c) => {
  const { description } = await c.req.json().catch(() => ({ description: "" })) as any;
  if (!description) return c.json({ error: "description required" }, 400);
  return c.json({ category: await categorize(c.env.AI, description) });
});

export default app;
