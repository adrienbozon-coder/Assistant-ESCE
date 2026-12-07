import { useCallback, useEffect, useRef, useState } from 'react';
import { SupportedLanguage } from '../data/adrienProfile';
import { computeRms, float32ToPcm16Base64, pcm16Base64ToFloat32 } from '../utils/audioPcm';

export type LiveConnectionState = 'idle' | 'connecting' | 'connected' | 'error';

export interface VoiceOption {
  id: string;
  displayName: string;
  description: string;
}

export interface ChatTurn {
  id: string;
  role: 'user' | 'model';
  text: string;
  source: 'voice' | 'text';
  isStreaming?: boolean;
}

const DEFAULT_VOICES: VoiceOption[] = [
  { id: 'Charon', displayName: 'Charon', description: 'Voix masculine posée et analytique' },
  { id: 'Fenrir', displayName: 'Fenrir', description: 'Voix masculine assurée et dynamique' },
  { id: 'Orus', displayName: 'Orus', description: 'Voix masculine claire et chaleureuse' },
];

export function useMehelLive() {
  const [connectionState, setConnectionState] = useState<LiveConnectionState>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [language, setLanguageState] = useState<SupportedLanguage>('auto');
  const [voices, setVoices] = useState<VoiceOption[]>(DEFAULT_VOICES);
  const [selectedVoice, setSelectedVoice] = useState<string>('Charon');
  const [isMuted, setIsMuted] = useState(false);
  const [isModelSpeaking, setIsModelSpeaking] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [speakerLevel, setSpeakerLevel] = useState(0);
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [isSendingText, setIsSendingText] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeAudioSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

  const isMutedRef = useRef(false);
  const languageRef = useRef<SupportedLanguage>('auto');
  const turnsRef = useRef<ChatTurn[]>([]);

  useEffect(() => {
    turnsRef.current = turns;
  }, [turns]);

  useEffect(() => {
    let active = true;
    fetch('/api/voices')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.voices && Array.isArray(data.voices) && data.voices.length > 0) {
          setVoices(data.voices);
        }
      })
      .catch(() => {
        // Keep curated defaults on network failure
      });
    return () => {
      active = false;
    };
  }, []);

  const clearScheduledOutputAudio = useCallback(() => {
    for (const src of activeAudioSourcesRef.current) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // Ignore already-stopped nodes
      }
    }
    activeAudioSourcesRef.current.clear();
    if (outputCtxRef.current) {
      nextStartTimeRef.current = outputCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
    setIsModelSpeaking(false);
    setSpeakerLevel(0);
  }, []);

  const cleanupMediaAndSocket = useCallback(() => {
    clearScheduledOutputAudio();

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current = null;
    }

    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // ignore
      }
      sourceNodeRef.current = null;
    }

    if (mediaStreamRef.current) {
      for (const track of mediaStreamRef.current.getTracks()) {
        track.stop();
      }
      mediaStreamRef.current = null;
    }

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }

    if (wsRef.current) {
      try {
        wsRef.current.close();
      } catch {
        // ignore
      }
      wsRef.current = null;
    }

    setMicLevel(0);
    setSpeakerLevel(0);
    setIsModelSpeaking(false);
  }, [clearScheduledOutputAudio]);

  useEffect(() => {
    return () => {
      cleanupMediaAndSocket();
    };
  }, [cleanupMediaAndSocket]);

  const appendStreamingTranscript = useCallback(
    (role: 'user' | 'model', chunkText: string) => {
      const cleaned = chunkText;
      if (!cleaned) return;
      setTurns((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.role === role && last.isStreaming) {
          const updated = [...prev];
          updated[updated.length - 1] = {
            ...last,
            text: last.text + cleaned,
          };
          return updated;
        }
        // Finalize any opposite streaming turn first
        const finalized = prev.map((t) => (t.isStreaming ? { ...t, isStreaming: false } : t));
        return [
          ...finalized,
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            role,
            text: cleaned.trimStart(),
            source: 'voice',
            isStreaming: true,
          },
        ];
      });
    },
    []
  );

  const finalizeStreamingTurns = useCallback(() => {
    setTurns((prev) =>
      prev.some((t) => t.isStreaming)
        ? prev.map((t) => (t.isStreaming ? { ...t, isStreaming: false } : t))
        : prev
    );
  }, []);

  const playOutputPcmChunk = useCallback((base64Pcm: string) => {
    const ctx = outputCtxRef.current;
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const float32 = pcm16Base64ToFloat32(base64Pcm);
    const rms = computeRms(float32);
    setSpeakerLevel(rms);
    setIsModelSpeaking(true);

    const buffer = ctx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);

    const now = ctx.currentTime;
    const startTime = Math.max(now + 0.01, nextStartTimeRef.current);
    source.start(startTime);
    nextStartTimeRef.current = startTime + buffer.duration;

    activeAudioSourcesRef.current.add(source);
    source.onended = () => {
      activeAudioSourcesRef.current.delete(source);
      if (activeAudioSourcesRef.current.size === 0) {
        setIsModelSpeaking(false);
        setSpeakerLevel(0);
      }
    };
  }, []);

  const startVoiceSession = useCallback(async () => {
    if (connectionState === 'connecting' || connectionState === 'connected') {
      return;
    }

    setErrorMsg(null);
    setConnectionState('connecting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${protocol}//${window.location.host}/live?voice=${encodeURIComponent(
        selectedVoice
      )}&lang=${encodeURIComponent(languageRef.current)}`;

      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        sourceNodeRef.current = source;
        processorRef.current = processor;

        processor.onaudioprocess = (event) => {
          if (ws.readyState !== WebSocket.OPEN) return;
          if (isMutedRef.current) {
            setMicLevel(0);
            return;
          }
          const channelData = event.inputBuffer.getChannelData(0);
          const rms = computeRms(channelData);
          setMicLevel(rms);
          const base64 = float32ToPcm16Base64(channelData);
          ws.send(JSON.stringify({ type: 'audio', audio: base64 }));
        };

        source.connect(processor);
        processor.connect(inputCtx.destination);
      };

      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data) as {
            type?: string;
            audio?: string;
            text?: string;
            error?: string;
          };

          if (msg.type === 'ready') {
            setConnectionState('connected');
          } else if (msg.type === 'audio' && msg.audio) {
            playOutputPcmChunk(msg.audio);
          } else if (msg.type === 'inputTranscript' && msg.text) {
            appendStreamingTranscript('user', msg.text);
          } else if (msg.type === 'outputTranscript' && msg.text) {
            appendStreamingTranscript('model', msg.text);
          } else if (msg.type === 'interrupted') {
            clearScheduledOutputAudio();
            finalizeStreamingTurns();
          } else if (msg.type === 'turnComplete') {
            finalizeStreamingTurns();
          } else if (msg.type === 'error' && msg.error) {
            setErrorMsg(msg.error);
            setConnectionState('error');
            cleanupMediaAndSocket();
          } else if (msg.type === 'closed') {
            finalizeStreamingTurns();
            setConnectionState('idle');
            cleanupMediaAndSocket();
          }
        } catch {
          // Ignore malformed frame
        }
      };

      ws.onerror = () => {
        setErrorMsg('La connexion vocale avec Mehel a été interrompue.');
        setConnectionState('error');
        cleanupMediaAndSocket();
      };

      ws.onclose = () => {
        finalizeStreamingTurns();
        setConnectionState((prev) => (prev === 'error' ? 'error' : 'idle'));
        cleanupMediaAndSocket();
      };
    } catch (err: unknown) {
      const message =
        err instanceof Error && err.name === 'NotAllowedError'
          ? "L'accès au microphone a été refusé. Autorisez le micro ou utilisez l'échange écrit ci-dessous."
          : err instanceof Error
            ? err.message
            : 'Impossible de démarrer la session vocale.';
      setErrorMsg(message);
      setConnectionState('error');
      cleanupMediaAndSocket();
    }
  }, [
    appendStreamingTranscript,
    cleanupMediaAndSocket,
    clearScheduledOutputAudio,
    connectionState,
    finalizeStreamingTurns,
    playOutputPcmChunk,
    selectedVoice,
  ]);

  const stopVoiceSession = useCallback(() => {
    finalizeStreamingTurns();
    cleanupMediaAndSocket();
    setConnectionState('idle');
  }, [cleanupMediaAndSocket, finalizeStreamingTurns]);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;
      if (next) setMicLevel(0);
      return next;
    });
  }, []);

  const setLanguage = useCallback((nextLang: SupportedLanguage) => {
    setLanguageState(nextLang);
    languageRef.current = nextLang;
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'language', lang: nextLang }));
    }
  }, []);

  const sendTextMessage = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text) return;
      setErrorMsg(null);

      // If Live WebSocket is connected, send directly into Live session so Mehel replies in voice + transcript
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        finalizeStreamingTurns();
        setTurns((prev) => [
          ...prev,
          {
            id: `${Date.now()}-u`,
            role: 'user',
            text,
            source: 'text',
          },
        ]);
        wsRef.current.send(JSON.stringify({ type: 'text', text }));
        return;
      }

      // Otherwise use REST /api/chat (gemini-4-hydrogen)
      const userTurn: ChatTurn = {
        id: `${Date.now()}-u`,
        role: 'user',
        text,
        source: 'text',
      };
      const snapshotHistory = turnsRef.current.map((t) => ({
        role: t.role,
        text: t.text,
      }));
      setTurns((prev) => [...prev, userTurn]);
      setIsSendingText(true);

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: text,
            history: snapshotHistory,
            language: languageRef.current,
          }),
        });
        const data = (await res.json()) as { reply?: string; error?: string };
        if (!res.ok) {
          throw new Error(data.error || 'Erreur serveur.');
        }
        setTurns((prev) => [
          ...prev,
          {
            id: `${Date.now()}-m`,
            role: 'model',
            text: data.reply || '',
            source: 'text',
          },
        ]);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Erreur lors de la réponse.';
        setErrorMsg(message);
      } finally {
        setIsSendingText(false);
      }
    },
    [finalizeStreamingTurns]
  );

  const clearConversation = useCallback(() => {
    setTurns([]);
    setErrorMsg(null);
  }, []);

  return {
    connectionState,
    errorMsg,
    language,
    setLanguage,
    voices,
    selectedVoice,
    setSelectedVoice,
    isMuted,
    toggleMute,
    isModelSpeaking,
    micLevel,
    speakerLevel,
    turns,
    isSendingText,
    startVoiceSession,
    stopVoiceSession,
    sendTextMessage,
    clearConversation,
  };
}
