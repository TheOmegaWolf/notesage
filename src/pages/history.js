// pages/history.js
import { useEffect, useState } from "react";
import { useRouter } from "next/router";

export default function ChatHistory() {
  const [chats, setChats] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchChats = async () => {
      try {
        const res = await fetch("/api/chat/history");
        const data = await res.json();
        if (data.chats) setChats(data.chats);
      } catch (err) {
        console.error("Failed to load chats:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchChats();
  }, []);

  const handleNewSession = () => {
    router.push("/"); // Go back to NoteSage home for new OCR/image input
  };

  const handleContinue = (chat) => {
    router.push({
      pathname: "/VoiceTutor",
      query: { sessionId: chat.sessionId || chat.id },
    });
  };

  if (loading) return <p className="text-center p-4">Loading your chats...</p>;

  return (
    <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center p-6">
      <h1 className="text-3xl font-semibold mb-6">🗂️ Your NoteSage Sessions</h1>

      {chats.length === 0 ? (
        <div className="text-center text-gray-400">
          <p>No previous chats found.</p>
          <button
            onClick={handleNewSession}
            className="mt-4 bg-blue-600 px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Start a New Session
          </button>
        </div>
      ) : (
        <div className="w-full max-w-3xl space-y-4">
          {chats.map((chat) => (
            <div
              key={chat.id}
              onClick={() => handleContinue(chat)}
              className="p-4 bg-gray-800 rounded-lg hover:bg-gray-700 cursor-pointer transition-all"
            >
              <p className="font-medium">
                🗨️ {chat.message.slice(0, 100)}
                {chat.message.length > 100 && "..."}
              </p>
              <p className="text-sm text-gray-400 mt-2">
                {new Date(chat.createdAt).toLocaleString()}
              </p>
            </div>
          ))}

          <div className="flex justify-center mt-6">
            <button
              onClick={handleNewSession}
              className="bg-green-600 px-4 py-2 rounded-lg hover:bg-green-700"
            >
              📸 New Image Session
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
