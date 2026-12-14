import React, { useState } from 'react';
import { Trees, Droplet, CheckCircle2, ArrowLeft, Sparkles, Coins, Calculator, Check, X, BookOpen } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { OptionalBonusQuiz, BonusQuestion } from './OptionalBonusQuiz';
import { useLanguage } from '../context/LanguageContext';
import { useDifficulty } from '../context/DifficultyContext';
import { getChapterContent } from '../data/localizedChapterContent';
import { shuffleArray, shuffleQuestion } from '../utils/shuffle';

const CHAPTER_4_BONUS_QUESTIONS: BonusQuestion[] = [
  {
    id: 'c4_b1',
    source: 'משנה שקלים פ"א מ"א',
    question: 'באיזה תאריך בלוח העברי היו משמיעין ומכריזין על נתינת מחצית השקל בכל שנה?',
    options: [
      'באחד באדר (ראש חודש אדר)',
      'באחד בניסן',
      'באחד בתשרי',
      'בט"ו בשבט',
    ],
    correctOption: 0,
    explanation: 'באחד באדר משמיעין על השקלים ועל הכלאיים כדי שיכינו העם את מחצית השקל בזמן לראש חודש ניסן.',
  },
  {
    id: 'c4_b2',
    source: 'משנה מידות פ"ב מ"ה',
    question: 'מה הייתה מטרת לשכת העצים בעזרת הנשים במקדש?',
    options: [
      'שם היו הכהנים בעלי מומים בודקים את עצי המערכה מתולעים',
      'שם היו מאחסנים את בגדי הכהונה',
      'שם היו מכינים את לחם הפנים',
      'שם היו שומרים את כלי הזהב',
    ],
    correctOption: 0,
    explanation: 'כל עץ שנמצאה בו תולעת היה פסול למזבח, ולכן כהנים בעלי מומים היו יושבים בלשכת העצים ובודקים עץ עץ.',
  },
  {
    id: 'c4_b3',
    source: 'משנה שקלים פ"ו מ"א',
    question: 'כמה שופרות (קופות בצורת שופר למעות תרומה ונדבה) היו במקדש?',
    options: [
      '13 שופרות לקורבנות נדבה, עצים, לבונה וזהב',
      '7 שופרות בלבד',
      '3 שופרות',
      'שופר אחד בלבד',
    ],
    correctOption: 0,
    explanation: 'שלוש עשרה שופרות היו במקדש ועל כל אחד מהם היה כתוב ייעוד המעות (כגון קטורת, עצים, זהב לכפורת).',
  },
];

interface Chapter4TempleMountProps {
  onAddCoins?: (amount: number) => void;
  onAddStars: (amount: number) => void;
  onCompleteTask: (taskId: string) => void;
  onNextChapter: () => void;
  completedTasks: string[];
}

