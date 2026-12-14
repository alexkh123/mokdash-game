import { useState } from 'react';
import { ChapterId, InventoryItem, Badge, HalachaTerm } from './types';
import { getLocalizedChapters, INITIAL_INVENTORY } from './data/chaptersData';
import { HALACHA_TERMS } from './data/halachaCodex';
import { soundManager } from './utils/audio';
import { useLanguage } from './context/LanguageContext';
import { useDifficulty } from './context/DifficultyContext';

import { Header } from './components/Header';
import { VisualCanvas } from './components/VisualCanvas';
import { BackpackModal } from './components/BackpackModal';
import { CodexModal } from './components/CodexModal';
import { AchievementsModal } from './components/AchievementsModal';
import { DevToolsModal } from './components/DevToolsModal';
import { DifficultyModal } from './components/DifficultyModal';
import { MishnaStudyModal } from './components/MishnaStudyModal';
import { PriestCompanion } from './components/PriestCompanion';

import { Chapter1Home } from './components/Chapter1Home';
import { Chapter2Road } from './components/Chapter2Road';
import { Chapter3Jerusalem } from './components/Chapter3Jerusalem';
import { Chapter4TempleMount } from './components/Chapter4TempleMount';
import { Chapter5InnerCourtyard } from './components/Chapter5InnerCourtyard';
import { Chapter6SacrificeJoy } from './components/Chapter6SacrificeJoy';

const ALL_GAME_TASKS = [
  'c1_harvest', 'c1_scroll', 'c1_pack',
  'c2_song', 'c2_hospitality', 'c2_overlook',
  'c3_market', 'c3_inspection', 'c3_mikveh',
  'c4_shekel', 'c4_wood', 'c4_oil',
  'c5_orchestra', 'c5_altar_logs',
  'c6_semichah', 'c6_priest_service', 'c6_celebration',
];

const CHAPTER_TASKS_MAP: Record<ChapterId, string[]> = {
  1: ['c1_harvest', 'c1_scroll', 'c1_pack'],
  2: ['c2_song', 'c2_hospitality', 'c2_overlook'],
  3: ['c3_market', 'c3_inspection', 'c3_mikveh'],
  4: ['c4_shekel', 'c4_wood', 'c4_oil'],
  5: ['c5_orchestra', 'c5_altar_logs'],
  6: ['c6_semichah', 'c6_priest_service', 'c6_celebration'],
};

