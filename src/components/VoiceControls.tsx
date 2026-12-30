import React from 'react';
import { Pause, Play, Square, Volume2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const ListenButton: React.FC<{
  id: string;
  title: string;
  text: string;
  label?: string;
  className?: string;
}> = ({ id, title, text, label, className = '' }) => {
  const { voice, speakText, pauseVoice, resumeVoice, t } = useApp();
  const isCurrent = voice.activeId === id;
  const isPlayingCurrent = isCurrent && voice.isPlaying;
  const isPausedCurrent = isCurrent && voice.isPaused;

  const handleClick = () => {
    if (isPlayingCurrent) {
      pauseVoice();
    } else if (isPausedCurrent) {
      resumeVoice();
    } else {
      speakText(id, title, text);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
        isPlayingCurrent
          ? 'bg-[#287C91] text-[#F7FBFA]'
          : 'bg-[#DCEFEB] text-[#263F46] hover:bg-[#C8DFDD]'
      } ${className}`}
      aria-label={isPlayingCurrent ? `${t.actions.pause} ${title}` : `${t.actions.listen}: ${title}`}
    >
      {isPlayingCurrent ? (
        <Pause className="w-3.5 h-3.5 shrink-0" />
      ) : (
        <Volume2
          className={`w-3.5 h-3.5 shrink-0 ${
            isPlayingCurrent ? 'text-[#F7FBFA]' : 'text-[#287C91]'
          }`}
        />
      )}
      <span>
        {isPlayingCurrent ? t.actions.pause : isPausedCurrent ? t.actions.resume : (label ?? t.actions.listen)}
      </span>
    </button>
  );
};

export const ActiveVoiceBar: React.FC = () => {
  const { voice, pauseVoice, resumeVoice, stopVoice, t, language } = useApp();

  if (!voice.activeId && !voice.notice) return null;
  if (!voice.isPlaying && !voice.isPaused && !voice.notice) return null;

  const readPercent =
    voice.text.length > 0
      ? Math.min(100, Math.round((voice.progressChar / voice.text.length) * 100))
      : 0;

  // Compute brief highlighted snippet around active reading character
  const start = Math.max(0, voice.progressChar - 18);
  const snippetBefore = voice.text.slice(start, voice.progressChar);
  const snippetAfter = voice.text.slice(voice.progressChar, voice.progressChar + 90);

  return (
    <div
      role="region"
      aria-label={t.voice.languageLabel}
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:w-[400px] z-50 bg-[#F7FBFA] border border-[#287C91]/40 rounded-xl shadow-lg p-4"
    >
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-xs text-[#287C91] font-medium">
            <span>{voice.isPaused ? t.voice.paused : t.voice.reading}</span>
            <span aria-hidden="true">·</span>
            <span>{language === 'hi' ? 'हिंदी' : 'English'}</span>
          </div>
          <p className="text-sm font-semibold text-[#263F46] truncate mt-0.5">{voice.title}</p>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {voice.isSupported && (voice.isPlaying || voice.isPaused) && (
            <button
              type="button"
              onClick={voice.isPlaying ? pauseVoice : resumeVoice}
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-[#DCEFEB] text-[#263F46] hover:bg-[#C8DFDD] cursor-pointer"
              aria-label={voice.isPlaying ? t.actions.pause : t.actions.resume}
            >
              {voice.isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
          )}
          <button
            type="button"
            onClick={stopVoice}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg bg-[#F7FBFA] border border-[#C8DFDD] text-[#263F46] hover:bg-[#DCEFEB] cursor-pointer"
            aria-label={t.actions.stop}
          >
            <Square className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {voice.text && voice.isSupported && (
        <p className="text-xs text-[#4C6870] line-clamp-2 leading-relaxed mb-2">
          <span>{start > 0 ? '…' : ''}{snippetBefore}</span>
          <span className="bg-[#DCEFEB] text-[#263F46] px-0.5 rounded">{snippetAfter}</span>
          <span>{voice.progressChar + 90 < voice.text.length ? '…' : ''}</span>
        </p>
      )}

      {voice.isSupported && (voice.isPlaying || voice.isPaused) && (
        <div className="h-1 w-full bg-[#DCEFEB] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#287C91] transition-all duration-200"
            style={{ width: `${Math.max(4, readPercent)}%` }}
          />
        </div>
      )}

      {voice.notice && (
        <p className="mt-2 text-xs text-[#9A5F24] leading-relaxed">{voice.notice}</p>
      )}
    </div>
  );
};
