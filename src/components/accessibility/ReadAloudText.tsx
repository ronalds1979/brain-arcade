'use client';

import { useEffect, useMemo, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { useAccessibility } from '@/lib/accessibility/AccessibilityProvider';
import { isTtsSupported, speakText, stopSpeech } from '@/lib/accessibility/tts';
import { useI18n } from '@/lib/i18n/I18nProvider';

interface ReadAloudTextProps {
  text: string;
  autoPlay?: boolean;
  className?: string;
}

export function ReadAloudText({
  text,
  autoPlay = false,
  className = '',
}: ReadAloudTextProps) {
  const { prefs } = useAccessibility();
  const { locale, dict } = useI18n();
  const [speaking, setSpeaking] = useState(false);
  const [activeRange, setActiveRange] = useState<{ start: number; end: number } | null>(
    null
  );
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(isTtsSupported());
  }, []);

  const startSpeaking = () => {
    setActiveRange(null);
    const ok = speakText({
      text,
      locale,
      rate: prefs.ttsRate,
      onWordBoundary: (charIndex, charLength) => {
        // Expand boundary to full word when browser gives charLength = 1
        let end = charIndex + charLength;
        while (end < text.length && !/\s/.test(text[end])) {
          end += 1;
        }
        setActiveRange({ start: charIndex, end });
      },
      onEnd: () => {
        setSpeaking(false);
        setActiveRange(null);
      },
    });
    setSpeaking(ok);
  };

  useEffect(() => {
    stopSpeech();
    setSpeaking(false);
    setActiveRange(null);

    if (autoPlay && text.trim()) {
      const timer = setTimeout(() => {
        startSpeaking();
      }, 250);
      return () => {
        clearTimeout(timer);
        stopSpeech();
      };
    }

    return () => {
      stopSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, autoPlay, locale]);

  const renderedText = useMemo(() => {
    if (!speaking || !activeRange) return text;
    const before = text.slice(0, activeRange.start);
    const word = text.slice(activeRange.start, activeRange.end);
    const after = text.slice(activeRange.end);
    return (
      <>
        {before}
        <mark className="rounded bg-cyan-400 px-1 text-[#090b14]">{word}</mark>
        {after}
      </>
    );
  }, [activeRange, speaking, text]);

  return (
    <div className="space-y-3">
      <div className={className}>{renderedText}</div>

      {supported && (
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (speaking) {
                stopSpeech();
                setSpeaking(false);
                setActiveRange(null);
              } else {
                startSpeaking();
              }
            }}
            aria-label={dict.a11y.readAloudAria}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-xs sm:text-sm font-bold text-cyan-200 transition hover:bg-white/10"
          >
            {speaking ? (
              <>
                <Square className="h-4 w-4 fill-cyan-300 text-cyan-300" />
                <span>{dict.a11y.stopListeningBtn}</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 text-cyan-300" />
                <span>{dict.a11y.listenBtn}</span>
              </>
            )}
          </button>

          {speaking && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/40 bg-cyan-500/15 px-3 py-1.5 text-xs font-bold text-cyan-200">
              {dict.a11y.speakingCaptionsBadge}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
