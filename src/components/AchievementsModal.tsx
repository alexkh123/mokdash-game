import React from 'react';
import { X, Award, Sparkles, Coins, Music, Droplet, Music2, CheckCircle2, Lock } from 'lucide-react';
import { Badge } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedChapters } from '../data/chaptersData';
import { soundManager } from '../utils/audio';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  badges: Badge[];
  stars: number;
}

const getBadgeIcon = (iconName: string) => {
  switch (iconName) {
    case 'Coins': return <Coins className="w-5 h-5 text-amber-500" />;
    case 'Music': return <Music className="w-5 h-5 text-sky-500" />;
    case 'Sparkles': return <Sparkles className="w-5 h-5 text-amber-400" />;
    case 'Droplet': return <Droplet className="w-5 h-5 text-blue-500" />;
    case 'Music2': return <Music2 className="w-5 h-5 text-rose-500" />;
    case 'Award': return <Award className="w-5 h-5 text-amber-500 animate-pulse" />;
    default: return <Award className="w-5 h-5 text-amber-500" />;
  }
};

export const AchievementsModal: React.FC<AchievementsModalProps> = ({ isOpen, onClose, badges, stars }) => {
  const { language, t } = useLanguage();

  if (!isOpen) return null;

  const unlockedCount = badges.filter(b => b.unlocked).length;
  const localizedChapters = getLocalizedChapters(language);

  const localizedBadges = badges.map(badge => {
    const ch = localizedChapters.find(c => c.badgeAwarded.id === badge.id);
    if (!ch) return badge;
    return {
      ...badge,
      title: ch.badgeAwarded.title,
      description: ch.badgeAwarded.description,
    };
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-xl w-full shadow-2xl p-5 sm:p-6 text-slate-800 relative">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-50 text-amber-600 border border-amber-200 rounded-2xl flex items-center justify-center shadow-xs">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 font-heading">{t('badgesTitle', 'עיטורי והישגי המסע')}</h2>
              <p className="text-xs text-slate-500 font-medium">{t('badgesSubTitle', 'אותות כבוד על ביצוע מצוות העלייה לרגל')}</p>
            </div>
          </div>
          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Stats Summary Bar */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 flex items-center gap-3 shadow-xs">
            <div className="w-9 h-9 bg-white rounded-xl border border-slate-200 flex items-center justify-center shadow-xs text-amber-500">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] text-slate-500 font-bold block">{t('badgesUnlocked', 'עיטורים שהושגו')}</span>
              <span className="text-base font-black text-slate-900">{unlockedCount} / {badges.length}</span>
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 flex items-center gap-3 shadow-xs">
            <div className="w-9 h-9 bg-white rounded-xl border border-slate-200 flex items-center justify-center shadow-xs text-blue-500">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[11px] text-slate-500 font-bold block">{t('wisdomStars', 'כוכבי חכמה')}</span>
              <span className="text-base font-black text-slate-900">{stars} {t('starsCount', 'כוכבים')}</span>
            </div>
          </div>
        </div>

        {/* Badges Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-80 overflow-y-auto pl-1">
          {localizedBadges.map((badge) => (
            <div
              key={badge.id}
              className={`p-3.5 rounded-2xl border transition-all flex items-start gap-3 relative ${
                badge.unlocked
                  ? 'bg-white border-slate-200 shadow-xs'
                  : 'bg-slate-50 border-slate-200 opacity-60'
              }`}
            >
              <div className={`p-2 rounded-xl border flex-shrink-0 ${
                badge.unlocked ? 'bg-amber-50/60 border-amber-200 shadow-xs' : 'bg-slate-100 border-slate-200'
              }`}>
                {badge.unlocked ? getBadgeIcon(badge.icon) : <Lock className="w-5 h-5 text-slate-400" />}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <h3 className="font-bold text-sm text-slate-900 truncate">{badge.title}</h3>
                  {badge.unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />}
                </div>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">{badge.description}</p>
                {badge.unlockedChapter && (
                  <span className="inline-block mt-2 text-[10px] bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-md font-bold">
                    {t('chapterNumLabel', 'פרק')} {badge.unlockedChapter}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-4 pt-3 border-t border-slate-100 text-center">
          <button
            onClick={() => {
              soundManager.playClick();
              onClose();
            }}
            className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-sm rounded-xl shadow-xs transition-all active:scale-98"
          >
            {t('closeBadges', 'סגור')}
          </button>
        </div>

      </div>
    </div>
  );
};
