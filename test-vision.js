// test-vision.js (ESM-safe)
// Supports EITHER GOOGLE_VISION_JSON (full JSON or base64) OR GOOGLE_APPLICATION_CREDENTIALS (file path)

import vision from '@google-cloud/vision';
import fs from 'node:fs';

function makeVisionClient() {
  // Check for GOOGLE_VISION_JSON first (JSON string in env)
  const visionJson = process.env.GOOGLE_VISION_JSON;

  if (visionJson && visionJson.trim()) {
    let credentials;
    try {
      credentials = JSON.parse(visionJson); // raw JSON string in env
    } catch {
      // allow base64, too
      credentials = JSON.parse(Buffer.from(visionJson, 'base64').toString('utf8'));
    }
    return new vision.ImageAnnotatorClient({ credentials });
  }

  // Fallback to GOOGLE_APPLICATION_CREDENTIALS file path
  const keyPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
  if (keyPath) {
    if (!fs.existsSync(keyPath)) {
      throw new Error(`GOOGLE_APPLICATION_CREDENTIALS points to a non-existent file: ${keyPath}`);
    }
    // When this env var is set, the SDK loads it automatically.
    return new vision.ImageAnnotatorClient();
  }

  throw new Error('No Vision credentials found. Set either GOOGLE_VISION_JSON or GOOGLE_APPLICATION_CREDENTIALS.');
}

async function main() {
  const imagePath = process.argv[2] || 'path/to/your/test-note.jpg';
  const client = makeVisionClient();
  const [result] = await client.textDetection(imagePath);
  console.log(result?.fullTextAnnotation?.text || '(no text)');
}

main().catch((e) => {
  console.error('Vision test failed:', e);
  process.exit(1);
});
