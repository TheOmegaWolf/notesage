// pages/api/auth/2fa/verify.js
import { getServerSession } from "next-auth/next";
import { authOptions } from "../[...nextauth]";
import { prisma } from "@/lib/prisma";
import speakeasy from "speakeasy";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'POST') {
    try {
      const { token } = req.body;

      if (!token) {
        return res.status(400).json({ error: 'Token required' });
      }

      const user = await prisma.user.findUnique({
        where: { email: session.user.email }
      });

      if (!user?.twoFactorSecret) {
        return res.status(400).json({ error: '2FA not set up' });
      }

      // Verify token
      const verified = speakeasy.totp.verify({
        secret: user.twoFactorSecret,
        encoding: 'base32',
        token: token,
        window: 2
      });

      if (verified) {
        // Enable 2FA
        await prisma.user.update({
          where: { email: session.user.email },
          data: { twoFactorEnabled: true }
        });

        return res.status(200).json({ success: true, message: '2FA enabled successfully' });
      } else {
        return res.status(400).json({ error: 'Invalid token' });
      }
    } catch (error) {
      console.error('2FA verify error:', error);
      return res.status(500).json({ error: 'Verification failed' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}