import { Mic, PhoneOff } from 'lucide-react';
import { ADRIEN_PROFILE, LANGUAGE_OPTIONS } from './data/adrienProfile';
import { useMehelLive } from './hooks/useMehelLive';
import { MehelStudio } from './components/MehelStudio';
import { AdrienPortfolioSections } from './components/AdrienPortfolioSections';

export default function App() {
  const {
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
  } = useMehelLive();

  const activeLangMeta =
    LANGUAGE_OPTIONS.find((item) => item.code === language) ?? LANGUAGE_OPTIONS[0];
  const isConnected = connectionState === 'connected';
  const isConnecting = connectionState === 'connecting';

  const handlePrimaryHeaderAction = () => {
    const studioEl = document.getElementById('assistant');
    if (studioEl) {
      studioEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (isConnected) {
      stopVoiceSession();
    } else if (!isConnecting) {
      startVoiceSession();
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFBF9] text-[#141715]">
      {/* Top Bar: strict 3-zone contract */}
      <header className="sticky top-0 z-30 bg-[#FAFBF9]/95 backdrop-blur-sm border-b border-[#E2E6E0]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element brand wordmark */}
          <a
            href="#assistant"
            className="text-lg font-semibold tracking-tight text-[#141715] whitespace-nowrap shrink-0"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Mehel
          </a>

          {/* Zone 2: 4 single-line nav links */}
          <nav
            aria-label="Navigation principale"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525B55]"
          >
            <a
              href="#assistant"
              className="hover:text-[#141715] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Assistant
            </a>
            <a
              href="#parcours"
              className="hover:text-[#141715] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Parcours
            </a>
            <a
              href="#competences"
              className="hover:text-[#141715] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Compétences
            </a>
            <a
              href="#cv"
              className="hover:text-[#141715] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              CV
            </a>
          </nav>

          {/* Zone 3: 1 primary CTA button */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handlePrimaryHeaderAction}
              disabled={isConnecting}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 ${
                isConnected
                  ? 'bg-[#5B3E8E] hover:bg-[#4A3175] focus-visible:outline-[#5B3E8E]'
                  : 'bg-[#1B5E4A] hover:bg-[#144738] focus-visible:outline-[#1B5E4A]'
              }`}
            >
              {isConnected ? (
                <>
                  <PhoneOff className="w-3.5 h-3.5" />
                  <span>Terminer l’appel</span>
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5" />
                  <span>{isConnecting ? 'Connexion...' : 'Parler à Mehel'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* Hero Split */}
        <section id="assistant" className="max-w-6xl mx-auto px-6 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Left Column: Sober Editorial Introduction + Language Controls */}
            <div className="lg:col-span-5 flex flex-col justify-between gap-8 py-2">
              <div className="space-y-6">
                <p className="text-xs font-medium text-[#5B3E8E]">
                  Assistant personnel · {ADRIEN_PROFILE.fullName}
                </p>

                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-[#141715] leading-[1.12] text-balance">
                  Mehel, la voix professionnelle d’Adrien en cinq langues.
                </h1>

                <p className="text-[15px] text-[#525B55] leading-relaxed">
                  Je réponds à vos questions en temps réel sur le parcours Marketing 360°, CRM et
                  Business Development d’Adrien Bozon, en français, anglais, espagnol, portugais ou
                  coréen.
                </p>

                {/* Interactive Language Selector (segmented control) */}
                <div className="space-y-2.5 pt-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#141715]">Langue de conversation</span>
                    <span className="text-[#525B55]">{activeLangMeta.nativeLabel}</span>
                  </div>
                  <div
                    role="group"
                    aria-label="Choisir la langue de Mehel"
                    className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#F2F4F1] border border-[#E2E6E0] rounded-xl"
                  >
                    {LANGUAGE_OPTIONS.map((option) => {
                      const active = language === option.code;
                      return (
                        <button
                          key={option.code}
                          type="button"
                          onClick={() => setLanguage(option.code)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#5B3E8E] ${
                            active
                              ? 'bg-white text-[#5B3E8E] shadow-xs border border-[#E2E6E0]'
                              : 'text-[#525B55] hover:text-[#141715]'
                          }`}
                        >
                          {option.shortLabel}
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-xs text-[#525B55] pt-1">« {activeLangMeta.greetingHint} »</p>
                </div>
              </div>

              <div className="pt-6 border-t border-[#E2E6E0] space-y-2 text-xs text-[#525B55]">
                <div className="flex flex-wrap items-center gap-2 text-[#141715] font-medium">
                  <span>{ADRIEN_PROFILE.fullName}</span>
                  <span aria-hidden="true" className="text-[#525B55]">
                    ·
                  </span>
                  <span className="text-[#1B5E4A]">{ADRIEN_PROFILE.headline}</span>
                </div>
                <p>Alternance 24 mois dès septembre 2025 · ESCE Master International Consumer Marketing</p>
              </div>
            </div>

            {/* Right Column: Live Voice & Conversation Studio */}
            <div className="lg:col-span-7">
              <MehelStudio
                connectionState={connectionState}
                errorMsg={errorMsg}
                language={language}
                voices={voices}
                selectedVoice={selectedVoice}
                onSelectVoice={setSelectedVoice}
                isMuted={isMuted}
                onToggleMute={toggleMute}
                isModelSpeaking={isModelSpeaking}
                micLevel={micLevel}
                speakerLevel={speakerLevel}
                turns={turns}
                isSendingText={isSendingText}
                onStartVoice={startVoiceSession}
                onStopVoice={stopVoiceSession}
                onSendText={sendTextMessage}
                onClear={clearConversation}
              />
            </div>
          </div>
        </section>

        <AdrienPortfolioSections />
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#E2E6E0] bg-white">
        <div className="max-w-6xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#525B55]">
          <span>Mehel · Assistant personnel d’Adrien Bozon</span>
          <div className="flex items-center gap-4">
            <a href={`mailto:${ADRIEN_PROFILE.contact.email}`} className="hover:text-[#141715]">
              {ADRIEN_PROFILE.contact.email}
            </a>
            <span aria-hidden="true">·</span>
            <a href="tel:0628022184" className="hover:text-[#141715] tabular-nums">
              {ADRIEN_PROFILE.contact.phone}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
