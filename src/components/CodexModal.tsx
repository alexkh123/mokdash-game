import React, { useState } from 'react';
import { X, BookOpen, Lock, Sparkles, CheckCircle2, Coins, Flame, Utensils, HeartHandshake, Music, Waves, Search, Trees, Droplet, Hand } from 'lucide-react';
import { HalachaTerm } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedHalachaTerms } from '../data/halachaCodex';
import { soundManager } from '../utils/audio';

interface CodexModalProps {
  isOpen: boolean;
  onClose: () => void;
  codex: HalachaTerm[];
}

const getTermIcon = (iconName: string) => {
  switch (iconName) {
    case 'Coins': return <Coins className="w-4 h-4 text-amber-500" />;
    case 'Flame': return <Flame className="w-4 h-4 text-orange-500" />;
    case 'Utensils': return <Utensils className="w-4 h-4 text-emerald-500" />;
    case 'HeartHandshake': return <HeartHandshake className="w-4 h-4 text-rose-500" />;
    case 'Music': return <Music className="w-4 h-4 text-sky-500" />;
    case 'Waves': return <Waves className="w-4 h-4 text-cyan-500" />;
    case 'Search': return <Search className="w-4 h-4 text-amber-500" />;
    case 'Trees': return <Trees className="w-4 h-4 text-emerald-500" />;
    case 'Droplet': return <Droplet className="w-4 h-4 text-blue-500" />;
    case 'Hand': return <Hand className="w-4 h-4 text-indigo-500" />;
    default: return <Sparkles className="w-4 h-4 text-amber-400" />;
  }
};

export const CodexModal: React.FC<CodexModalProps> = ({ isOpen, onClose, codex }) => {
  const { language, t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTermId, setSelectedTermId] = useState<string | null>(null);

  if (!isOpen) return null;

  const localizedCodex = getLocalizedHalachaTerms(language).map(term => {
    const orig = codex.find(c => c.id === term.id);
    return {
      ...term,
      unlocked: orig ? orig.unlocked : term.unlocked
    };
  });

  const categories = [
    { id: 'all', label: t('all', 'הכל') },
    { id: 'pilgrimage', label: t('categoryPilgrimage', 'מצוות העלייה') },
    { id: 'sacrifices', label: t('categorySacrifices', 'קורבנות') },
    { id: 'purity', label: t('categoryPurity', 'טהרה') },
    { id: 'temple', label: t('categoryTemple', 'המקדש') },
  ];

  const filteredCodex = localizedCodex.filter((item) => {
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'pilgrimage') return item.category.includes('העלייה') || item.category.includes('Pilgrimage') || item.category.includes('Паломничества') || item.category.includes('Peregrinación') || item.category.includes('Pèlerinage');
    if (selectedCategory === 'sacrifices') return item.category.includes('קורבנות') || item.category.includes('Sacrifices') || item.category.includes('Жертвоприношения') || item.category.includes('Sacrificios');
    if (selectedCategory === 'purity') return item.category.includes('טהרה') || item.category.includes('Purity') || item.category.includes('Очищение') || item.category.includes('Pureza') || item.category.includes('Pureté');
    if (selectedCategory === 'temple') return item.category.includes('המקדש') || item.category.includes('Temple') || item.category.includes('Храм') || item.category.includes('Templo');
    return true;
  });

  const activeTerm = localizedCodex.find(t => t.id === selectedTermId) || filteredCodex.find(t => t.unlocked) || localizedCodex[0];

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 animate-fadeIn">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden text-slate-800">
        
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-200 p-4 sm:p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 border border-blue-200 rounded-2xl flex items-center justify-center shadow-xs">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 font-heading">{t('codexTitle', 'ספר ההלכות (קודקס)')}</h2>
              <p className="text-xs text-slate-500 font-medium">{t('codexSubTitle', 'אנציקלופדיית בית המקדש ומצוות העלייה לרגל')}</p>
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

        {/* Categories Bar */}
        <div className="bg-white border-b border-slate-100 p-2.5 px-4 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                soundManager.playClick();
                setSelectedCategory(cat.id);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                  : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Content Area: Split View */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          
          {/* Terms List */}
          <div className="md:col-span-5 border-b md:border-b-0 md:border-l border-slate-200 overflow-y-auto p-3 space-y-2 max-h-56 md:max-h-none bg-slate-50/50">
            {filteredCodex.map((item) => {
              const isSelected = activeTerm?.id === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    soundManager.playClick();
                    setSelectedTermId(item.id);
                  }}
                  className={`w-full text-right p-3 rounded-2xl border transition-all flex items-start gap-3 ${
                    isSelected
                      ? 'bg-blue-50/80 border-blue-400 shadow-xs text-blue-950'
                      : item.unlocked
                      ? 'bg-white hover:bg-slate-50 border-slate-200 shadow-xs text-slate-800'
                      : 'bg-slate-100 border-slate-200 opacity-60'
                  }`}
                >
                  <div className={`p-2 rounded-xl border flex-shrink-0 ${
                    item.unlocked ? 'bg-slate-50 border-slate-200' : 'bg-slate-200 border-slate-300'
                  }`}>
                    {item.unlocked ? getTermIcon(item.icon) : <Lock className="w-4 h-4 text-slate-400" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1 mb-0.5">
                      <span className="font-bold text-sm text-slate-900 truncate">{item.term}</span>
                      {item.unlocked ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                      ) : (
                        <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-bold">{t('locked', 'נעול')}</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 font-medium truncate">{item.hebrewTitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Details View */}
          <div className="md:col-span-7 p-5 sm:p-6 overflow-y-auto flex flex-col justify-between bg-white">
            {activeTerm ? (
              <div className="space-y-4">
                
                {/* Status Badge */}
                <div className="flex items-center justify-between">
                  <span className="text-xs bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-xl font-bold">
                    {t('category', 'קטגוריה')}: {activeTerm.category}
                  </span>
                  {activeTerm.unlocked ? (
                    <span className="text-xs bg-emerald-50 text-emerald-800 px-3 py-1 rounded-xl border border-emerald-200 flex items-center gap-1 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      {t('termUnlockedMsg', 'מושג נלמד במשחק')}
                    </span>
                  ) : (
                    <span className="text-xs bg-slate-100 text-slate-600 px-3 py-1 rounded-xl border border-slate-200 flex items-center gap-1 font-bold">
                      <Lock className="w-3.5 h-3.5" />
                      {t('termLockedMsg', 'ייפתח במהלך הפרקים')}
                    </span>
                  )}
                </div>

                {/* Concept Title */}
                <div>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-heading mb-0.5">
                    {activeTerm.term}
                  </h3>
                  <p className="text-xs sm:text-sm font-semibold text-slate-500">{activeTerm.hebrewTitle}</p>
                </div>

                {/* Description */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm leading-relaxed text-slate-700 font-medium">
                  {activeTerm.fullDesc}
                </div>

                {/* Source Text / Verse */}
                {activeTerm.sourceText && (
                  <div className="bg-purple-50/50 border-r-4 border-purple-500 rounded-xl p-3 text-xs text-purple-950 font-serif-hebrew italic leading-relaxed font-bold">
                    {activeTerm.sourceText}
                  </div>
                )}

              </div>
            ) : (
              <div className="text-center py-12 text-slate-400 font-bold">
                {t('selectTermPrompt', 'בחר מושג מהרשימה לצפייה בפרטים')}
              </div>
            )}

            <div className="mt-6 pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => {
                  soundManager.playClick();
                  onClose();
                }}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl shadow-xs transition-all active:scale-95 text-xs"
              >
                {t('closeCodex', 'סגור ספר')}
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
