// pages/api/ocr/history.js
import { getServerSession } from "next-auth/next";
import { authOptions } from "../auth/[...nextauth]";
import { prisma } from "@/lib/prisma";

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const session = await getServerSession(req, res, authOptions);
    
    if (!session) {
      return res.status(401).json({ error: 'Unauthorized' });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: {
        ocrScans: {
          orderBy: { createdAt: 'desc' },
          take: 20 // Last 20 scans
        }
      }
    });

    return res.status(200).json({ scans: user?.ocrScans || [] });
  } catch (e) {
    console.error('History Error:', e);
    return res.status(500).json({ error: 'Failed to fetch history' });
  }
}