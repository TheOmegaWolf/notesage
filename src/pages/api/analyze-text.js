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
  
      const apiKey = process.env.GEMINI_API_KEY || 'AIzaSyDysr2o1TPXFJLh5Qq-Us_UGeueUn3GDkU';
      
      // Default prompt for class notes explanation
      const prompt = `You are a helpful teacher assistant. I will provide you with class notes, and I need you to:
  
  1. **Explain the main concepts** in simple, easy-to-understand language
  2. **Break down complex topics** into digestible parts
  3. **Provide examples** where relevant to help understanding
  4. **Highlight key points** that are important to remember
  5. **Add context** that makes the notes more meaningful
  6. **Organize the explanation** in a clear, structured way
  
  Please analyze these class notes and provide a comprehensive explanation:
  
  ${text}
  
  ---
  
  Please provide a detailed, student-friendly explanation that will help someone understand and remember this material.`;
  
      // Try ALL possible combinations
      const apiVersions = ['v1beta', 'v1', 'v1alpha'];
      const models = [
        'gemini-1.5-flash',
        'gemini-1.5-flash-latest',
        'gemini-1.5-flash-001',
        'gemini-1.5-pro',
        'gemini-1.5-pro-latest',
        'gemini-1.5-pro-001',
        'gemini-pro',
        'gemini-pro-latest',
        'gemini-1.0-pro',
        'gemini-1.0-pro-latest',
        'gemini-1.0-pro-001',
        'text-bison-001',
        'chat-bison-001'
      ];
  
      console.log('📚 Analyzing class notes...');
      let attempts = 0;
      let lastError = '';
  
      for (const apiVersion of apiVersions) {
        for (const modelName of models) {
          try {
            attempts++;
            const apiUrl = `https://generativelanguage.googleapis.com/${apiVersion}/models/${modelName}:generateContent?key=${apiKey}`;
            
            console.log(`Attempt ${attempts}: ${apiVersion}/${modelName}`);
            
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
              console.log(`✓✓✓ SUCCESS with: ${apiVersion}/${modelName} ✓✓✓`);
              
              return res.status(200).json({ 
                success: true, 
                analysis: analysis,
                modelUsed: `${apiVersion}/${modelName}`,
                attemptsNeeded: attempts
              });
            } else if (data.error) {
              lastError = data.error.message;
              console.log(`✗ Failed: ${data.error.message}`);
            }
          } catch (error) {
            lastError = error.message;
            console.log(`✗ Error: ${error.message}`);
            continue;
          }
        }
      }
  
      // If nothing worked after all attempts
      console.log(`All ${attempts} attempts failed. Last error: ${lastError}`);
      
      return res.status(500).json({ 
        success: false, 
        message: `Tried ${attempts} model combinations but none worked.\n\nYour API key does not have access to Gemini models.\n\nPlease:\n1. Go to https://aistudio.google.com/app/apikey\n2. DELETE your current API key\n3. Create a NEW API key in a new project\n4. Update your .env.local file\n5. Restart the server with: npm run dev\n\nLast error: ${lastError}`
      });
  
    } catch (error) {
      console.error('Handler error:', error);
      return res.status(500).json({ 
        success: false, 
        message: 'Server error: ' + error.message
      });
    }
  }


// // pages/api/analyze-text.js
// export default async function handler(req, res) {
//     if (req.method !== 'POST') {
//       return res.status(405).json({ success: false, message: 'Method not allowed' });
//     }
  
//     try {
//       const { text } = req.body;
  
//       if (!text || text.trim() === '') {
//         return res.status(400).json({ success: false, message: 'Text is required' });
//       }
  
//       const apiKey = process.env.GEMINI_API_KEY || 'AIzaSyDysr2o1TPXFJLh5Qq-Us_UGeueUn3GDkU';
      
//       const prompt = `Analyze this text and provide insights:\n\n${text}`;
  
//       // Try ALL possible combinations
//       const apiVersions = ['v1beta', 'v1', 'v1alpha'];
//       const models = [
//         'gemini-1.5-flash',
//         'gemini-1.5-flash-latest',
//         'gemini-1.5-flash-001',
//         'gemini-1.5-pro',
//         'gemini-1.5-pro-latest',
//         'gemini-1.5-pro-001',
//         'gemini-pro',
//         'gemini-pro-latest',
//         'gemini-1.0-pro',
//         'gemini-1.0-pro-latest',
//         'gemini-1.0-pro-001',
//         'text-bison-001',
//         'chat-bison-001'
//       ];
  
//       console.log('Starting to try all model combinations...');
//       let attempts = 0;
//       let lastError = '';
  
//       for (const apiVersion of apiVersions) {
//         for (const modelName of models) {
//           try {
//             attempts++;
//             const apiUrl = `https://generativelanguage.googleapis.com/${apiVersion}/models/${modelName}:generateContent?key=${apiKey}`;
            
//             console.log(`Attempt ${attempts}: ${apiVersion}/${modelName}`);
            
//             const response = await fetch(apiUrl, {
//               method: 'POST',
//               headers: {
//                 'Content-Type': 'application/json',
//               },
//               body: JSON.stringify({
//                 contents: [{
//                   parts: [{
//                     text: prompt
//                   }]
//                 }]
//               })
//             });
  
//             const data = await response.json();
  
//             if (response.ok && data.candidates && data.candidates[0]) {
//               const analysis = data.candidates[0].content.parts[0].text;
//               console.log(`✓✓✓ SUCCESS with: ${apiVersion}/${modelName} ✓✓✓`);
              
//               return res.status(200).json({ 
//                 success: true, 
//                 analysis: analysis,
//                 modelUsed: `${apiVersion}/${modelName}`,
//                 attemptsNeeded: attempts
//               });
//             } else if (data.error) {
//               lastError = data.error.message;
//               console.log(`✗ Failed: ${data.error.message}`);
//             }
//           } catch (error) {
//             lastError = error.message;
//             console.log(`✗ Error: ${error.message}`);
//             continue;
//           }
//         }
//       }
  
//       // If nothing worked after all attempts
//       console.log(`All ${attempts} attempts failed. Last error: ${lastError}`);
      
//       return res.status(500).json({ 
//         success: false, 
//         message: `Tried ${attempts} model combinations but none worked.\n\nYour API key does not have access to Gemini models.\n\nPlease:\n1. Go to https://aistudio.google.com/app/apikey\n2. DELETE your current API key\n3. Create a NEW API key in a new project\n4. Update your .env.local file\n5. Restart the server with: npm run dev\n\nLast error: ${lastError}`
//       });
  
//     } catch (error) {
//       console.error('Handler error:', error);
//       return res.status(500).json({ 
//         success: false, 
//         message: 'Server error: ' + error.message
//       });
//     }
//   }