// pages/api/speak.js
export default async function handler(req, res) {
  try {
    const { text } = req.body;

    // Replace with your ElevenLabs voice ID
    const voiceId = "EXAVITQu4vr4xnSDxMaL"; // Example voice: Bella
    const apiKey = process.env.ELEVENLABS_KEY;

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.6,
          similarity_boost: 0.9,
        },
      }),
    });

    const audioBuffer = await response.arrayBuffer();

    res.setHeader("Content-Type", "audio/mpeg");
    res.send(Buffer.from(audioBuffer));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to generate speech" });
  }
}
