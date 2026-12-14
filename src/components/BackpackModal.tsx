import React from 'react';
import { X, Backpack, Coins, Shirt, Footprints, Wand2, CupSoda, Flame, Utensils, HeartHandshake, Sparkles, Droplet } from 'lucide-react';
import { InventoryItem } from '../types';
import { useLanguage } from '../context/LanguageContext';
import { getLocalizedInventory } from '../data/chaptersData';
import { soundManager } from '../utils/audio';

interface BackpackModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: InventoryItem[];
  coins: number;
}

const getItemIcon = (iconName: string) => {
  switch (iconName) {
    case 'Coins': return <Coins className="w-5 h-5 text-amber-500" />;
    case 'Shirt': return <Shirt className="w-5 h-5 text-sky-500" />;
    case 'Footprints': return <Footprints className="w-5 h-5 text-amber-700" />;
    case 'Wand2': return <Wand2 className="w-5 h-5 text-indigo-500" />;
    case 'CupSoda': return <CupSoda className="w-5 h-5 text-sky-500" />;
    case 'Flame': return <Flame className="w-5 h-5 text-orange-500" />;
    case 'Utensils': return <Utensils className="w-5 h-5 text-emerald-500" />;
    case 'HeartHandshake': return <HeartHandshake className="w-5 h-5 text-rose-500" />;
    case 'Droplet': return <Droplet className="w-5 h-5 text-blue-500" />;
    default: return <Sparkles className="w-5 h-5 text-amber-400" />;
  }
};

export const BackpackModal: React.FC<BackpackModalProps> = ({ isOpen, onClose, items, coins }) => {
  const { language, t } = useLanguage();

  if (!isOpen) return null;

  const localizedItems = getLocalizedInventory(language).map(locItem => {
    const userItem = items.find(i => i.id === locItem.id);
    return {
      ...locItem,
      quantity: userItem ? userItem.quantity : locItem.quantity
    };
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      <div className="bg-white border border-slate-200 rounded-3xl max-w-lg w-full shadow-2xl p-5 sm:p-6 text-slate-800 relative">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 border border-blue-200 rounded-2xl flex items-center justify-center shadow-xs">
              <Backpack className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 font-heading">{t('backpackTitle', 'תרמיל המסע')}</h2>
              <p className="text-xs text-slate-500 font-medium">{t('backpackSubTitle', 'ציוד וחפצים שנאספו בדרך לירושלים')}</p>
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

        {/* Coin Balance Highlight */}
        <div className="bg-amber-50/60 border border-amber-200 p-4 rounded-2xl mb-4 flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center text-amber-700">
              <Coins className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] text-amber-900 font-bold block">{t('maaserPurse', 'ארנק מעשר שני')}</span>
              <span className="text-base font-black text-amber-950">{coins} {t('silverCoins', 'מטבעות כסף')}</span>
            </div>
          </div>
          <span className="text-xs bg-amber-200/80 text-amber-900 border border-amber-300 px-3 py-1 rounded-xl font-bold">
            {t('holyRedemption', 'פדיון קודש')}
          </span>
        </div>

        {/* Items Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto pl-1">
          {localizedItems.map((item) => (
            <div
              key={item.id}
              className="bg-slate-50/60 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-3 flex items-start gap-3 transition-all shadow-xs"
            >
              <div className="p-2 bg-white rounded-xl border border-slate-200 flex-shrink-0 shadow-xs">
                {getItemIcon(item.icon)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1 mb-0.5">
                  <h3 className="font-bold text-sm text-slate-900 truncate">{item.name}</h3>
                  <span className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded-md font-extrabold">
                    x{item.quantity}
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium leading-relaxed">{item.description}</p>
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
            {t('closeBackpack', 'סגור תרמיל')}
          </button>
        </div>

      </div>
    </div>
  );
};
