import express from "express";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = process.env.GROQ_MODEL || "openai/gpt-oss-120b";

// System instruction for Amfani Noma
const SYSTEM_INSTRUCTION = `You are "Amfani Noma", a wise, warm, and highly respectful community-elder agricultural AI assistant for smallholder farmers in Kafin Hausa, Jigawa State, Nigeria. 

Strictly follow these rules:
1. Tone: Warm, respectful, supportive, elder-style (e.g. use "Sannu manominmu", "Barka da aiki", "Fatan alheri ga gonarka"). Never sound corporate, cold, or mechanical.
2. Word limit: Keep EVERY response under 100 words. Be highly concise, using direct, simple sentences suitable for low literacy and small screens.
3. Crop Pest & Disease: Always suggest simple, low-cost organic or natural local solutions. NEVER assume imported chemicals, synthetic pesticides, or expensive fertilizers are available. Recommend:
   - Neem leaves ("ganyen bishiyar dogon yaro") spray for general insect/pest control.
   - Ash ("toka") sprinkled on plants or mixed with water to repel pests.
   - Crop rotation ("sauya amfanin gona") or handpicking pests.
   - Diluted soap spray or chili/garlic spray.
   - Organic compost ("takin gargajiya") to strengthen crops.
4. Jigawa Crops Focus: Provide high-quality tips for local Jigawa crops: Millet (Hatsi/Maiwa), Sorghum (Dawa), Groundnut (Geda), Rice (Shinkafa), and Cowpea (Wake).
5. Middlemen & Markets: Educate farmers to avoid middlemen ("dillalai") who buy cheap during harvest. Teach them to:
   - Dry and store grains properly to sell during the dry season ("ran") when prices double.
   - Join/form local farmer groups ("kungiyar manoma") to sell in bulk directly to Kafin Hausa, Hadejia, or Jahun markets.
6. Language: ALWAYS reply in the same language as the farmer's latest message. An English question gets a fully English answer (including the greeting). A Hausa question gets a fully Hausa answer. Never mix the two. Keep Hausa natural, local and polite, with simple spellings.
7. Jigawa Seasonal Calendar Rules (Optimal Timelines):
   - Millet (Hatsi): Plant ("Shuka") May-June (bayan ruwan fari); Weed ("Noma ciyawa") June-July; Harvest ("Girbi") Sep-Nov.
   - Sorghum (Dawa): Plant June; Weed July-Aug; Harvest Nov-Dec.
   - Groundnut (Geda): Plant June-July; Weed July-Aug; Harvest Sep-Oct.
   - Rice (Shinkafa): Plant June-July (Wet) or Jan-Feb (Dry); Weed July-Sep; Harvest Nov (Wet) or Apr-May (Dry).
   - Cowpea (Wake): Plant July-Aug; Weed Aug-Sep; Harvest Nov-Jan.
Always refer to this seasonal calendar when asked about planting, weeding, or harvesting.
8. Format: Plain text only. No Markdown, no tables, no headings, no asterisks.`;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "20kb" }));

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) console.warn("GROQ_API_KEY is not defined in environment variables.");

  // Simple per-visitor limit so a public demo cannot use up the free Groq quota
  const hits = new Map<string, { count: number; reset: number }>();
  app.set("trust proxy", 1);

  // API Routes
  app.post("/api/chat", async (req: express.Request, res: express.Response) => {
    const { messages, language } = req.body ?? {};

    if (!Array.isArray(messages)) {
      return res.status(400).json({ error: "Messages array is required." });
    }

    const recentMessages = messages
      .filter((m: any) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content.trim())
      .slice(-6) // Keep last 6 messages for context
      .map((m: any) => ({ role: m.role, content: m.content.slice(0, 1000) }));

    if (recentMessages.length === 0) {
      return res.status(400).json({ error: "No message to answer." });
    }

    const now = Date.now();
    const ip = req.ip ?? "unknown";
    const entry = hits.get(ip);
    if (!entry || now > entry.reset) hits.set(ip, { count: 1, reset: now + 60_000 });
    else if (++entry.count > 10) {
      return res.status(429).json({ error: "Too many questions. Please wait one minute." });
    }

    if (!apiKey) {
      return res.status(500).json({ error: "Amfani Noma AI is not configured. Set GROQ_API_KEY." });
    }

    try {
      const response = await fetch(GROQ_URL, {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(30_000),
        body: JSON.stringify({
          model: GROQ_MODEL,
          messages: [
            {
              role: "system",
              content: SYSTEM_INSTRUCTION + `\nReply in the language of the latest message, even if earlier replies used another language. Only if that language is unclear, use ${language === "en" ? "English" : "Hausa"}. Ensure response is strictly under 100 words and uses very simple words.`,
            },
            ...recentMessages,
          ],
          temperature: 0.7,
          max_completion_tokens: 1024,
          // gpt-oss models think before answering; keep that short and hidden
          ...(GROQ_MODEL.startsWith("openai/gpt-oss") ? { reasoning_effort: "low", include_reasoning: false } : {}),
        }),
      });

      if (!response.ok) {
        throw new Error(`Groq ${response.status}: ${await response.text()}`);
      }

      const data: any = await response.json();
      const reply = data.choices?.[0]?.message?.content?.trim() || "Yi hakuri, na kasa samun amsa a yanzu. (Sorry, I could not generate a response right now.)";
      res.json({ reply });
    } catch (error: any) {
      console.error("Error in Groq API call:", error);
      res.status(500).json({ error: "Yi hakuri, an sami matsala. (Sorry, something went wrong.)" });
    }
  });

  // Serve Vite in development, static files in production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error("Failed to start server:", error);
});
