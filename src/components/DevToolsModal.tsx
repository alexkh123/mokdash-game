import React, { useState } from 'react';
import { ChapterId } from '../types';
import { getLocalizedChapters } from '../data/chaptersData';
import { soundManager } from '../utils/audio';
import { Wrench, CheckCircle, Sparkles, Coins, FastForward, Award, BookOpen, RefreshCw, X, Play, Lock, KeyRound } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

interface DevToolsModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentChapter: ChapterId;
  onSelectChapter: (id: ChapterId) => void;
  onCompleteCurrentChapter: () => void;
  onCompleteAllGame: () => void;
  onAddCoins: (amount: number) => void;
  onAddStars: (amount: number) => void;
  onUnlockAllCodex: () => void;
  onUnlockAllBadges: () => void;
  onResetGame: () => void;
}

export const DevToolsModal: React.FC<DevToolsModalProps> = ({
  isOpen,
  onClose,
  currentChapter,
  onSelectChapter,
  onCompleteCurrentChapter,
  onCompleteAllGame,
  onAddCoins,
  onAddStars,
  onUnlockAllCodex,
  onUnlockAllBadges,
  onResetGame,
}) => {
  const { language, t } = useLanguage();
  const chaptersMeta = getLocalizedChapters(language);
  const [passwordInput, setPasswordInput] = useState<string>('');
  const [isUnlocked, setIsUnlocked] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  if (!isOpen) return null;

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput.trim() === 'אנימפתח') {
      soundManager.playSuccess();
      setIsUnlocked(true);
      setErrorMessage('');
    } else {
      soundManager.playClick();
      setErrorMessage('סיסמה שגויה! הגישה מורשית למפתחים בלבד.');
    }
  };

  const handleCloseModal = () => {
    soundManager.playClick();
    setPasswordInput('');
    setErrorMessage('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-fadeIn">
      <div className="bg-white border border-slate-200 rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col text-slate-800">
        
        {/* Modal Header */}
        <div className="bg-slate-50 p-4 sm:p-5 border-b border-slate-200 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-800 rounded-2xl flex items-center justify-center text-white shadow-xs">
              <Wrench className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 font-heading">
                {t('devToolsTitle', 'סרגל פיתוח ובדיקת המשחק (Dev Mode)')}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {isUnlocked ? t('devToolsSubTitle', 'מעבר חופשי בין שלבים, דילוג על משימות ובדיקת רכיבים') : t('devToolsLocked', 'נעול - נדרשת סיסמת מפתח')}
              </p>
            </div>
          </div>

          <button
            onClick={handleCloseModal}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center font-bold transition-all"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* PASSWORD GATE IF NOT UNLOCKED */}
        {!isUnlocked ? (
          <div className="p-6 sm:p-8 space-y-6 text-center my-auto">
            <div className="w-14 h-14 bg-slate-100 border border-slate-200 rounded-2xl flex items-center justify-center mx-auto text-slate-700 shadow-xs">
              <Lock className="w-7 h-7 text-slate-700" />
            </div>

            <div>
              <h4 className="text-lg font-black text-slate-900 font-heading mb-1">
                {t('passwordPrompt', 'גישה למצב פיתוח מוגנת בסיסמה')}
              </h4>
              <p className="text-xs text-slate-500 font-medium">
                {t('passwordSub', 'אנא הכנס את סיסמת המפתח כדי לפתוח את כלי הפיתוח והבדיקות.')}
              </p>
            </div>

            <form onSubmit={handlePasswordSubmit} className="max-w-xs mx-auto space-y-3">
              <div className="relative">
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    setErrorMessage('');
                  }}
                  placeholder={t('passwordPlaceholder', 'הכנס סיסמא...')}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 font-bold text-center text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-inner"
                  autoFocus
                />
                <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-3.5" />
              </div>

              {errorMessage && (
                <p className="text-xs font-bold text-rose-700 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
                  {errorMessage}
                </p>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow-xs transition-all active:scale-98"
              >
                {t('enterDevBar', 'כניסה לסרגל פיתוח 🔑')}
              </button>
            </form>
          </div>
        ) : (
          <div className="p-5 sm:p-6 space-y-6">
            
            {/* SECTION 1: CHAPTER JUMP BUTTONS */}
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5 border-b border-slate-100 pb-1">
                <FastForward className="w-3.5 h-3.5 text-blue-600" /> {t('jumpChapters', 'דילוג ומעבר ישיר בין הפרקים')}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {chaptersMeta.map((meta) => {
                  const isCurrent = meta.id === currentChapter;
                  return (
                    <button
                      key={meta.id}
                      onClick={() => {
                        soundManager.playClick();
                        onSelectChapter(meta.id);
                      }}
                      className={`p-3 rounded-2xl border text-right transition-all flex items-center justify-between ${
                        isCurrent
                          ? 'bg-blue-50/80 text-blue-900 border-blue-400 font-bold shadow-xs'
                          : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-black ${
                          isCurrent ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {meta.id}
                        </span>
                        <div>
                          <span className="text-xs font-bold block leading-tight">{meta.title}</span>
                          <span className="text-[10px] text-slate-400 block">
                            📍 {meta.locationName}
                          </span>
                        </div>
                      </div>

                      <Play className={`w-3.5 h-3.5 ${isCurrent ? 'text-blue-600' : 'text-slate-400'}`} />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SECTION 2: TASK COMPLETION ACTIONS */}
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5 border-b border-slate-100 pb-1">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> {t('skipTasks', 'דילוג על משימות ופתיחת שלבים')}
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  onClick={() => {
                    soundManager.playSuccess();
                    onCompleteCurrentChapter();
                  }}
                  className="p-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs transition-all flex items-center gap-2 shadow-xs active:scale-98"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-100" />
                  <span>{t('completeChapterTasks', 'השלם משימות פרק')} {currentChapter} {t('completeAndOpenNext', 'ופתח את הבא')}</span>
                </button>

                <button
                  onClick={() => {
                    soundManager.playTrumpetFanfare();
                    onCompleteAllGame();
                  }}
                  className="p-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-xs transition-all flex items-center gap-2 shadow-xs active:scale-98"
                >
                  <Award className="w-4 h-4 text-amber-100" />
                  <span>{t('completeAllGame', 'השלם את כל 6 הפרקים (חגיגת ניצחון)')}</span>
                </button>
              </div>
            </div>

            {/* SECTION 3: RESOURCE MODIFIERS & CODEX/BADGES */}
            <div>
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2.5 flex items-center gap-1.5 border-b border-slate-100 pb-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" /> {t('resourcesAndCodex', 'משאבים וספר ההלכות')}
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <button
                  onClick={() => {
                    soundManager.playCoin();
                    onAddCoins(100);
                  }}
                  className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl font-bold text-xs transition-all flex flex-col items-center gap-1 text-center shadow-xs"
                >
                  <Coins className="w-4 h-4 text-amber-500" />
                  <span>{t('add100Coins', '+100 מטבעות')}</span>
                </button>

                <button
                  onClick={() => {
                    soundManager.playCoin();
                    onAddStars(100);
                  }}
                  className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl font-bold text-xs transition-all flex flex-col items-center gap-1 text-center shadow-xs"
                >
                  <Sparkles className="w-4 h-4 text-blue-500" />
                  <span>{t('add100Stars', '+100 כוכבים')}</span>
                </button>

                <button
                  onClick={() => {
                    soundManager.playSuccess();
                    onUnlockAllCodex();
                  }}
                  className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl font-bold text-xs transition-all flex flex-col items-center gap-1 text-center shadow-xs"
                >
                  <BookOpen className="w-4 h-4 text-purple-600" />
                  <span>{t('unlockCodex', 'פתח ספר הלכות')}</span>
                </button>

                <button
                  onClick={() => {
                    soundManager.playSuccess();
                    onUnlockAllBadges();
                  }}
                  className="p-2.5 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl font-bold text-xs transition-all flex flex-col items-center gap-1 text-center shadow-xs"
                >
                  <Award className="w-4 h-4 text-amber-500" />
                  <span>{t('unlockBadges', 'פתח כל העיטורים')}</span>
                </button>
              </div>
            </div>

            {/* RESET GAME */}
            <div className="pt-2 border-t border-slate-100">
              <button
                onClick={() => {
                  soundManager.playClick();
                  onResetGame();
                }}
                className="w-full py-2.5 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2"
              >
                <RefreshCw className="w-4 h-4 text-rose-600" />
                <span>{t('resetGameProgress', 'אפס את כל התקדמות המשחק')}</span>
              </button>
            </div>

          </div>
        )}

        {/* Modal Footer */}
        <div className="bg-slate-50 p-4 border-t border-slate-200 text-center">
          <button
            onClick={handleCloseModal}
            className="px-6 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl font-bold text-xs transition-all"
          >
            {t('closeDev', 'סגור חלון פיתוח')}
          </button>
        </div>

      </div>
    </div>
  );
};
