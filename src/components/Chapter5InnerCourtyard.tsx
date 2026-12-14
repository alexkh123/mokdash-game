import React, { useState } from 'react';
import { Music2, CheckCircle2, ArrowLeft, Sparkles, Flame, Check, X, BookOpen } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { OptionalBonusQuiz, BonusQuestion } from './OptionalBonusQuiz';
import { useLanguage } from '../context/LanguageContext';
import { useDifficulty } from '../context/DifficultyContext';
import { getChapterContent } from '../data/localizedChapterContent';
import { shuffleQuestion } from '../utils/shuffle';

const CHAPTER_5_BONUS_QUESTIONS: BonusQuestion[] = [
  {
    id: 'c5_b1',
    source: 'משנה מידות פ"ג מ"ג',
    question: 'מה הייתה צורת הכבש שעל ידו עלו הכהנים לראש המזבח ובאיזה צד של המזבח הוא עמד?',
    options: [
      'כבש משופע בדרום המזבח, באורך 32 אמה וברוחב 16 אמה (ללא מדרגות)',
      'גרם מדרגות צר בצפון המזבח',
      'כבש מעגלי מסביב למזבח',
      'סולם זהב במזרח',
    ],
    correctOption: 0,
    explanation: 'הכבש עמד בדרום המזבח ללא מדרגות כדי שלא יפסע הכהן פסיעה גסה ("לא תעלה במדרגות על מזבחי").',
  },
  {
    id: 'c5_b2',
    source: 'משנה זבחים פ"ה',
    question: 'באיזה מקום בעזרה הייתה שחיטת קודשי קודשים (עולה, חטאת ואשם)?',
    options: [
      'בצפון המזבח - "שחיטתן בצפון וקבלת דמן בכלי שרת בצפון"',
      'בדרום המזבח',
      'בתוך ההיכל',
      'מחוץ לעזרה',
    ],
    correctOption: 0,
    explanation: 'התורה קבעה שקודשי קודשים נשחטים בצפון המזבח ("על ירך המזבח צפונה").',
  },
  {
    id: 'c5_b3',
    source: 'משנה מידות פ"ג מ"ד',
    question: 'לאן זרמו ניסוך המים ונסכי היין שנשפכו על ספלי המזבח?',
    options: [
      'לתוך שני נקבים קטנים ("שיתין") היורדים אל המחילות העמוקות מתחת לאדמה',
      'לתוך קערת זהב שנשמרה בלשכה',
      'לתוך נחל קדרון ישירות מעל החומה',
      'נשרפו כולם באש המזבח',
    ],
    correctOption: 0,
    explanation: 'בקרן דרומית מערבית היו שני ספלים נקובים שבהם ירדו הנסכים לשיתין העמוקים מתחת למזבח.',
  },
];

interface Chapter5InnerCourtyardProps {
  onAddCoins?: (amount: number) => void;
  onAddStars: (amount: number) => void;
  onCompleteTask: (taskId: string) => void;
  onNextChapter: () => void;
  completedTasks: string[];
}

