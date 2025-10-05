import formidable from 'formidable';
import fs from 'fs/promises';
import fsSync from 'fs';
import os from 'os';
import path from 'path';
import vision from '@google-cloud/vision';
import { getServerSession } from "next-auth/next";
import { authOptions } from "./auth/[...nextauth]";
import { prisma } from "@/lib/prisma";

export const config = {
  api: {
    bodyParser: false,
  },
};

function parseForm(req) {
  const uploadDir = os.tmpdir().replace(/\\/g, '/');
  if (!fsSync.existsSync(uploadDir)) {
    fsSync.mkdirSync(uploadDir, { recursive: true });
  }

  const form = formidable({
    multiples: false,
    keepExtensions: true,
    uploadDir,
    filename: (name, ext) => `${Date.now()}-${name}${ext}`,
  });

  return new Promise((resolve, reject) => {
    form.parse(req, (err, fields, files) => {
      if (err) return reject(err);
      resolve({ fields, files });
    });
  });
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const session = await getServerSession(req, res, authOptions);
    if (!session) return res.status(401).json({ error: 'Unauthorized' });

    const { files } = await parseForm(req);
    let file = Array.isArray(files?.image) ? files.image[0] : files?.image;
    if (!file) return res.status(400).json({ error: 'No image uploaded' });

    const filePath = file.filepath || file.path || file._writeStream?.path;
    if (!filePath) return res.status(400).json({ error: 'File path not found' });

    const client = new vision.ImageAnnotatorClient();
    const [result] = await client.textDetection(filePath);
    const text = result?.fullTextAnnotation?.text?.trim() || 'No text detected in the image';

    const user = await prisma.user.findUnique({ where: { email: session.user.email } });
    if (user) {
      await prisma.ocrScan.create({
        data: { userId: user.id, text, imageName: file.originalFilename || 'unknown' },
      });
    }

    try {
      await fs.unlink(filePath);
    } catch (err) {
      console.warn('Cleanup failed:', err);
    }

    return res.status(200).json({ text });
  } catch (e) {
    console.error('OCR Error:', e);
    return res.status(500).json({ error: e.message || 'Server error' });
  }
}
