import express from 'express';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import fs from 'fs/promises';
import { fileURLToPath } from 'url';
import JSZip from 'jszip';
import {
  shouldIncludeInSourceZip,
  generateCapacitorConfig,
  generateGithubApkWorkflow,
  generateBuildApkReadme,
} from './src/utils/apkPackager.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function collectWorkspaceFiles(rootDir: string, currentDir = rootDir): Promise<string[]> {
  const entries = await fs.readdir(currentDir, { withFileTypes: true });
  const results: string[] = [];
  for (const entry of entries) {
    const absPath = path.join(currentDir, entry.name);
    const relPath = path.relative(rootDir, absPath).replace(/\\/g, '/');
    if (entry.isDirectory()) {
      if (relPath === 'src' || relPath === 'public' || relPath.startsWith('src/') || relPath.startsWith('public/')) {
        if (!entry.name.startsWith('.')) {
          const nested = await collectWorkspaceFiles(rootDir, absPath);
          results.push(...nested);
        }
      }
    } else if (entry.isFile() && shouldIncludeInSourceZip(relPath)) {
      results.push(relPath);
    }
  }
  return results;
}

async function startServer() {
  const app = express();
  const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

  app.use(express.json());

  app.get('/api/download-source-zip', async (req, res) => {
    try {
      const zip = new JSZip();
      const files = await collectWorkspaceFiles(__dirname);

      for (const relPath of files) {
        const content = await fs.readFile(path.join(__dirname, relPath));
        zip.file(relPath, content);
      }

      const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
      const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || '';
      const liveUrl = host ? `${proto}://${host}` : '';

      zip.file('capacitor.config.json', JSON.stringify(generateCapacitorConfig(), null, 2));
      zip.file('.github/workflows/build-android-apk.yml', generateGithubApkWorkflow());
      zip.file('README-APK.md', generateBuildApkReadme(liveUrl));

      const zipBuffer = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="zoro-motion-android-apk-src.zip"');
      res.setHeader('Content-Length', String(zipBuffer.length));
      return res.send(zipBuffer);
    } catch (err: unknown) {
      console.error('Error building source zip:', err);
      const message = err instanceof Error ? err.message : 'Failed to package source bundle';
      return res.status(500).json({ error: message });
    }
  });

  app.post('/api/generate-script', async (req, res) => {
    try {
      const { prompt, genre, platform, duration } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      if (!apiKey) {
        return res.status(200).json({
          fallback: true,
          message: 'No GEMINI_API_KEY detected in environment; using client-side generator',
        });
      }

      const ai = new GoogleGenAI({ apiKey });
      const promptText = `You are a world-class short-form video creator, editor, and scriptwriter (CapCut / TikTok / Instagram Reels / YouTube Shorts).
Create a high-retention video script plan based on:
Topic: "${prompt || 'Creative Video Editing'}"
Genre: "${genre || 'Viral Hook'}"
Platform: "${platform || 'TikTok / Shorts'}"
Duration: "${duration || '15s'}"

Respond ONLY with a valid JSON object strictly matching this schema:
{
  "title": "Short punchy video title",
  "hook": "First 3 seconds scroll-stopping hook statement",
  "scenes": [
    {
      "time": "0:00 - 0:03",
      "visual": "Camera angle, action, visual effect (e.g. glitch, zoom)",
      "audio": "Voiceover line, sound effect, or beat cue",
      "textOverlay": "Bold on-screen title or caption"
    }
  ],
  "callToAction": "Closing engagement prompt",
  "recommendedAudio": "Music genre / tempo / energy vibe",
  "hashtags": ["#tag1", "#tag2", "#tag3"]
}`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: promptText,
      });

      return res.json({ success: true, text: response.text });
    } catch (err: unknown) {
      console.error('Error generating script:', err);
      const message = err instanceof Error ? err.message : 'Unknown generation failure';
      return res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`Zoro Motion app listening on port ${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
