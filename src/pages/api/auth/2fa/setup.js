// pages/api/auth/2fa/setup.js
import { getServerSession } from "next-auth/next";
import { authOptions } from "../[...nextauth]";
import { prisma } from "@/lib/prisma";
import speakeasy from "speakeasy";
import QRCode from "qrcode";

export default async function handler(req, res) {
  const session = await getServerSession(req, res, authOptions);

  if (!session) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method === 'POST') {
    try {
      // Generate secret
      const secret = speakeasy.generateSecret({
        name: `NoteSage (${session.user.email})`,
        length: 20
      });

      // Generate QR code
      const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url);

      // Save secret to user (but don't enable 2FA yet)
      await prisma.user.update({
        where: { email: session.user.email },
        data: { twoFactorSecret: secret.base32 }
      });

      return res.status(200).json({
        secret: secret.base32,
        qrCode: qrCodeUrl
      });
    } catch (error) {
      console.error('2FA setup error:', error);
      return res.status(500).json({ error: 'Failed to setup 2FA' });
    }
  }

  return res.status(405).json({ error: 'Method not allowed' });
}