// components/VoiceTutor.js
import { useState, useRef, useEffect } from "react";
import axios from "axios";
import WaveSurfer from "wavesurfer.js";

export default function VoiceTutor({ initialContext }) {
  const [messages, setMessages] = useState([
    { sender: "tutor", text: initialContext },
  ]);
  const [input, setInput] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const waveformRef = useRef(null);
  const waveSurfer = useRef(null);

  const playSpeech = async (text) => {
    const res = await axios.post("/api/speak", { text }, { responseType: "arraybuffer" });
    const blob = new Blob([res.data], { type: "audio/mpeg" });
    const url = URL.createObjectURL(blob);
    setAudioUrl(url);
  };

  useEffect(() => {
    if (audioUrl && waveformRef.current) {
      if (waveSurfer.current) waveSurfer.current.destroy();
      waveSurfer.current = WaveSurfer.create({
        container: waveformRef.current,
        waveColor: "#2563eb",
        progressColor: "#1e40af",
        height: 60,
      });
      waveSurfer.current.load(audioUrl);
    }
  }, [audioUrl]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const newMessages = [...messages, { sender: "student", text: input }];
    setMessages(newMessages);
    setInput("");

    const context = newMessages.map(m => `${m.sender}: ${m.text}`).join("\n");

    const res = await axios.post("/api/explain", { question: input, context });
    const reply = res.data.output;

    setMessages(prev => [...prev, { sender: "tutor", text: reply }]);
    await playSpeech(reply);
  };

  return (
    <div className="voice-tutor">
      <h2>🧠 AI Tutor</h2>
      <div className="chat-box">
        {messages.map((msg, i) => (
          <div key={i} className={`msg ${msg.sender}`}>
            <b>{msg.sender === "tutor" ? "Tutor:" : "You:"}</b> {msg.text}
          </div>
        ))}
      </div>

      <div className="input-box">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a follow-up question..."
        />
        <button onClick={sendMessage}>Send</button>
      </div>

      <div ref={waveformRef} style={{ marginTop: "15px" }}></div>
      {audioUrl && <audio src={audioUrl} controls style={{ width: "100%", marginTop: "10px" }} />}
    </div>
  );
}
