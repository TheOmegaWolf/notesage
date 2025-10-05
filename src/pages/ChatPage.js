import { useEffect, useState } from "react";

export default function ChatPage() {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const fetchChatHistory = async () => {
      try {
        const res = await fetch("/api/chat/history");
        const data = await res.json();
        if (data.chats) {
          // Reverse so oldest messages appear first
          setMessages(data.chats.reverse());
        }
      } catch (err) {
        console.error("Failed to load chat history:", err);
      }
    };

    fetchChatHistory();
  }, []);

  return (
    <div className="chat-container">
      <h2>Your Chat History</h2>
      <div className="chat-messages">
        {messages.map((msg) => (
          <div key={msg.id} className="chat-bubble">
            <p><strong>You:</strong> {msg.message}</p>
            <p><strong>AI:</strong> {msg.response}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
