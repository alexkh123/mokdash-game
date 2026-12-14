import React from 'react';
import { X, BookOpen, Sparkles, CheckCircle2, Bookmark } from 'lucide-react';
import { MISHNA_SOURCES, MishnaEntry } from '../data/mishnaData';
import { useLanguage } from '../context/LanguageContext';
import { soundManager } from '../utils/audio';

interface MishnaStudyModalProps {
  isOpen: boolean;
  onClose: () => void;
  mishnaId: string | null;
  chapterId: number;
}

export const MishnaStudyModal: React.FC<MishnaStudyModalProps> = ({
  isOpen,
  onClose,
  mishnaId,
  chapterId,
}) => {
  const { language } = useLanguage();

  if (!isOpen || !mishnaId) return null;

  const entry: MishnaEntry | undefined = MISHNA_SOURCES[mishnaId];

  if (!entry) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fadeIn">
      <div
        className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-200 p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 border border-purple-200 flex items-center justify-center text-xl shadow-xs">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold bg-purple-100 text-purple-800 px-2 py-0.5 rounded-full">
                  {entry.order} &bull; מסכת {entry.tractate}
                </span>
                <span className="text-[11px] font-bold bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                  פרק {entry.chapter} משנה {entry.mishna}
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 font-heading tracking-tight mt-0.5">
                לימוד מקור המשנה: {entry.tractate} פרק {entry.chapter}
              </h2>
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

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5">
          {/* Mishna Text Box */}
          <div className="bg-purple-50/50 border border-purple-200/80 p-5 rounded-2xl shadow-xs">
            <div className="flex items-center gap-1.5 text-purple-900 font-extrabold text-xs mb-2">
              <Bookmark className="w-4 h-4 text-purple-700" />
              <span>לשון המשנה המקורית:</span>
            </div>
            <p className="font-serif-hebrew text-lg sm:text-xl leading-relaxed text-purple-950 font-bold tracking-wide">
              &ldquo;{entry.textHebrew}&rdquo;
            </p>
          </div>

          {/* Explanation */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
              ביאור המשנה בלשון בהירה:
            </h4>
            <div className="bg-slate-50 border border-slate-200/80 p-4 rounded-2xl text-slate-700 font-medium text-sm sm:text-base leading-relaxed">
              {entry.explanationHebrew}
            </div>
          </div>

          {/* Connection to Game / Mission */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              כיצד ההלכה באה לידי ביטוי במשימה?
            </h4>
            <div className="bg-blue-50/50 border border-blue-200/80 p-4 rounded-2xl text-blue-950 font-semibold text-xs sm:text-sm leading-relaxed">
              {entry.connectionToGame}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 border-t border-slate-200 p-4 flex items-center justify-between">
          <div className="text-xs text-slate-500 font-semibold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>הבנת המשנה תעזור לך לפתור את האתגרים בהצלחה!</span>
          </div>
          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all active:scale-95 shadow-xs"
          >
            הבנתי, חזרה למשחק
          </button>
        </div>
      </div>
    </div>
  );
};
