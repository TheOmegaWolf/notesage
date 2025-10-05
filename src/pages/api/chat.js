import { prisma } from '@/lib/prisma'; // adjust path if needed

export default async function handler(req, res) {
  if (req.method === 'POST') {
    const { userId, message, response, sessionId } = req.body;

    // Save chat
    await prisma.chat.create({
      data: {
        userId,
        message,
        response,
        sessionId,
      },
    });

    res.status(200).json({ success: true });
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}
