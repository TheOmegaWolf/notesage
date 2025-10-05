// pages/api/chat/session.js
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import { prisma } from "@/lib/prisma";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session) {
      return res.status(401).json({ error: "Unauthorized" });
    }

    const { sessionId } = req.query;
    if (!sessionId) {
      return res.status(400).json({ error: "Missing sessionId" });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // Fetch chats for this user and session
    const chats = await prisma.chat.findMany({
      where: {
        userId: user.id,
        sessionId: sessionId,
      },
      orderBy: { createdAt: "asc" },
    });

    return res.status(200).json({ chats });
  } catch (e) {
    console.error("Chat Session Error:", e);
    return res.status(500).json({ error: "Failed to fetch session chats" });
  }
}
