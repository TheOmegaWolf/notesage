// pages/api/explain.js
import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

export default async function handler(req, res) {
  try {
    const { question, context, userId, sessionId } = req.body;

    const prompt = `You are a friendly AI tutor helping a student understand their class notes.

Context and conversation history:
${context}

Student's current question:
"${question}"

Respond in a clear, conversational way. Keep your answer focused and helpful (3-5 sentences). If the question relates to the notes context, reference specific concepts from the notes.`;

    const apiKey = process.env.GEMINI_API_KEY;

    const models = [
      'gemini-2.0-flash-exp',
      'gemini-1.5-flash',
      'gemini-1.5-pro',
      'gemini-pro'
    ];

    let aiResponse = null;

    for (const model of models) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
            }),
          }
        );

        const data = await response.json();
        aiResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || "No response generated.";
        break; // stop once successful
      } catch (error) {
        console.warn(`Model ${model} failed, trying next...`);
      }
    }

    if (!aiResponse) {
      return res.status(500).json({ error: "All Gemini models failed." });
    }

    // 🧩 Save chat in Prisma database
    if (userId) {
      await prisma.chat.create({
        data: {
          userId,
          message: question,
          response: aiResponse,
          sessionId: sessionId || null,
        },
      });
    }

    res.status(200).json({ response: aiResponse });
  } catch (error) {
    console.error("Explain API Error:", error);
    res.status(500).json({ error: "Something went wrong." });
  }
}
