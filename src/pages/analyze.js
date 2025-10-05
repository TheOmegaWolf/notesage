// pages/analyze.js
    import { useState } from 'react';
    import { useRouter } from 'next/router';

    export default function AnalyzePage() {
    const [text, setText] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleAnalyze = async () => {
        if (!text.trim()) {
        setError('Please paste your class notes');
        return;
        }

        setLoading(true);
        setError('');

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
            // Store in sessionStorage
            sessionStorage.setItem('notesContext', data.analysis);
            sessionStorage.setItem('originalNotes', text);
            
            // Redirect to tutor page
            router.push('/VoiceTutor');
        } else {
            setError(data.message || 'Failed to analyze notes');
        }
        } catch (err) {
        setError('Error: ' + err.message);
        } finally {
        setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '1000px', margin: '40px auto', padding: '30px', fontFamily: 'Arial, sans-serif', backgroundColor: '#f9f9f9', borderRadius: '12px' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <h1 style={{ color: '#2c3e50', marginBottom: '10px', fontSize: '32px' }}>
            Class Notes AI Tutor
            </h1>
            <p style={{ color: '#7f8c8d', fontSize: '16px' }}>
            Paste your class notes and chat with an AI tutor
            </p>
        </div>
        
        <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '10px', fontWeight: 'bold', color: '#34495e', fontSize: '18px' }}>
            Your Class Notes:
            </label>
            <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste your class notes here..."
            style={{
                width: '100%',
                minHeight: '300px',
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

        <button
            onClick={handleAnalyze}
            disabled={loading}
            style={{
            width: '100%',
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
            {loading ? 'Processing...' : 'Start Learning with AI Tutor'}
        </button>

        {error && (
            <div style={{
            padding: '20px',
            backgroundColor: '#ffebee',
            color: '#c62828',
            borderRadius: '8px',
            marginTop: '20px',
            whiteSpace: 'pre-wrap',
            border: '2px solid #ef5350'
            }}>
            <strong>Error:</strong> {error}
            </div>
        )}
        </div>
    );
    }