export const Chapter5InnerCourtyard: React.FC<Chapter5InnerCourtyardProps> = ({
  onAddCoins = (_amount: number) => {},
  onAddStars,
  onCompleteTask,
  onNextChapter,
  completedTasks,
}) => {
  const { language, t } = useLanguage();
  const { difficulty, config: diffConfig, openMishnaModal } = useDifficulty();
  const chapterContent = getChapterContent(language);
  // Task 1: Levite Instruments State & Quiz
  const [playedHarp, setPlayedHarp] = useState<boolean>(false);
  const [playedLyre, setPlayedLyre] = useState<boolean>(false);
  const [playedCymbals, setPlayedCymbals] = useState<boolean>(false);
  const [stairsQuizAnswered, setStairsQuizAnswered] = useState<boolean>(false);
  const [selectedStairsOption, setSelectedStairsOption] = useState<number | null>(null);
  const [stairsQuestion] = useState(() => shuffleQuestion({
    question: '❓ כמה מדרגות היו עולות מעזרת נשים לעזרת ישראל, וכנגד מה הן?',
    options: [
      '15 מדרגות - כנגד 15 שירי המעלות שבספר תהילים',
      '10 מדרגות - כנגד עשרת הדיברות',
      '12 מדרגות - כנגד שני עשר שבטי ישראל',
    ],
    correctOption: 0,
  }));

  // Task 2: Altar Wood Assembly & Ma'aracha Quiz
  const [logsPlaced, setLogsPlaced] = useState<number>(0);
  const [altarQuizAnswered, setAltarQuizAnswered] = useState<boolean>(false);
  const [selectedAltarOption, setSelectedAltarOption] = useState<number | null>(null);
  const [altarQuestion] = useState(() => shuffleQuestion({
    question: '❓ כמה מערכות אש היו מסדרים על גבי המזבח הגדול בכל יום?',
    options: [
      'מערכה אחת בלבד לכל הקורבנות',
      'שלוש מערכות אש: מערכה גדולה, מערכה לקטורת, ומערכה לקיום האש',
      'שבע מערכות אש כנגד שבעת ימי השבוע',
    ],
    correctOption: 1,
  }));

  const handlePlayInstrument = (type: 'harp' | 'lyre' | 'cymbals') => {
    if (type === 'harp') {
      soundManager.playHarpNote(523.25);
      setPlayedHarp(true);
    } else if (type === 'lyre') {
      soundManager.playHarpNote(659.25);
      setPlayedLyre(true);
    } else if (type === 'cymbals') {
      soundManager.playCymbal();
      setPlayedCymbals(true);
    }
    onAddStars(5);

    // Speak Levite psalm aloud
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const psalmText = 'הַלְלוּאֵל בְּקָדְשׁוֹ הַלְלוּהוּ בִּרְקִיעַ עֻזּוֹ! הַלְלוּהוּ בְּתֵקַע שׁוֹפָר הַלְלוּהוּ בְּנֵבֶל וְכִנּוֹר!';
      const utterance = new SpeechSynthesisUtterance(psalmText);
      utterance.lang = 'he-IL';
      utterance.rate = 1.0;
      window.speechSynthesis.speak(utterance);
    }

    const nextHarp = type === 'harp' ? true : playedHarp;
    const nextLyre = type === 'lyre' ? true : playedLyre;
    const nextCymbals = type === 'cymbals' ? true : playedCymbals;

    if (nextHarp && nextLyre && nextCymbals && stairsQuizAnswered) {
      soundManager.playSuccess();
      onCompleteTask('c5_orchestra');
    }
  };

  const handleAnswerStairsQuiz = (optIdx: number) => {
    if (selectedStairsOption === stairsQuestion.correctOption) return;

    setSelectedStairsOption(optIdx);
    setStairsQuizAnswered(true);

    if (optIdx === stairsQuestion.correctOption) {
      soundManager.playCoin();
      onAddStars(10);
      if (playedHarp && playedLyre && playedCymbals) {
        soundManager.playSuccess();
        onCompleteTask('c5_orchestra');
      }
    } else {
      soundManager.playClick();
    }
  };

  const handlePlaceLogOnAltar = () => {
    if (logsPlaced >= 4) return;
    soundManager.playFire();
    const nextCount = logsPlaced + 1;
    setLogsPlaced(nextCount);
    onAddStars(4);

    if (nextCount >= 4 && altarQuizAnswered && selectedAltarOption === altarQuestion.correctOption) {
      soundManager.playSuccess();
      onCompleteTask('c5_altar_logs');
    }
  };

  const handleAnswerAltarQuiz = (optIdx: number) => {
    if (selectedAltarOption === altarQuestion.correctOption) return;

    setSelectedAltarOption(optIdx);
    setAltarQuizAnswered(true);

    if (optIdx === altarQuestion.correctOption) {
      soundManager.playCoin();
      onAddStars(10);
      if (logsPlaced >= 4) {
        soundManager.playSuccess();
        onCompleteTask('c5_altar_logs');
      }
    } else {
      soundManager.playClick();
    }
  };

  const canProgress = completedTasks.includes('c5_orchestra') && completedTasks.includes('c5_altar_logs');

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm text-slate-800">
        <h2 className="text-xl sm:text-2xl font-black font-heading mb-1 text-slate-900">
          {chapterContent.c5.title}
        </h2>
        <p className="text-sm sm:text-base font-medium text-slate-600 leading-relaxed">
          {chapterContent.c5.subTitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* TASK 1: LEVITE ORCHESTRA & STAIRS QUIZ */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between text-slate-800">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <span className="text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-xl">
                משימה 1
              </span>
              {completedTasks.includes('c5_orchestra') && (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" /> הושלם!
                </span>
              )}
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-2 flex items-center gap-2">
              <Music2 className="w-5 h-5 text-indigo-600" /> תזמורת הלוויים ושער ניקנור
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 font-medium mb-3 leading-relaxed">
              נגן בשלושת הכלים וענה על שאלת המשנה במסכת מידות:
            </p>

            <div className="grid grid-cols-3 gap-2.5 mb-4">
              <button
                disabled={playedHarp}
                onClick={() => handlePlayInstrument('harp')}
                className={`p-3 rounded-2xl border transition-all flex flex-col items-center gap-1.5 text-center shadow-xs ${
                  playedHarp
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800 active:scale-98'
                }`}
              >
                <span className="text-3xl">🪕</span>
                <span className="text-xs font-bold">נבל</span>
                {playedHarp ? <span className="text-[11px] text-emerald-700 font-bold">✓ נוגן</span> : <span className="text-[11px] bg-slate-800 text-white px-2.5 py-0.5 rounded-xl font-bold">נגן</span>}
              </button>

              <button
                disabled={playedLyre}
                onClick={() => handlePlayInstrument('lyre')}
                className={`p-3 rounded-2xl border transition-all flex flex-col items-center gap-1.5 text-center shadow-xs ${
                  playedLyre
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800 active:scale-98'
                }`}
              >
                <span className="text-3xl">🎻</span>
                <span className="text-xs font-bold">כינור</span>
                {playedLyre ? <span className="text-[11px] text-emerald-700 font-bold">✓ נוגן</span> : <span className="text-[11px] bg-slate-800 text-white px-2.5 py-0.5 rounded-xl font-bold">נגן</span>}
              </button>

              <button
                disabled={playedCymbals}
                onClick={() => handlePlayInstrument('cymbals')}
                className={`p-3 rounded-2xl border transition-all flex flex-col items-center gap-1.5 text-center shadow-xs ${
                  playedCymbals
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 font-bold'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-800 active:scale-98'
                }`}
              >
                <span className="text-3xl">🥁</span>
                <span className="text-xs font-bold">מצלתיים</span>
                {playedCymbals ? <span className="text-[11px] text-emerald-700 font-bold">✓ נוגן</span> : <span className="text-[11px] bg-slate-800 text-white px-2.5 py-0.5 rounded-xl font-bold">נגן</span>}
              </button>
            </div>

            {/* Stairs Quiz Box */}
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl shadow-xs">
              <p className="text-xs sm:text-sm font-bold text-slate-900 mb-2 leading-snug">
                {stairsQuestion.question}
              </p>

              {/* Kid Hint */}
              {diffConfig.hasVisualHints && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-2 rounded-xl text-xs font-semibold mb-2.5 text-right shadow-xs">
                  🌱 רמז: זוכרים את "שיר המעלות" בתהילים? ישנם 15 פרקים כאלה!
                </div>
              )}

              {/* Mishna Citation */}
              {diffConfig.hasMishnaCitations && (
                <div className="bg-purple-50 border border-purple-200 text-purple-950 p-2 rounded-xl text-xs font-semibold mb-2.5 flex items-center justify-between gap-2 text-right shadow-xs">
                  <span className="leading-snug">משנה סוכה פ"ה מ"ד: חמש עשרה מעלות כנגד ט"ו שיר המעלות</span>
                  <button
                    onClick={() => openMishnaModal('mishna_sukka_stairs')}
                    className="bg-purple-700 hover:bg-purple-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 flex items-center gap-1 shadow-xs transition-all"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>עיין במשנה</span>
                  </button>
                </div>
              )}

              <div className="space-y-1.5">
                {stairsQuestion.options.map((opt, optIdx) => {
                  const isSelected = selectedStairsOption === optIdx;
                  const isStairsCorrect = selectedStairsOption === stairsQuestion.correctOption;

                  return (
                    <button
                      key={optIdx}
                      disabled={isStairsCorrect}
                      onClick={() => handleAnswerStairsQuiz(optIdx)}
                      className={`w-full p-2 rounded-xl text-xs sm:text-sm font-semibold text-right transition-all border ${
                        isStairsCorrect
                          ? isSelected
                            ? 'bg-emerald-600 text-white border-emerald-600 font-bold shadow-xs'
                            : 'bg-white opacity-50 border-slate-200'
                          : isSelected
                          ? 'bg-rose-600 text-white border-rose-600 font-bold'
                          : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 shadow-xs'
                      }`}
                    >
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {stairsQuizAnswered && (
                selectedStairsOption === stairsQuestion.correctOption ? (
                  <p className="text-xs text-emerald-800 font-bold mt-2 pt-1.5 border-t border-emerald-200">
                    💡 "חמש עשרה מעלות עולות מתוכה לתוך עזרת ישראל, כנגד חמש עשרה שיר המעלות שבתהילים, שעליהן הלוויים אומרים בשיר"!
                  </p>
                ) : (
                  <div className="mt-2 text-xs font-bold text-rose-800 bg-rose-50 p-2 rounded-xl border border-rose-200 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-600" />
                    <span>תשובה שגויה! נסה שנית.</span>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-600 text-center font-bold mt-2">
            סטטוס: {playedHarp && playedLyre && playedCymbals && selectedStairsOption === stairsQuestion.correctOption ? 'הושלם בהצטיינות!' : 'נגן בכל הכלים וענה על השאלה'}
          </div>
        </div>

        {/* TASK 2: ALTAR WOOD & MA'ARACHA QUIZ */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between text-slate-800">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <span className="text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-xl">
                משימה 2
              </span>
              {completedTasks.includes('c5_altar_logs') && (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" /> הושלם!
                </span>
              )}
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-2 flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-500" /> אש המזבח והלכות המערכה
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 font-medium mb-3 leading-relaxed">
              הנח 4 גזעי עץ וענה על שאלת המשנה במסכת יומא:
            </p>

            <button
              disabled={logsPlaced >= 4}
              onClick={handlePlaceLogOnAltar}
              className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 mb-3 shadow-xs active:scale-98 ${
                logsPlaced >= 4
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-200'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{logsPlaced >= 4 ? 'אש המערכה ערוכה ודולקת!' : `הנח גזע עץ על המזבח (${logsPlaced}/4)`}</span>
            </button>

            {/* Altar Quiz Box */}
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl shadow-xs">
              <p className="text-xs sm:text-sm font-bold text-slate-900 mb-2 leading-snug">
                {altarQuestion.question}
              </p>

              {/* Kid Hint */}
              {diffConfig.hasVisualHints && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-2 rounded-xl text-xs font-semibold mb-2.5 text-right shadow-xs">
                  🌱 רמז: על המזבח היו 3 ערימות אש שונות - לקורבנות, לקטורת ולקיום האש!
                </div>
              )}

              {/* Mishna Citation */}
              {diffConfig.hasMishnaCitations && (
                <div className="bg-purple-50 border border-purple-200 text-purple-950 p-2 rounded-xl text-xs font-semibold mb-2.5 flex items-center justify-between gap-2 text-right shadow-xs">
                  <span className="leading-snug">משנה יומא פ"ד מ"ו: בשלוש מערכות היה המזבח נעשה</span>
                  <button
                    onClick={() => openMishnaModal('mishna_yoma_altar')}
                    className="bg-purple-700 hover:bg-purple-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 flex items-center gap-1 shadow-xs transition-all"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>עיין במשנה</span>
                  </button>
                </div>
              )}

              <div className="space-y-1.5">
                {altarQuestion.options.map((opt, optIdx) => {
                  const isSelected = selectedAltarOption === optIdx;
                  const isAltarCorrect = selectedAltarOption === altarQuestion.correctOption;

                  return (
                    <button
                      key={optIdx}
                      disabled={isAltarCorrect}
                      onClick={() => handleAnswerAltarQuiz(optIdx)}
                      className={`w-full p-2 rounded-xl text-xs sm:text-sm font-semibold text-right transition-all border ${
                        isAltarCorrect
                          ? isSelected
                            ? 'bg-emerald-600 text-white border-emerald-600 font-bold shadow-xs'
                            : 'bg-white opacity-50 border-slate-200'
                          : isSelected
                          ? 'bg-rose-600 text-white border-rose-600 font-bold'
                          : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 shadow-xs'
                      }`}
                    >
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              {altarQuizAnswered && (
                selectedAltarOption === altarQuestion.correctOption ? (
                  <p className="text-xs text-emerald-800 font-bold mt-2 pt-1.5 border-t border-emerald-200">
                    💡 לפי המשנה במסכת יומא פ"ד: "בשלוש מערכות היה המזבח נעשה בו ביום - מערכה גדולה, מערכה שנייה של קטורת, ומערכה שלישית של קיום האש"!
                  </p>
                ) : (
                  <div className="mt-2 text-xs font-bold text-rose-800 bg-rose-50 p-2 rounded-xl border border-rose-200 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-600" />
                    <span>תשובה שגויה! נסה שנית.</span>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-600 text-center font-bold mt-2">
            סטטוס: {logsPlaced >= 4 && altarQuizAnswered ? 'הושלם בהצטיינות!' : 'סידר גזעים וענה על השאלה'}
          </div>
        </div>

      </div>

      {/* OPTIONAL BONUS HALAKHIC QUIZ */}
      <OptionalBonusQuiz
        chapterTitle={chapterContent.c5.title}
        questions={chapterContent.c5.bonusQuestions.length > 0 ? chapterContent.c5.bonusQuestions.map((q, idx) => ({ ...q, id: `c5_b${idx+1}`, correctOption: CHAPTER_5_BONUS_QUESTIONS[idx]?.correctOption ?? 0 })) : CHAPTER_5_BONUS_QUESTIONS}
        onAddCoins={onAddCoins}
        onAddStars={onAddStars}
      />

      {/* Chapter Navigation */}
      <div className="flex items-center justify-between bg-white border border-slate-200 p-5 sm:p-6 rounded-3xl shadow-sm text-slate-800">
        <div>
          <span className="text-xs text-slate-500 font-bold block">{t('progressInChapter', 'התקדמות בפרק ה\'')}</span>
          <span className="text-base sm:text-lg font-black text-slate-900">
            {completedTasks.filter((task) => task.startsWith('c5_')).length} / 2 {t('tasksCompleted', 'משימות הושלמו')}
          </span>
        </div>

        <button
          disabled={!canProgress}
          onClick={() => {
            soundManager.playSuccess();
            onNextChapter();
          }}
          className={`px-6 py-3 rounded-2xl font-bold text-sm flex items-center gap-2 shadow-xs transition-all active:scale-98 ${
            canProgress
              ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-200'
              : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
          }`}
        >
          <span>{t('nextChapterBtn', 'עבור להקרבה והשמחה!')}</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
