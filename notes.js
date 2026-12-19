// Vercel serverless function: /api/notes
// Storage: Upstash Redis (Vercel Marketplace). Env vars: KV_REST_API_URL, KV_REST_API_TOKEN
// Optional: ADMIN_KEY (karta egasi uchun maxfiy kalit)
const crypto = require("crypto");

const COLORS = ["#ffe082", "#ffab91", "#a5d6a7", "#90caf9", "#ce93d8", "#f8bbd0"];
const FONTS = ["caveat", "patrick", "kalam"];
const MAX_NOTES = 200;

async function redis(cmd) {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new Error("Redis sozlanmagan");
  const r = await fetch(url, {
    method: "POST",
    headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
    body: JSON.stringify(cmd),
  });
  const j = await r.json();
  if (j.error) throw new Error(j.error);
  return j.result;
}

const idOf = (token) => crypto.createHash("sha256").update(String(token)).digest("hex").slice(0, 16);
const clean = (v, n) => String(v == null ? "" : v).trim().slice(0, n);

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  try {
    const token = clean(req.headers["x-token"], 120);
    const me = token.length >= 8 ? idOf(token) : null;
    const key = process.env.ADMIN_KEY;
    const admin = !!key && clean(req.headers["x-admin"], 200) === key;

    if (req.method === "GET") {
      const [flat, name] = await Promise.all([redis(["HGETALL", "notes"]), redis(["GET", "card:name"])]);
      const notes = {};
      for (let i = 0; i < (flat || []).length; i += 2) {
        try { notes[flat[i]] = JSON.parse(flat[i + 1]); } catch (e) {}
      }
      return res.status(200).json({ notes, name: name || "", me, admin });
    }

    if (req.method === "POST") {
      const b = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
      if (b.action === "setName") {
        if (!admin) return res.status(403).json({ error: "forbidden" });
        await redis(["SET", "card:name", clean(b.name, 40)]);
        return res.status(200).json({ ok: true });
      }
      if (!me) return res.status(400).json({ error: "token" });
      const name = clean(b.name, 40), msg = clean(b.msg, 1200);
      if (!name || !msg) return res.status(400).json({ error: "empty" });
      const exists = await redis(["HEXISTS", "notes", me]);
      if (!exists && (await redis(["HLEN", "notes"])) >= MAX_NOTES) return res.status(429).json({ error: "full" });
      let t = Date.now();
      if (exists) {
        try { t = JSON.parse(await redis(["HGET", "notes", me])).t || t; } catch (e) {}
      }
      const note = {
        name, msg, t,
        color: COLORS.includes(b.color) ? b.color : COLORS[0],
        font: FONTS.includes(b.font) ? b.font : FONTS[0],
      };
      await redis(["HSET", "notes", me, JSON.stringify(note)]);
      return res.status(200).json({ ok: true });
    }

    if (req.method === "DELETE") {
      const id = clean(req.query && req.query.id, 32);
      if (!id || (id !== me && !admin)) return res.status(403).json({ error: "forbidden" });
      await redis(["HDEL", "notes", id]);
      return res.status(200).json({ ok: true });
    }

    res.setHeader("Allow", "GET, POST, DELETE");
    return res.status(405).json({ error: "method" });
  } catch (e) {
    return res.status(500).json({ error: "server" });
  }
};
