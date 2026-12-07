import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { buildMehelSystemInstruction, SupportedLanguage } from './src/data/adrienProfile.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;

// Shared server-side Gemini client for standard text routes
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated module-scope Live API client (v1beta required for BidiGenerateContent and /voices)
const liveAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

export interface MaleVoiceOption {
  id: string;
  displayName: string;
  description: string;
}

const CURATED_MALE_VOICES: MaleVoiceOption[] = [
  { id: 'Charon', displayName: 'Charon', description: 'Voix masculine posée et analytique' },
  { id: 'Fenrir', displayName: 'Fenrir', description: 'Voix masculine assurée et dynamique' },
  { id: 'Orus', displayName: 'Orus', description: 'Voix masculine claire et chaleureuse' },
  { id: 'Puck', displayName: 'Puck', description: 'Voix masculine vive et expressive' },
];

const VALID_LANGUAGES = new Set<SupportedLanguage>(['auto', 'fr', 'en', 'es', 'pt', 'ko']);

function normalizeLanguage(lang: unknown): SupportedLanguage {
  if (typeof lang === 'string' && VALID_LANGUAGES.has(lang as SupportedLanguage)) {
    return lang as SupportedLanguage;
  }
  return 'auto';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, assistant: 'Mehel' });
  });

  app.get('/api/voices', async (_req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY non configurée sur le serveur.' });
      return;
    }

    try {
      const { voices = [] } = await liveAi.voices.list({
        type: ['prebuilt'],
        gender: ['male'],
        page_size: 30,
      });

      const curatedIds = new Set(CURATED_MALE_VOICES.map((v) => v.id.toLowerCase()));
      const mapped = voices
        .filter((v) => v.id)
        .map((v) => ({
          id: v.id!,
          displayName: v.display_name || v.id!,
          description: v.description || 'Voix masculine professionnelle',
        }));

      // Prioritize curated crisp professional voices at the top, followed by any other listed male voices
      const prioritized = [
        ...CURATED_MALE_VOICES.filter(
          (c) => mapped.length === 0 || mapped.some((m) => m.id.toLowerCase() === c.id.toLowerCase())
        ),
        ...mapped.filter((m) => !curatedIds.has(m.id.toLowerCase())).slice(0, 6),
      ];

      res.json({ voices: prioritized.length > 0 ? prioritized : CURATED_MALE_VOICES });
    } catch (err) {
      console.warn('voices.list fallback to curated male voices:', err);
      res.json({ voices: CURATED_MALE_VOICES });
    }
  });

  app.post('/api/chat', async (req, res) => {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: 'GEMINI_API_KEY non configurée sur le serveur.' });
      return;
    }

    const { message, history = [], language = 'auto' } = req.body as {
      message?: string;
      history?: Array<{ role: 'user' | 'model'; text: string }>;
      language?: SupportedLanguage;
    };

    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Le message ne peut pas être vide.' });
      return;
    }

    const lang = normalizeLanguage(language);

    try {
      const formattedHistory = Array.isArray(history)
        ? history
            .filter((m) => m && typeof m.text === 'string' && m.text.trim())
            .slice(-12)
            .map((m) => ({
              role: m.role === 'model' ? 'model' : 'user',
              parts: [{ text: m.text }],
            }))
        : [];

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: [
          ...formattedHistory,
          { role: 'user', parts: [{ text: message.trim() }] },
        ],
        config: {
          systemInstruction: buildMehelSystemInstruction(lang),
        },
      });

      res.json({ reply: response.text ?? '' });
    } catch (error: unknown) {
      console.error('Error in /api/chat:', error);
      const msg = error instanceof Error ? error.message : 'Erreur lors de la génération de la réponse.';
      res.status(500).json({ error: msg });
    }
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/live' });

  wss.on('connection', async (clientWs, req) => {
    if (!process.env.GEMINI_API_KEY) {
      clientWs.send(JSON.stringify({ error: 'GEMINI_API_KEY manquante sur le serveur.' }));
      clientWs.close();
      return;
    }

    const url = new URL(req.url || '/live', `http://${req.headers.host || 'localhost'}`);
    const requestedVoice = url.searchParams.get('voice') || 'Charon';
    const lang = normalizeLanguage(url.searchParams.get('lang'));

    let session: Awaited<ReturnType<typeof liveAi.live.connect>> | null = null;
    let isClosing = false;

    const sendSafe = (payload: Record<string, unknown>) => {
      if (clientWs.readyState === WebSocket.OPEN) {
        clientWs.send(JSON.stringify(payload));
      }
    };

    try {
      session = await liveAi.live.connect({
        model: 'gemini-4-live',
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: {
                voiceName: requestedVoice,
              },
            },
          },
          inputAudioTranscription: {},
          outputAudioTranscription: {},
          systemInstruction: buildMehelSystemInstruction(lang),
        },
        callbacks: {
          onopen: () => {
            sendSafe({ type: 'ready', voice: requestedVoice, lang });
          },
          onmessage: (message: LiveServerMessage) => {
            const content = message.serverContent;
            if (!content) return;

            if (content.inputTranscription?.text) {
              sendSafe({ type: 'inputTranscript', text: content.inputTranscription.text });
            }

            if (content.outputTranscription?.text) {
              sendSafe({ type: 'outputTranscript', text: content.outputTranscription.text });
            }

            for (const part of content.modelTurn?.parts ?? []) {
              if (part.inlineData?.data) {
                sendSafe({ type: 'audio', audio: part.inlineData.data });
              }
            }

            if (content.interrupted) {
              sendSafe({ type: 'interrupted' });
            }

            if (content.turnComplete) {
              sendSafe({ type: 'turnComplete' });
            }
          },
          onerror: (err: unknown) => {
            console.error('Gemini Live error:', err);
            const message = err instanceof Error ? err.message : 'Erreur de connexion Gemini Live.';
            sendSafe({ type: 'error', error: message });
          },
          onclose: () => {
            if (!isClosing) {
              sendSafe({ type: 'closed' });
            }
          },
        },
      });
    } catch (err: unknown) {
      console.error('Failed to open Gemini Live session:', err);
      const message = err instanceof Error ? err.message : 'Impossible de démarrer la session Gemini Live.';
      sendSafe({ type: 'error', error: message });
      clientWs.close();
      return;
    }

    clientWs.on('message', (raw) => {
      if (!session) return;
      try {
        const msg = JSON.parse(raw.toString()) as {
          type?: string;
          audio?: string;
          text?: string;
          lang?: string;
        };

        if (msg.type === 'audio' && msg.audio) {
          session.sendRealtimeInput({
            audio: {
              data: msg.audio,
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        } else if (msg.type === 'text' && msg.text && msg.text.trim()) {
          session.sendRealtimeInput({
            text: msg.text.trim(),
          });
        } else if (msg.type === 'language') {
          const nextLang = normalizeLanguage(msg.lang);
          session.sendContextUpdate({
            systemInstruction: buildMehelSystemInstruction(nextLang),
          });
        }
      } catch (err) {
        console.error('Error handling client WS message:', err);
      }
    });

    clientWs.on('close', () => {
      isClosing = true;
      if (session) {
        try {
          session.close();
        } catch {
          // Ignore close errors
        }
        session = null;
      }
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Mehel server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
