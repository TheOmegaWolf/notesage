// pages/api/analyze-text.js
export default async function handler(req, res) {
    if (req.method !== 'POST') {
      return res.status(405).json({ success: false, message: 'Method not allowed' });
    }
  
    try {
      const { text } = req.body;
  
      if (!text || text.trim() === '') {
        return res.status(400).json({ success: false, message: 'Text is required' });
      }
  
      const apiKey = process.env.GEMINI_API_KEY;
      
      const prompt = `You are a helpful teacher assistant. Analyze these class notes and provide a comprehensive explanation that covers:
  
  1. Main concepts in simple language
  2. Complex topics broken down
  3. Relevant examples
  4. Key points to remember
  5. Important context
  6. Clear organization
  
  Class notes:
  ${text}
  
  Provide a detailed, student-friendly explanation.`;
  
      const apiVersions = ['v1beta', 'v1', 'v1alpha'];
      const models = [
        'gemini-1.0-pro-latest',
        'gemini-1.5-flash',
        'gemini-1.5-flash-latest',
        'gemini-1.5-flash-001',
        'gemini-1.5-pro',
        'gemini-1.5-pro-latest',
        'gemini-1.5-pro-001',
        'gemini-pro',
        'gemini-pro-latest',
        'gemini-1.0-pro',
        'gemini-1.0-pro-001'
      ];
  
      console.log('Analyzing class notes...');
      let attempts = 0;
      let lastError = '';
  
      for (const apiVersion of apiVersions) {
        for (const modelName of models) {
          try {
            attempts++;
            const apiUrl = `https://generativelanguage.googleapis.com/${apiVersion}/models/${modelName}:generateContent?key=${apiKey}`;
            
            const response = await fetch(apiUrl, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                contents: [{
                  parts: [{
                    text: prompt
                  }]
                }]
              })
            });
  
            const data = await response.json();
  
            if (response.ok && data.candidates && data.candidates[0]) {
              const analysis = data.candidates[0].content.parts[0].text;
              console.log(`SUCCESS with: ${apiVersion}/${modelName}`);
              
              return res.status(200).json({ 
                success: true, 
                analysis: analysis,
                modelUsed: `${apiVersion}/${modelName}`,
                attemptsNeeded: attempts
              });
            } else if (data.error) {
              lastError = data.error.message;
            }
          } catch (error) {
            lastError = error.message;
            continue;
          }
        }
      }
  
      console.log(`All ${attempts} attempts failed`);
      
      return res.status(500).json({ 
        success: false, 
        message: `Failed to analyze notes. Please check your API key.`
      });
  
    } catch (error) {
      console.error('Handler error:', error);
      return res.status(500).json({ 
        success: false, 
        message: 'Server error: ' + error.message
      });
    }
  }