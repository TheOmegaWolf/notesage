// pages/api/explain.js
export default async function handler(req, res) {
    try {
      const { question, context } = req.body;
  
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
  
          if (response.ok && data.candidates?.[0]?.content?.parts?.[0]?.text) {
            const output = data.candidates[0].content.parts[0].text;
            return res.status(200).json({ output });
          }
        } catch (err) {
          console.log(`Model ${model} failed, trying next...`);
          continue;
        }
      }
  
      return res.status(500).json({ 
        error: 'All models failed. Please check your API key.' 
      });
  
    } catch (err) {
      console.error('Explain API error:', err);
      res.status(500).json({ error: 'Failed to generate response' });
    }
  }