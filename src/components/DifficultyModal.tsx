import React from 'react';
import { X, CheckCircle, Sparkles, BookOpen, Crown, Baby } from 'lucide-react';
import { useDifficulty, TorahDifficulty, DIFFICULTY_CONFIGS } from '../context/DifficultyContext';
import { useLanguage } from '../context/LanguageContext';
import { soundManager } from '../utils/audio';

interface DifficultyModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DifficultyModal: React.FC<DifficultyModalProps> = ({ isOpen, onClose }) => {
  const { difficulty, setDifficulty } = useDifficulty();
  const { language, t } = useLanguage();

  if (!isOpen) return null;

  const levels: TorahDifficulty[] = ['beginner', 'scholar', 'mishna'];

  const handleSelect = (level: TorahDifficulty) => {
    soundManager.playSuccess();
    setDifficulty(level);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn">
      <div 
        className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Banner */}
        <div className="bg-slate-50 border-b border-slate-200 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 border border-blue-200 flex items-center justify-center text-xl font-black shadow-xs">
              👑
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 font-heading tracking-tight">
                {language === 'he' ? 'בחר רמת קושי תורנית' : t('selectDifficulty', 'Select Torah Difficulty')}
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                {language === 'he' ? 'התאם את המשחק לרמת הידע: מילדים ועד בקיאים במשנה!' : 'Customize challenge from kids to Mishna scholars'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Level Cards List */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-3">
          {levels.map((levelKey) => {
            const cfg = DIFFICULTY_CONFIGS[levelKey];
            const isSelected = difficulty === levelKey;

            return (
              <div
                key={levelKey}
                onClick={() => handleSelect(levelKey)}
                className={`relative rounded-2xl border p-4 sm:p-5 cursor-pointer transition-all duration-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50/40 shadow-xs ring-1 ring-blue-500'
                    : 'border-slate-200 bg-white hover:bg-slate-50/80 hover:border-slate-300 shadow-xs'
                }`}
              >
                {/* Left details */}
                <div className="flex items-start gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-2xl shrink-0 shadow-xs">
                    {cfg.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="text-base sm:text-lg font-black text-slate-900 font-heading">
                        {cfg.hebrewTitle}
                      </h3>
                      {levelKey === 'beginner' && (
                        <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Baby className="w-3 h-3" /> הכי קל לילדים
                        </span>
                      )}
                      {levelKey === 'scholar' && (
                        <span className="text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <BookOpen className="w-3 h-3" /> רמה מומלצת
                        </span>
                      )}
                      {levelKey === 'mishna' && (
                        <span className="text-[11px] font-bold bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <Crown className="w-3 h-3 text-purple-700" /> דורש ידע במשנה!
                        </span>
                      )}
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 font-bold mb-1">
                      {cfg.hebrewSubtitle}
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed max-w-md">
                      {cfg.hebrewDescription}
                    </p>

                    {/* Features list pills */}
                    <div className="flex items-center gap-2 mt-2 flex-wrap">
                      {cfg.hasVisualHints && (
                        <span className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded-md">
                          ✨ רמזים מאוירים
                        </span>
                      )}
                      {cfg.hasMishnaCitations && (
                        <span className="text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200 px-2 py-0.5 rounded-md">
                          📜 ציטוטי משנה ומקורות
                        </span>
                      )}
                      <span className="text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md">
                        ⭐ כוכבי חכמה: x{cfg.scoreMultiplier}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Selection indicator & Action */}
                <div className="sm:self-center shrink-0 w-full sm:w-auto flex justify-end">
                  {isSelected ? (
                    <div className="flex items-center gap-1.5 bg-blue-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-bold shadow-xs">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span>רמה נוכחית</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs px-3.5 py-1.5 rounded-xl border border-slate-200 transition-all shadow-xs active:scale-95"
                    >
                      בחר רמה זו
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer info */}
        <div className="bg-slate-50 border-t border-slate-200 p-4 text-center text-xs font-medium text-slate-600 flex items-center justify-between flex-wrap gap-2">
          <span className="flex items-center gap-1 text-slate-500">
            <Sparkles className="w-4 h-4 text-amber-500" />
            ניתן להחליף רמת קושי בכל שלב במהלך המשחק דרך התפריט העליון!
          </span>
          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="bg-slate-800 hover:bg-slate-900 text-white px-4 py-1.5 rounded-xl font-bold text-xs transition-all active:scale-95"
          >
            אישור וסגירה
          </button>
        </div>
      </div>
    </div>
  );
};
