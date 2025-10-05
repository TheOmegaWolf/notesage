// pages/api/speak.js
export default async function handler(req, res) {
    try {
      const { text, voiceId } = req.body;
  
      if (!text || text.trim() === '') {
        return res.status(400).json({ error: 'Text is required' });
      }
  
      // Use provided voiceId or default to Bella
      const selectedVoiceId = voiceId || "EXAVITQu4vr4xnSDxMaL";
      const apiKey = process.env.ELEVENLABS_KEY;
  
      if (!apiKey) {
        return res.status(500).json({ error: 'ElevenLabs API key not configured' });
      }
  
      const response = await fetch(
        `https://api.elevenlabs.io/v1/text-to-speech/${selectedVoiceId}`,
        {
          method: 'POST',
          headers: {
            'xi-api-key': apiKey,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text,
            model_id: 'eleven_multilingual_v2',
            voice_settings: {
              stability: 0.6,
              similarity_boost: 0.9,
            },
          }),
        }
      );
  
      if (!response.ok) {
        const error = await response.text();
        console.error('ElevenLabs error:', error);
        return res.status(response.status).json({ error: 'Failed to generate speech' });
      }
  
      const audioBuffer = await response.arrayBuffer();
  
      res.setHeader('Content-Type', 'audio/mpeg');
      res.send(Buffer.from(audioBuffer));
    } catch (error) {
      console.error('Speech generation error:', error);
      res.status(500).json({ error: 'Failed to generate speech' });
    }
  }