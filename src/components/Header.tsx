import React, { useState } from 'react';
import { Sparkles, Coins, Backpack, BookOpen, Award, Volume2, VolumeX, Wrench, Globe } from 'lucide-react';
import { ChapterId } from '../types';
import { getLocalizedChapters } from '../data/chaptersData';
import { soundManager } from '../utils/audio';
import { useLanguage, LANGUAGES } from '../context/LanguageContext';
import { useDifficulty } from '../context/DifficultyContext';

interface HeaderProps {
  currentChapter: ChapterId;
  maxUnlockedChapter?: ChapterId;
  stars: number;
  coins: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onOpenBackpack: () => void;
  onOpenCodex: () => void;
  onOpenBadges: () => void;
  onOpenDifficulty: () => void;
  onOpenDevTools: () => void;
  onSelectChapter: (id: ChapterId) => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentChapter,
  maxUnlockedChapter = 1,
  stars,
  coins,
  soundEnabled,
  onToggleSound,
  onOpenBackpack,
  onOpenCodex,
  onOpenBadges,
  onOpenDifficulty,
  onOpenDevTools,
  onSelectChapter,
}) => {
  const { language, setLanguage, t } = useLanguage();
  const { difficulty, config: diffConfig } = useDifficulty();
  const [showLangMenu, setShowLangMenu] = useState(false);

  const currentLangObj = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];
  const localizedChapters = getLocalizedChapters(language);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs px-3 py-2 md:px-6 md:py-3 transition-colors">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        
        {/* Title & Main Info */}
        <div className="flex items-center justify-between w-full md:w-auto gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 md:w-11 md:h-11 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-500 text-white flex items-center justify-center text-xl shadow-xs">
              ⭐
            </div>
            <div>
              <h1 className="text-lg md:text-xl font-black text-slate-900 tracking-tight font-heading leading-tight">
                {t('appTitle', 'המסע לבית המקדש')}
              </h1>
              <p className="text-xs text-slate-500 font-semibold hidden sm:block">
                {t('appSubTitle', 'חוויית עולים לרגל בבית המקדש השני')}
              </p>
            </div>
          </div>

          {/* Quick Stats on Mobile */}
          <div className="flex md:hidden items-center gap-2">
            <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200 text-slate-800 text-xs font-bold shadow-xs">
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              <span>{coins}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-50 px-2.5 py-1 rounded-xl border border-slate-200 text-slate-800 text-xs font-bold shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-blue-500" />
              <span>{stars}</span>
            </div>
          </div>
        </div>

        {/* Chapter Stepper */}
        <div className="flex items-center gap-1.5 md:gap-2 overflow-x-auto max-w-full py-1 no-scrollbar">
          {localizedChapters.map((meta) => {
            const isActive = meta.id === currentChapter;
            const isPassed = meta.id < currentChapter;
            const isUnlocked = meta.id <= maxUnlockedChapter;
            const canSelect = import.meta.env.DEV || isUnlocked;

            return (
              <button
                key={meta.id}
                disabled={!canSelect}
                onClick={() => {
                  if (!canSelect) return;
                  soundManager.playClick();
                  onSelectChapter(meta.id);
                }}
                className={`relative px-3 py-1.5 md:px-3.5 md:py-1.5 rounded-xl text-xs md:text-sm font-bold transition-all duration-200 flex items-center gap-2 whitespace-nowrap border ${
                  isActive
                    ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-200'
                    : isPassed
                    ? 'bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-200'
                    : canSelect
                    ? 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200 shadow-xs'
                    : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed opacity-60'
                }`}
                title={canSelect ? meta.title : `${meta.title} (${t('lockedChapter', 'נעול')})`}
              >
                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-black ${
                  isActive ? 'bg-white text-blue-600' : isPassed ? 'bg-blue-600 text-white' : canSelect ? 'bg-slate-100 text-slate-700' : 'bg-slate-200 text-slate-400'
                }`}>
                  {canSelect ? meta.id : '🔒'}
                </span>
                <span className="hidden lg:inline font-bold text-xs">{meta.subTitle}</span>
              </button>
            );
          })}
        </div>

        {/* Action Controls & Stats */}
        <div className="flex items-center gap-2">
          
          {/* Language Selector Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                soundManager.playClick();
                setShowLangMenu(!showLangMenu);
              }}
              className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 px-2.5 py-1.5 rounded-xl text-xs font-bold border border-slate-200 shadow-xs transition-all active:scale-95"
              title={t('selectLanguage', 'בחר שפה')}
            >
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <span>{currentLangObj.flag}</span>
              <span className="hidden md:inline font-bold uppercase">{currentLangObj.code}</span>
            </button>

            {showLangMenu && (
              <div className="absolute top-full left-0 mt-1 z-50 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden py-1 w-36 animate-fadeIn">
                <div className="px-3 py-1.5 text-[10px] font-black text-slate-400 uppercase border-b border-slate-100">
                  {t('selectLanguage', 'בחר שפה')}
                </div>
                {LANGUAGES.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      soundManager.playClick();
                      setLanguage(lang.code);
                      setShowLangMenu(false);
                    }}
                    className={`w-full px-3 py-1.5 text-right flex items-center justify-between text-xs font-bold transition-all ${
                      language === lang.code
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{lang.name}</span>
                    <span className="text-sm">{lang.flag}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Stats Desktop */}
          <div className="hidden md:flex items-center gap-3 bg-white px-3 py-1.5 rounded-xl border border-slate-200 shadow-xs">
            <div className="flex items-center gap-1.5 text-slate-800 font-extrabold text-sm" title={t('coins', 'מטבעות')}>
              <Coins className="w-4 h-4 text-amber-500" />
              <span>{coins}</span>
            </div>
            <div className="w-px h-4 bg-slate-200" />
            <div className="flex items-center gap-1.5 text-slate-800 font-extrabold text-sm" title={t('stars', 'כוכבי חכמה')}>
              <Sparkles className="w-4 h-4 text-blue-500" />
              <span>{stars}</span>
            </div>
          </div>

          {/* Torah Difficulty Selector Button */}
          <button
            onClick={() => {
              soundManager.playClick();
              onOpenDifficulty();
            }}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 px-2.5 py-1.5 md:px-3 md:py-1.5 rounded-xl text-xs md:text-sm font-bold border border-slate-200 shadow-xs transition-all active:scale-95"
            title={language === 'he' ? 'בחר רמת קושי תורנית' : 'Select Torah Difficulty'}
          >
            <span className="text-sm">{diffConfig.icon}</span>
            <span className="hidden sm:inline">
              {language === 'he' ? (
                difficulty === 'beginner' ? 'ילדים' : difficulty === 'scholar' ? 'למדן' : 'משנה'
              ) : (
                difficulty
              )}
            </span>
          </button>

          {/* Ledger / Codex Button */}
          <button
            onClick={() => {
              soundManager.playClick();
              onOpenCodex();
            }}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 px-2.5 py-1.5 md:px-3 md:py-1.5 rounded-xl text-xs md:text-sm font-bold border border-slate-200 shadow-xs transition-all active:scale-95"
            title={t('codex', 'ספר ההלכות')}
          >
            <BookOpen className="w-4 h-4 text-slate-600" />
            <span className="hidden sm:inline">{t('codex', 'ספר ההלכות')}</span>
          </button>

          {/* Backpack Button */}
          <button
            onClick={() => {
              soundManager.playClick();
              onOpenBackpack();
            }}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 px-2.5 py-1.5 md:px-3 md:py-1.5 rounded-xl text-xs md:text-sm font-bold border border-slate-200 shadow-xs transition-all active:scale-95"
            title={t('backpack', 'תרמיל מסע')}
          >
            <Backpack className="w-4 h-4 text-slate-600" />
            <span className="hidden sm:inline">{t('backpack', 'תרמיל')}</span>
          </button>

          {/* Badges Button */}
          <button
            onClick={() => {
              soundManager.playClick();
              onOpenBadges();
            }}
            className="flex items-center gap-1.5 bg-white hover:bg-slate-50 text-slate-700 px-2.5 py-1.5 md:px-3 md:py-1.5 rounded-xl text-xs md:text-sm font-bold border border-slate-200 shadow-xs transition-all active:scale-95"
            title={t('badges', 'אותות ועיטורים')}
          >
            <Award className="w-4 h-4 text-slate-600" />
            <span className="hidden sm:inline">{t('badges', 'עיטורים')}</span>
          </button>

          {/* Dev Mode Button */}
          {import.meta.env.DEV && (
            <button
              onClick={() => {
                soundManager.playClick();
                onOpenDevTools();
              }}
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white px-2.5 py-1.5 md:px-3 md:py-1.5 rounded-xl text-xs font-bold shadow-xs transition-all active:scale-95"
              title="מצב פיתוח ודילוג בין שלבים"
            >
              <Wrench className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">פיתוח</span>
            </button>
          )}

          {/* Audio Toggle */}
          <button
            onClick={() => {
              onToggleSound();
            }}
            className="p-1.5 bg-white hover:bg-slate-50 text-slate-700 rounded-xl border border-slate-200 transition-all active:scale-95 shadow-xs"
            title={soundEnabled ? 'השתק צלילים' : 'הפעל צלילים'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4 text-slate-600" /> : <VolumeX className="w-4 h-4 text-red-500" />}
          </button>

        </div>

      </div>
    </header>
  );
};