export const Chapter4TempleMount: React.FC<Chapter4TempleMountProps> = ({
  onAddCoins = (_amount: number) => {},
  onAddStars,
  onCompleteTask,
  onNextChapter,
  completedTasks,
}) => {
  const { language, t } = useLanguage();
  const { difficulty, config: diffConfig, openMishnaModal } = useDifficulty();
  const chapterContent = getChapterContent(language);
  // Task 1: Half-Shekel Tax Math Challenge
  const [shekelFamilyCount, setShekelFamilyCount] = useState<number>(8); // 8 males
  const [selectedShekelAnswer, setSelectedShekelAnswer] = useState<number | null>(null);
  const [shekelSolved, setShekelSolved] = useState<boolean>(false);
  const [shekelOptions] = useState(() => shuffleArray([2, 4, 8, 16]));

  // Task 2: Chamber of Wood Inspection
  const [logs, setLogs] = useState<{ id: string; clean: boolean; checked: boolean }[]>([
    { id: 'log1', clean: true, checked: false },
    { id: 'log2', clean: false, checked: false },
    { id: 'log3', clean: true, checked: false },
    { id: 'log4', clean: true, checked: false },
  ]);

  // Task 3: Chamber of Oil Press mini-game & Menorah Quiz
  const [oilDrops, setOilDrops] = useState<number>(0);
  const [oilQuizAnswered, setOilQuizAnswered] = useState<boolean>(false);
  const [selectedOilOption, setSelectedOilOption] = useState<number | null>(null);
  const [oilQuestion] = useState(() => shuffleQuestion({
    question: '❓ מהו "שמן זית זך כתית למאור" לפי הלכות המקדש?',
    options: [
      'הטיפה הראשונה שיוצאת מהזית הכתוש במכתשת (ללא שחיקת ריחיים)',
      'שמן שנסחט בריחיים אבן כבדים בתוספת מים',
      'שמן זית שבישלו אותו באש גלויה',
    ],
    correctOption: 0,
  }));

  const handleAnswerShekelCalc = (chosenOption: number) => {
    setSelectedShekelAnswer(chosenOption);
    if (chosenOption === 4) {
      // 8 males * 0.5 Shekel = 4 Shekels!
      soundManager.playCoin();
      setShekelSolved(true);
      onAddStars(10);
      onCompleteTask('c4_shekel');
    } else {
      soundManager.playClick();
    }
  };

  const handleCheckLog = (id: string, isClean: boolean) => {
    soundManager.playClick();
    setLogs((prev) =>
      prev.map((l) => (l.id === id ? { ...l, checked: true } : l))
    );
    onAddStars(3);

    const nextLogs = logs.map((l) => (l.id === id ? { ...l, checked: true } : l));
    if (nextLogs.every((l) => l.checked)) {
      soundManager.playSuccess();
      onCompleteTask('c4_wood');
    }
  };

  const handlePressOlives = () => {
    if (oilDrops >= 5) return;
    soundManager.playClick();
    const nextDrops = oilDrops + 1;
    setOilDrops(nextDrops);
    onAddStars(4);

    if (nextDrops >= 5 && oilQuizAnswered) {
      soundManager.playSuccess();
      onCompleteTask('c4_oil');
    }
  };

  const handleAnswerOilQuiz = (optIdx: number) => {
    if (selectedOilOption === oilQuestion.correctOption) return;

    setSelectedOilOption(optIdx);
    setOilQuizAnswered(true);

    if (optIdx === oilQuestion.correctOption) {
      soundManager.playCoin();
      onAddStars(10);
      if (oilDrops >= 5) {
        soundManager.playSuccess();
        onCompleteTask('c4_oil');
      }
    } else {
      soundManager.playClick();
    }
  };

  const canProgress =
    completedTasks.includes('c4_shekel') &&
    completedTasks.includes('c4_wood') &&
    completedTasks.includes('c4_oil');

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm text-slate-800">
        <h2 className="text-xl sm:text-2xl font-black font-heading mb-1 text-slate-900">
          {chapterContent.c4.title}
        </h2>
        <p className="text-sm sm:text-base font-medium text-slate-600 leading-relaxed">
          {chapterContent.c4.subTitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* TASK 1: HALF-SHEKEL MATH CHALLENGE */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between text-slate-800">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <span className="text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-xl">
                משימה 1
              </span>
              {completedTasks.includes('c4_shekel') && (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" /> הושלם!
                </span>
              )}
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-2 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-blue-600" /> חישוב מס מחצית השקל
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 font-medium mb-3 leading-relaxed">
              משלחת מגיעה מהגליל ובה 8 גברים החייבים במחצית השקל לקורבנות הציבור:
            </p>

            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl mb-4 text-center shadow-xs">
              <span className="text-3xl block mb-1">🪙</span>
              <p className="text-xs sm:text-sm font-bold text-slate-900 mb-1">
                8 נפשות × מחצית השקל (0.5 שקל לאדם)
              </p>
              <p className="text-xs sm:text-sm font-medium text-slate-600 mb-2.5">
                כמה שקלי הקודש שלמים יש למסור לשולחני בלשכת השקלים?
              </p>

              {/* Kid Hint */}
              {diffConfig.hasVisualHints && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-2 rounded-xl text-xs font-semibold mb-2.5 text-right shadow-xs">
                  🌱 רמז לעולה הצעיר: 8 חצאים = 4 שלמים! (8 ÷ 2 = 4).
                </div>
              )}

              {/* Mishna Citation */}
              {diffConfig.hasMishnaCitations && (
                <div className="bg-purple-50 border border-purple-200 text-purple-950 p-2 rounded-xl text-xs font-semibold mb-2.5 flex items-center justify-between gap-2 text-right shadow-xs">
                  <span className="leading-snug">משנה שקלים פ"א מ"א: באחד באדר משמיעין על השקלים</span>
                  <button
                    onClick={() => openMishnaModal('mishna_shekalim_machatzit')}
                    className="bg-purple-700 hover:bg-purple-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 flex items-center gap-1 shadow-xs transition-all"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>עיין במשנה</span>
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2 mb-3">
              {shekelOptions.map((num) => (
                <button
                  key={num}
                  disabled={shekelSolved}
                  onClick={() => handleAnswerShekelCalc(num)}
                  className={`py-2.5 px-3 rounded-xl border font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 shadow-xs ${
                    selectedShekelAnswer === num
                      ? num === 4
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-rose-600 text-white border-rose-600'
                      : 'bg-white hover:bg-slate-50 text-slate-800 border-slate-200 active:scale-98'
                  }`}
                >
                  <Coins className="w-4 h-4 text-amber-500" />
                  <span>{num} שקלים</span>
                </button>
              ))}
            </div>

            {shekelSolved && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs sm:text-sm font-bold text-emerald-900 text-center animate-bounce">
                🎉 חישוב מדויק! 8 חצאי שקלים = 4 שקלים שלמים לקורבנות הציבור.
              </div>
            )}
          </div>

          <div className="text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-600 text-center font-bold mt-2">
            לשכת השקלים: {shekelSolved ? 'המס שולם כהלכה!' : 'פתור את החישוב'}
          </div>
        </div>

        {/* TASK 2: CHAMBER OF WOOD */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between text-slate-800">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <span className="text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-xl">
                משימה 2
              </span>
              {completedTasks.includes('c4_wood') && (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" /> הושלם!
                </span>
              )}
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-2 flex items-center gap-2">
              <Trees className="w-5 h-5 text-emerald-600" /> לשכת העצים - בדיקת תולעים
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 font-medium mb-3 leading-relaxed">
              בדוק את 4 גזעי העץ. לפי המשנה במסכת מידות: עץ שנמצאה בו תולעת פסול למזבח!
            </p>

            {/* Kid Hint */}
            {diffConfig.hasVisualHints && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-2 rounded-xl text-xs font-semibold mb-2.5 text-right shadow-xs">
                🌱 רמז: בדוק כל גזע - אם יש בו תולעת, הכהנים פסלו אותו מעצי המערכה!
              </div>
            )}

            {/* Mishna Citation */}
            {diffConfig.hasMishnaCitations && (
              <div className="bg-purple-50 border border-purple-200 text-purple-950 p-2 rounded-xl text-xs font-semibold mb-2.5 flex items-center justify-between gap-2 text-right shadow-xs">
                <span className="leading-snug">משנה מידות פ"ב מ"ה: לשכת העצים - שם היו כהנים בעלי מומין יושבין ובודקין</span>
                <button
                  onClick={() => openMishnaModal('mishna_middot_wood')}
                  className="bg-purple-700 hover:bg-purple-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 flex items-center gap-1 shadow-xs transition-all"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>עיין במשנה</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 mb-3">
              {logs.map((log, idx) => (
                <button
                  key={log.id}
                  disabled={log.checked}
                  onClick={() => handleCheckLog(log.id, log.clean)}
                  className={`p-3 rounded-2xl border transition-all flex flex-col items-center gap-1.5 shadow-xs ${
                    log.checked
                      ? log.clean
                        ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                        : 'bg-rose-50 border-rose-300 text-rose-900'
                      : 'bg-slate-50 hover:bg-slate-100 border-slate-200 active:scale-98'
                  }`}
                >
                  <span className="text-3xl">🪵</span>
                  <span className="text-xs font-bold text-slate-800">גזע עץ #{idx + 1}</span>
                  {log.checked ? (
                    <span className="text-[11px] font-bold">
                      {log.clean ? '✓ נקי וכשר' : '✗ פסול (תולעת)'}
                    </span>
                  ) : (
                    <span className="text-[11px] bg-slate-800 text-white px-2.5 py-0.5 rounded-xl font-bold">
                      בדוק עץ
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-600 text-center font-bold">
            נבדקו: {logs.filter((l) => l.checked).length} / 4 גזעי עץ
          </div>
        </div>

        {/* TASK 3: CHAMBER OF OILS & MENORAH LAWS QUIZ */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between text-slate-800">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <span className="text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-xl">
                משימה 3
              </span>
              {completedTasks.includes('c4_oil') && (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" /> הושלם!
                </span>
              )}
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-2 flex items-center gap-2">
              <Droplet className="w-5 h-5 text-amber-500" /> לשכת השמנים והלכות המנורה
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 font-medium mb-3 leading-relaxed">
              כבוש 5 טיפות שמן זית בבית הבד וענה על שאלת הטהרה:
            </p>

            <button
              disabled={oilDrops >= 5}
              onClick={handlePressOlives}
              className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 mb-3 shadow-xs active:scale-98 ${
                oilDrops >= 5
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-200'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{oilDrops >= 5 ? 'הופק שמן זית זך!' : `סחוט זיתים בבית הבד (${oilDrops}/5)`}</span>
            </button>

            {/* Oil Quiz Box */}
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl shadow-xs">
              <p className="text-xs sm:text-sm font-bold text-slate-900 mb-2 leading-snug">
                {oilQuestion.question}
              </p>

              {/* Kid Hint */}
              {diffConfig.hasVisualHints && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-2 rounded-xl text-xs font-semibold mb-2.5 text-right shadow-xs">
                  🌱 רמז לעולה הצעיר: שמן זך הוא רק הטיפות הראשונות שיוצאות מהזית ללא שחיקת ריחיים!
                </div>
              )}

              {/* Mishna Citation */}
              {diffConfig.hasMishnaCitations && (
                <div className="bg-purple-50 border border-purple-200 text-purple-950 p-2 rounded-xl text-xs font-semibold mb-2.5 flex items-center justify-between gap-2 text-right shadow-xs">
                  <span className="leading-snug">משנה מנחות פ"ח מ"ד: זך - כותש בראש הזית ואינו טוחן</span>
                  <button
                    onClick={() => openMishnaModal('mishna_menachot_oil')}
                    className="bg-purple-700 hover:bg-purple-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 flex items-center gap-1 shadow-xs transition-all"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>עיין במשנה</span>
                  </button>
                </div>
              )}

              <div className="space-y-1.5">
                {oilQuestion.options.map((opt, optIdx) => {
                  const isSelected = selectedOilOption === optIdx;
                  const isOilCorrect = selectedOilOption === oilQuestion.correctOption;

                  return (
                    <button
                      key={optIdx}
                      disabled={isOilCorrect}
                      onClick={() => handleAnswerOilQuiz(optIdx)}
                      className={`w-full p-2 rounded-xl text-xs sm:text-sm font-semibold text-right transition-all border ${
                        isOilCorrect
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

              {oilQuizAnswered && (
                selectedOilOption === oilQuestion.correctOption ? (
                  <p className="text-xs text-emerald-800 font-bold mt-2 pt-1.5 border-t border-emerald-200">
                    💡 לפי המשנה במסכת מנחות: 'זך' - כותש בראש הזית ואינו טוחן בריחיים, כדי שלא יהיה בו שמרים!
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
            סטטוס: {oilDrops >= 5 && oilQuizAnswered ? 'הושלם בהצטיינות!' : 'סחוט 5 טיפות וענה על השאלה'}
          </div>
        </div>

      </div>

      {/* OPTIONAL BONUS HALAKHIC QUIZ */}
      <OptionalBonusQuiz
        chapterTitle={chapterContent.c4.title}
        questions={chapterContent.c4.bonusQuestions.length > 0 ? chapterContent.c4.bonusQuestions.map((q, idx) => ({ ...q, id: `c4_b${idx+1}`, correctOption: CHAPTER_4_BONUS_QUESTIONS[idx]?.correctOption ?? 0 })) : CHAPTER_4_BONUS_QUESTIONS}
        onAddCoins={onAddCoins}
        onAddStars={onAddStars}
      />

      {/* Chapter Navigation */}
      <div className="flex items-center justify-between bg-white border border-slate-200 p-5 sm:p-6 rounded-3xl shadow-sm text-slate-800">
        <div>
          <span className="text-xs text-slate-500 font-bold block">{t('progressInChapter', 'התקדמות בפרק ד\'')}</span>
          <span className="text-base sm:text-lg font-black text-slate-900">
            {completedTasks.filter((task) => task.startsWith('c4_')).length} / 3 {t('tasksCompleted', 'משימות הושלמו')}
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
          <span>{t('nextChapterBtn', 'עלה לעזרת ישראל!')}</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
