// pages/api/explain.js
export default async function handler(req, res) {
  try {
    const { question, context } = req.body;

    const prompt = `
You are a friendly AI tutor having a conversation with a student.
Context so far:
${context}

Student asks:
"${question}"

Respond clearly, conversationally, and in 3–5 sentences.
    `;

    // Use the official REST endpoint for Gemini 2.5 Flash
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
        }),
      }
    );

    const data = await response.json();
    console.log("Gemini raw:", data);

    if (data.error) {
      console.error("Gemini error:", data.error);
      return res.status(500).json({ error: data.error.message });
    }

    const output =
      data.candidates?.[0]?.content?.parts?.[0]?.text ||
      "I'm not sure how to answer that right now.";

    res.status(200).json({ output });
  } catch (err) {
    console.error("Gemini API failed:", err);
    res.status(500).json({ error: "Gemini API failed" });
  }
}
