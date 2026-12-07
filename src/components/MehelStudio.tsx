import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUp,
  Headphones,
  Mic,
  MicOff,
  PhoneOff,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import { QUICK_PROMPTS, SupportedLanguage } from '../data/adrienProfile';
import { ChatTurn, LiveConnectionState, VoiceOption } from '../hooks/useMehelLive';
import { AcousticOrb } from './AcousticOrb';

interface MehelStudioProps {
  connectionState: LiveConnectionState;
  errorMsg: string | null;
  language: SupportedLanguage;
  voices: VoiceOption[];
  selectedVoice: string;
  onSelectVoice: (voiceId: string) => void;
  isMuted: boolean;
  onToggleMute: () => void;
  isModelSpeaking: boolean;
  micLevel: number;
  speakerLevel: number;
  turns: ChatTurn[];
  isSendingText: boolean;
  onStartVoice: () => void;
  onStopVoice: () => void;
  onSendText: (text: string) => void;
  onClear: () => void;
}

export function MehelStudio({
  connectionState,
  errorMsg,
  language,
  voices,
  selectedVoice,
  onSelectVoice,
  isMuted,
  onToggleMute,
  isModelSpeaking,
  micLevel,
  speakerLevel,
  turns,
  isSendingText,
  onStartVoice,
  onStopVoice,
  onSendText,
  onClear,
}: MehelStudioProps) {
  const [draft, setDraft] = useState('');
  const transcriptEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    transcriptEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [turns, isSendingText]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onSendText(draft);
    setDraft('');
  };

  const isConnected = connectionState === 'connected';
  const isConnecting = connectionState === 'connecting';

  const statusMeta = (() => {
    if (connectionState === 'error') {
      return {
        label: 'Connexion interrompue',
        icon: <AlertCircle className="w-3.5 h-3.5 text-red-700" />,
        textClass: 'text-red-800',
      };
    }
    if (isConnecting) {
      return {
        label: 'Ouverture de la ligne vocale...',
        icon: <Headphones className="w-3.5 h-3.5 text-[#5B3E8E]" />,
        textClass: 'text-[#5B3E8E]',
      };
    }
    if (isConnected && isModelSpeaking) {
      return {
        label: 'Mehel répond à voix haute',
        icon: <Volume2 className="w-3.5 h-3.5 text-[#5B3E8E]" />,
        textClass: 'text-[#5B3E8E]',
      };
    }
    if (isConnected && isMuted) {
      return {
        label: 'En ligne · Microphone coupé',
        icon: <MicOff className="w-3.5 h-3.5 text-[#525B55]" />,
        textClass: 'text-[#525B55]',
      };
    }
    if (isConnected) {
      return {
        label: 'En ligne · Mehel vous écoute',
        icon: <Mic className="w-3.5 h-3.5 text-[#1B5E4A]" />,
        textClass: 'text-[#1B5E4A]',
      };
    }
    return {
      label: 'Prêt pour l’échange vocal ou écrit',
      icon: <Headphones className="w-3.5 h-3.5 text-[#525B55]" />,
      textClass: 'text-[#525B55]',
    };
  })();

  const prompts = QUICK_PROMPTS[language] || QUICK_PROMPTS.auto;

  return (
    <div className="flex flex-col h-full min-h-[540px] bg-white border border-[#E2E6E0] rounded-2xl overflow-hidden">
      {/* Studio Top Bar */}
      <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-[#E2E6E0] bg-[#FAFBF9]">
        <div className="flex items-center gap-2 min-w-0">
          {statusMeta.icon}
          <span className={`text-xs font-medium truncate ${statusMeta.textClass}`}>
            {statusMeta.label}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="mehel-voice-select" className="sr-only">
            Voix masculine de Mehel
          </label>
          <select
            id="mehel-voice-select"
            value={selectedVoice}
            disabled={isConnected || isConnecting}
            onChange={(e) => onSelectVoice(e.target.value)}
            title="Choisir le timbre de voix masculine"
            className="text-xs font-medium text-[#141715] bg-white border border-[#E2E6E0] rounded-lg px-2.5 py-1.5 focus-visible:outline-2 focus-visible:outline-[#5B3E8E] disabled:opacity-60 cursor-pointer"
          >
            {voices.map((v) => (
              <option key={v.id} value={v.id}>
                Voix · {v.displayName}
              </option>
            ))}
          </select>

          {turns.length > 0 && (
            <button
              type="button"
              onClick={onClear}
              title="Effacer la transcription"
              className="p-1.5 text-[#525B55] hover:text-[#141715] hover:bg-[#F2F4F1] rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-[#1B5E4A]"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Acoustic Centerpiece + Voice Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-5 py-4 border-b border-[#E2E6E0] bg-white">
        <div className="flex items-center gap-4">
          <AcousticOrb
            connectionState={connectionState}
            isModelSpeaking={isModelSpeaking}
            micLevel={micLevel}
            speakerLevel={speakerLevel}
            isMuted={isMuted}
          />
          <div>
            <p className="text-sm font-semibold text-[#141715]" style={{ fontFamily: 'var(--font-display)' }}>
              Mehel
            </p>
            <p className="text-xs text-[#525B55] mt-0.5 leading-relaxed max-w-[220px]">
              Assistant personnel d’Adrien · Voix masculine professionnelle
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {isConnected ? (
            <>
              <button
                type="button"
                onClick={onToggleMute}
                className={`inline-flex items-center gap-2 px-3.5 py-2.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#5B3E8E] ${
                  isMuted
                    ? 'bg-[#F3EFFA] text-[#5B3E8E] border-[#5B3E8E]/30'
                    : 'bg-white text-[#141715] border-[#E2E6E0] hover:bg-[#F2F4F1]'
                }`}
              >
                {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                <span>{isMuted ? 'Réactiver' : 'Muet'}</span>
              </button>

              <button
                type="button"
                onClick={onStopVoice}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-[#5B3E8E] hover:bg-[#4A3175] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#5B3E8E]"
              >
                <PhoneOff className="w-4 h-4" />
                <span>Terminer</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onStartVoice}
              disabled={isConnecting}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-[#1B5E4A] hover:bg-[#144738] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#1B5E4A]"
            >
              <Mic className="w-4 h-4" />
              <span>{isConnecting ? 'Connexion...' : 'Démarrer l’appel vocal'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Error Alert Banner */}
      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 px-5 py-3 bg-red-50 border-b border-red-200 text-xs text-red-900"
        >
          <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Transcript / Conversation Stream */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 bg-[#FAFBF9]/50 min-h-[220px] max-h-[300px]">
        {turns.length === 0 && !isSendingText ? (
          <div className="h-full flex flex-col justify-between gap-4 py-2">
            <div>
              <p className="text-xs font-medium text-[#525B55]">
                Interrogez Mehel sur le parcours d’Adrien, ses expériences CRM ou demandez-lui de rédiger un message dans l’une des 5 langues.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              {prompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onSendText(prompt)}
                  className="text-left text-xs text-[#141715] bg-white hover:bg-[#F3EFFA] hover:border-[#5B3E8E]/30 border border-[#E2E6E0] rounded-lg px-3.5 py-2.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#5B3E8E]"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {turns.map((turn) => (
              <div
                key={turn.id}
                className={`flex flex-col ${turn.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[11px] font-medium text-[#525B55] mb-1">
                  {turn.role === 'user' ? 'Vous' : 'Mehel'}
                  {' · '}
                  {turn.source === 'voice' ? 'Audio' : 'Écrit'}
                </span>
                <div
                  className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    turn.role === 'user'
                      ? 'bg-[#ECF4F0] text-[#141715] border border-[#1B5E4A]/15'
                      : 'bg-white text-[#141715] border border-[#E2E6E0]'
                  }`}
                >
                  {turn.text}
                </div>
              </div>
            ))}
            {isSendingText && (
              <div className="flex flex-col items-start">
                <span className="text-[11px] font-medium text-[#525B55] mb-1">Mehel</span>
                <div className="bg-white border border-[#E2E6E0] rounded-xl px-3.5 py-2.5 text-xs text-[#525B55]">
                  Rédaction en cours...
                </div>
              </div>
            )}
            <div ref={transcriptEndRef} />
          </>
        )}
      </div>

      {/* Bottom Text Input */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2.5 px-4 py-3 border-t border-[#E2E6E0] bg-white"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Écrire à Mehel (FR, EN, ES, PT, KO)..."
          aria-label="Message pour Mehel"
          className="flex-1 text-sm text-[#141715] placeholder:text-[#525B55]/70 bg-[#FAFBF9] border border-[#E2E6E0] rounded-lg px-3.5 py-2 focus:outline-none focus:border-[#5B3E8E]"
        />
        <button
          type="submit"
          disabled={!draft.trim() || isSendingText}
          aria-label="Envoyer le message"
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#1B5E4A] hover:bg-[#144738] disabled:opacity-40 text-white transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-[#1B5E4A]"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
