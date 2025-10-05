// pages/analyze.js
import { useState } from 'react';

export default function AnalyzePage() {
  const [text, setText] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAnalyze = async () => {
    if (!text.trim()) {
      setError('Please paste your class notes');
      return;
    }

    setLoading(true);
    setError('');
    setResponse('');

    try {
      const res = await fetch('/api/analyze-text', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      });

      const data = await res.json();

      if (data.success) {
        setResponse(data.analysis);
      } else {
        setError(data.message || 'Failed to analyze notes');
      }
    } catch (err) {
      setError('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToFile = () => {
    if (!response) return;

    const blob = new Blob([response], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'class-notes-explanation.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '30px', fontFamily: 'Arial, sans-serif', backgroundColor: '#f9f9f9', borderRadius: '12px' }}>
      <div style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: '#2c3e50', marginBottom: '10px', fontSize: '32px' }}>
          📚 Class Notes Analyzer
        </h1>
        <p style={{ color: '#7f8c8d', fontSize: '16px' }}>
          Paste your class notes and get a detailed explanation
        </p>
      </div>
      
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold', color: '#34495e', fontSize: '18px' }}>
          Your Class Notes:
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your class notes here...&#10;&#10;Example:&#10;- Topic: Photosynthesis&#10;- Light + CO2 + H2O → Glucose + O2&#10;- Occurs in chloroplasts"
          style={{
            width: '100%',
            minHeight: '250px',
            padding: '15px',
            fontSize: '16px',
            border: '2px solid #ddd',
            borderRadius: '8px',
            fontFamily: 'Consolas, monospace',
            resize: 'vertical',
            lineHeight: '1.6',
            backgroundColor: 'white'
          }}
        />
        <small style={{ color: '#7f8c8d', marginTop: '5px', display: 'block' }}>
          Characters: {text.length}
        </small>
      </div>

      <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
        <button
          onClick={handleAnalyze}
          disabled={loading}
          style={{
            flex: 1,
            padding: '15px',
            backgroundColor: loading ? '#95a5a6' : '#3498db',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '18px',
            fontWeight: 'bold',
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'background-color 0.3s'
          }}
        >
          {loading ? '🔄 Analyzing...' : '🚀 Explain My Notes'}
        </button>

        {response && (
          <button
            onClick={handleSaveToFile}
            style={{
              padding: '15px 30px',
              backgroundColor: '#27ae60',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              fontSize: '18px',
              fontWeight: 'bold',
              cursor: 'pointer',
              transition: 'background-color 0.3s'
            }}
          >
            💾 Save
          </button>
        )}
      </div>

      {error && (
        <div style={{
          padding: '20px',
          backgroundColor: '#ffebee',
          color: '#c62828',
          borderRadius: '8px',
          marginBottom: '20px',
          whiteSpace: 'pre-wrap',
          border: '2px solid #ef5350'
        }}>
          <strong>⚠️ Error:</strong> {error}
        </div>
      )}

      {response && (
        <div style={{
          padding: '25px',
          backgroundColor: 'white',
          borderRadius: '8px',
          whiteSpace: 'pre-wrap',
          lineHeight: '1.8',
          fontSize: '16px',
          color: '#2c3e50',
          border: '2px solid #3498db',
          boxShadow: '0 2px 10px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ marginTop: 0, marginBottom: '20px', color: '#2c3e50', borderBottom: '2px solid #3498db', paddingBottom: '10px' }}>
            📖 Explanation:
          </h2>
          {response}
        </div>
      )}
    </div>
  );
}


// // pages/analyze.js
// import { useState } from 'react';

// export default function AnalyzePage() {
//   const [text, setText] = useState('');
//   const [response, setResponse] = useState('');
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState('');

//   const handleAnalyze = async () => {
//     if (!text.trim()) {
//       setError('Please enter some text');
//       return;
//     }

//     setLoading(true);
//     setError('');
//     setResponse('');

//     try {
//       const res = await fetch('/api/analyze-text', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ text }),
//       });

//       const data = await res.json();

//       if (data.success) {
//         setResponse(data.analysis);
//       } else {
//         setError(data.message || 'Failed to analyze text');
//       }
//     } catch (err) {
//       setError('Error: ' + err.message);
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div style={{ maxWidth: '900px', margin: '50px auto', padding: '30px', fontFamily: 'Arial, sans-serif' }}>
//       <h1 style={{ textAlign: 'center', color: '#333', marginBottom: '30px' }}>
//         AI Text Analyzer
//       </h1>
      
//       <textarea
//         value={text}
//         onChange={(e) => setText(e.target.value)}
//         placeholder="Type or paste your text here..."
//         style={{
//           width: '100%',
//           minHeight: '200px',
//           padding: '15px',
//           fontSize: '16px',
//           border: '2px solid #ddd',
//           borderRadius: '8px',
//           fontFamily: 'inherit',
//           resize: 'vertical',
//           marginBottom: '20px'
//         }}
//       />

//       <button
//         onClick={handleAnalyze}
//         disabled={loading}
//         style={{
//           width: '100%',
//           padding: '15px',
//           backgroundColor: loading ? '#ccc' : '#007bff',
//           color: 'white',
//           border: 'none',
//           borderRadius: '8px',
//           fontSize: '18px',
//           fontWeight: 'bold',
//           cursor: loading ? 'not-allowed' : 'pointer',
//           marginBottom: '20px'
//         }}
//       >
//         {loading ? 'Analyzing...' : 'Analyze Text'}
//       </button>

//       {error && (
//         <div style={{
//           padding: '20px',
//           backgroundColor: '#ffebee',
//           color: '#c62828',
//           borderRadius: '8px',
//           marginBottom: '20px',
//           whiteSpace: 'pre-wrap'
//         }}>
//           {error}
//         </div>
//       )}

//       {response && (
//         <div style={{
//           padding: '20px',
//           backgroundColor: '#f5f5f5',
//           borderRadius: '8px',
//           whiteSpace: 'pre-wrap',
//           lineHeight: '1.6',
//           fontSize: '16px'
//         }}>
//           {response}
//         </div>
//       )}
//     </div>
//   );
// }