export default function App() {
  const { language, t } = useLanguage();
  const {
    isDifficultyModalOpen,
    openDifficultyModal,
    closeDifficultyModal,
    activeMishnaId,
    closeMishnaModal,
  } = useDifficulty();
  const chaptersMeta = getLocalizedChapters(language);

  const [currentChapter, setCurrentChapter] = useState<ChapterId>(1);
  const [maxUnlockedChapter, setMaxUnlockedChapter] = useState<ChapterId>(1);
  const [coins, setCoins] = useState<number>(0);
  const [stars, setStars] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);

  const [inventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [badges, setBadges] = useState<Badge[]>(
    chaptersMeta.map((meta) => meta.badgeAwarded)
  );
  const [codex, setCodex] = useState<HalachaTerm[]>(HALACHA_TERMS);

  const [completedTasks, setCompletedTasks] = useState<string[]>([]);
  const [isCelebrating, setIsCelebrating] = useState<boolean>(false);

  // Modals state
  const [isBackpackOpen, setIsBackpackOpen] = useState<boolean>(false);
  const [isCodexOpen, setIsCodexOpen] = useState<boolean>(false);
  const [isBadgesOpen, setIsBadgesOpen] = useState<boolean>(false);
  const [isDevToolsOpen, setIsDevToolsOpen] = useState<boolean>(false);

  // Audio Toggle
  const handleToggleSound = () => {
    const nextVal = !soundEnabled;
    setSoundEnabled(nextVal);
    soundManager.setEnabled(nextVal);
  };

  // Add Coins
  const handleAddCoins = (amount: number) => {
    setCoins((prev) => prev + amount);
  };

  // Deduct Coins
  const handleDeductCoins = (amount: number) => {
    setCoins((prev) => Math.max(0, prev - amount));
  };

  // Add Stars
  const handleAddStars = (amount: number) => {
    setStars((prev) => prev + amount);
  };

  // Mark Task Complete & Unlock related Codex terms / Badges
  const handleCompleteTask = (taskId: string) => {
    if (!completedTasks.includes(taskId)) {
      setCompletedTasks((prev) => [...prev, taskId]);

      // Unlock relevant Halacha terms
      setCodex((prev) =>
        prev.map((term) => {
          if (taskId === 'c1_harvest' && term.id === 'maaser_sheni') return { ...term, unlocked: true };
          if (taskId === 'c1_scroll' && ['olat_reiyah', 'shalmei_chagigah', 'shalmei_simcha'].includes(term.id)) return { ...term, unlocked: true };
          if (taskId === 'c2_song' && term.id === 'tefilat_haderech') return { ...term, unlocked: true };
          if (taskId === 'c3_inspection' && term.id === 'bedikat_mum') return { ...term, unlocked: true };
          if (taskId === 'c3_mikveh' && term.id === 'tahara_mikveh') return { ...term, unlocked: true };
          if (taskId === 'c4_wood' && term.id === 'lishkat_heetzim') return { ...term, unlocked: true };
          if (taskId === 'c4_oil' && term.id === 'lishkat_hashemanim') return { ...term, unlocked: true };
          if (taskId === 'c5_orchestra' && term.id === 'shirat_haleviim') return { ...term, unlocked: true };
          if (taskId === 'c6_semichah' && term.id === 'semichah') return { ...term, unlocked: true };
          if (taskId === 'c6_priest_service' && term.id === 'avodat_hakohanim') return { ...term, unlocked: true };
          return term;
        })
      );

      // Check if all tasks of current chapter are completed -> Unlock chapter badge!
      const currentMeta = chaptersMeta.find((m) => m.id === currentChapter);
      if (currentMeta) {
        const chapterTaskIds = currentMeta.tasks.map((t) => t.id);
        const allDone = chapterTaskIds.every((id) => id === taskId || completedTasks.includes(id));
        if (allDone) {
          setBadges((prev) =>
            prev.map((b) => (b.unlockedChapter === currentChapter ? { ...b, unlocked: true } : b))
          );
        }
      }
    }
  };

  const handleNextChapter = () => {
    if (currentChapter < 6) {
      const nextCh = (currentChapter + 1) as ChapterId;
      setCurrentChapter(nextCh);
      setMaxUnlockedChapter((prev) => Math.max(prev, nextCh) as ChapterId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Dev Tools Handlers
  const handleCompleteCurrentChapter = () => {
    const currentTaskIds = CHAPTER_TASKS_MAP[currentChapter] || [];
    setCompletedTasks((prev) => Array.from(new Set([...prev, ...currentTaskIds])));
    setBadges((prev) =>
      prev.map((b) => (b.unlockedChapter === currentChapter ? { ...b, unlocked: true } : b))
    );
    if (currentChapter < 6) {
      const nextCh = (currentChapter + 1) as ChapterId;
      setCurrentChapter(nextCh);
      setMaxUnlockedChapter((prev) => Math.max(prev, nextCh) as ChapterId);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      setIsCelebrating(true);
    }
  };

  const handleCompleteAllGame = () => {
    setCompletedTasks(ALL_GAME_TASKS);
    setBadges((prev) => prev.map((b) => ({ ...b, unlocked: true })));
    setCodex((prev) => prev.map((t) => ({ ...t, unlocked: true })));
    setMaxUnlockedChapter(6);
    setIsCelebrating(true);
  };

  const handleUnlockAllCodex = () => {
    setCodex((prev) => prev.map((t) => ({ ...t, unlocked: true })));
  };

  const handleUnlockAllBadges = () => {
    setBadges((prev) => prev.map((b) => ({ ...b, unlocked: true })));
  };

  const handleResetGame = () => {
    setCurrentChapter(1);
    setMaxUnlockedChapter(1);
    setCoins(0);
    setStars(0);
    setCompletedTasks([]);
    setIsCelebrating(false);
    setBadges(chaptersMeta.map((meta) => meta.badgeAwarded));
    setCodex(HALACHA_TERMS);
  };

  const currentMeta = chaptersMeta.find((m) => m.id === currentChapter)!;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans selection:bg-blue-500 selection:text-white">
      
      {/* Sticky Top Header */}
      <Header
        currentChapter={currentChapter}
        maxUnlockedChapter={maxUnlockedChapter}
        stars={stars}
        coins={coins}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onOpenBackpack={() => setIsBackpackOpen(true)}
        onOpenCodex={() => setIsCodexOpen(true)}
        onOpenBadges={() => setIsBadgesOpen(true)}
        onOpenDifficulty={() => openDifficultyModal()}
        onOpenDevTools={() => setIsDevToolsOpen(true)}
        onSelectChapter={(id) => {
          setCurrentChapter(id);
          setMaxUnlockedChapter((prev) => Math.max(prev, id) as ChapterId);
        }}
      />

      {/* Main Game Stage Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-3 sm:p-6 space-y-6">
        
        {/* Chapter Header Banner & Location Visual */}
        <div className="relative rounded-3xl border border-slate-200/90 shadow-md p-6 sm:p-8 min-h-[220px] flex flex-col justify-end overflow-hidden bg-white">
          
          {/* Animated Background Canvas Art */}
          <VisualCanvas chapterId={currentChapter} isCelebrating={isCelebrating} />

          {/* Foreground Overlay Content */}
          <div className="relative z-10 bg-white/95 backdrop-blur-md p-5 sm:p-6 rounded-2xl border border-slate-200 max-w-2xl shadow-md">
            <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm bg-blue-600 text-white font-black px-3.5 py-1 rounded-xl shadow-xs">
                  {currentMeta.title}
                </span>
                <span className="text-xs sm:text-sm text-amber-900 font-extrabold bg-amber-50 px-3 py-1 rounded-xl border border-amber-200">
                  📍 {currentMeta.locationName}
                </span>
              </div>
              
              {/* Quick Dev Mode Skip Button */}
              {import.meta.env.DEV && (
                <button
                  onClick={() => handleCompleteCurrentChapter()}
                  className="text-xs bg-slate-800 hover:bg-slate-900 text-white px-3 py-1.5 rounded-xl font-extrabold flex items-center gap-1 shadow-xs transition-all active:scale-95"
                  title={t('skipChapter')}
                >
                  <span>{t('skipChapter')}</span>
                </button>
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 font-heading mb-2 leading-tight">
              {currentMeta.subTitle}
            </h2>
            <p className="text-sm sm:text-base md:text-lg text-slate-600 font-medium leading-relaxed">
              {currentMeta.description}
            </p>
          </div>

        </div>

        {/* Master Pilgrim Completion Certificate Banner */}
        {isCelebrating && (
          <div className="bg-gradient-to-r from-amber-400 to-amber-500 p-6 rounded-3xl text-amber-950 text-center border border-amber-300 shadow-xl animate-fadeIn">
            <h3 className="text-2xl sm:text-3xl font-black font-heading mb-2">
              {t('celebrationTitle')}
            </h3>
            <p className="text-sm sm:text-base font-bold max-w-xl mx-auto leading-relaxed">
              {t('celebrationDesc')}
            </p>
          </div>
        )}

        {/* Chapter Specific Interactive Content */}
        {currentChapter === 1 && (
          <Chapter1Home
            coins={coins}
            onAddCoins={handleAddCoins}
            onAddStars={handleAddStars}
            onSelectSacrifices={() => {}}
            onCompleteTask={handleCompleteTask}
            onNextChapter={handleNextChapter}
            completedTasks={completedTasks}
          />
        )}

        {currentChapter === 2 && (
          <Chapter2Road
            onAddCoins={handleAddCoins}
            onAddStars={handleAddStars}
            onCompleteTask={handleCompleteTask}
            onNextChapter={handleNextChapter}
            completedTasks={completedTasks}
          />
        )}

        {currentChapter === 3 && (
          <Chapter3Jerusalem
            coins={coins}
            onAddCoins={handleAddCoins}
            onDeductCoins={handleDeductCoins}
            onAddStars={handleAddStars}
            onCompleteTask={handleCompleteTask}
            onNextChapter={handleNextChapter}
            completedTasks={completedTasks}
          />
        )}

        {currentChapter === 4 && (
          <Chapter4TempleMount
            onAddCoins={handleAddCoins}
            onAddStars={handleAddStars}
            onCompleteTask={handleCompleteTask}
            onNextChapter={handleNextChapter}
            completedTasks={completedTasks}
          />
        )}

        {currentChapter === 5 && (
          <Chapter5InnerCourtyard
            onAddCoins={handleAddCoins}
            onAddStars={handleAddStars}
            onCompleteTask={handleCompleteTask}
            onNextChapter={handleNextChapter}
            completedTasks={completedTasks}
          />
        )}

        {currentChapter === 6 && (
          <Chapter6SacrificeJoy
            onAddCoins={handleAddCoins}
            onAddStars={handleAddStars}
            onCompleteTask={handleCompleteTask}
            onTriggerCelebration={() => setIsCelebrating(true)}
            completedTasks={completedTasks}
          />
        )}

      </main>

      {/* Modals */}
      <BackpackModal
        isOpen={isBackpackOpen}
        onClose={() => setIsBackpackOpen(false)}
        items={inventory}
        coins={coins}
      />

      <CodexModal
        isOpen={isCodexOpen}
        onClose={() => setIsCodexOpen(false)}
        codex={codex}
      />

      <AchievementsModal
        isOpen={isBadgesOpen}
        onClose={() => setIsBadgesOpen(false)}
        badges={badges}
        stars={stars}
      />

      <DevToolsModal
        isOpen={isDevToolsOpen}
        onClose={() => setIsDevToolsOpen(false)}
        currentChapter={currentChapter}
        onSelectChapter={(id) => setCurrentChapter(id)}
        onCompleteCurrentChapter={handleCompleteCurrentChapter}
        onCompleteAllGame={handleCompleteAllGame}
        onAddCoins={handleAddCoins}
        onAddStars={handleAddStars}
        onUnlockAllCodex={handleUnlockAllCodex}
        onUnlockAllBadges={handleUnlockAllBadges}
        onResetGame={handleResetGame}
      />

      <DifficultyModal
        isOpen={isDifficultyModalOpen}
        onClose={closeDifficultyModal}
      />

      <MishnaStudyModal
        isOpen={!!activeMishnaId}
        onClose={closeMishnaModal}
        mishnaId={activeMishnaId}
        chapterId={currentChapter}
      />

      {/* Priest Companion Floating Guide */}
      <PriestCompanion
        currentChapter={currentChapter}
        coins={coins}
        stars={stars}
        completedTasksCount={completedTasks.length}
      />

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200 bg-white p-4 text-center text-xs font-semibold text-slate-500 tracking-wide">
        {t('footerCopyright')}
      </footer>

    </div>
  );
}
