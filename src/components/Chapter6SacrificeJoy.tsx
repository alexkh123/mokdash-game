import React, { useState } from 'react';
import { Hand, Flame, Award, CheckCircle2, Sparkles, HeartHandshake, Check, X, BookOpen } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { OptionalBonusQuiz, BonusQuestion } from './OptionalBonusQuiz';
import { useLanguage } from '../context/LanguageContext';
import { useDifficulty } from '../context/DifficultyContext';
import { getChapterContent } from '../data/localizedChapterContent';
import { shuffleQuestion } from '../utils/shuffle';

const CHAPTER_6_BONUS_QUESTIONS: BonusQuestion[] = [
  {
    id: 'c6_b1',
    source: 'משנה מנחות פ"ט מ"ח',
    question: 'באיזה כוח היו סומכים בשתי הידיים על ראש הקורבן ובאיזה מקום בעזרה?',
    options: [
      'סמיכה בכל כוחו של בעל הקורבן בשתי ידיו בעזרה במקום השחיטה',
      'סמיכה ביד אחת בלבד ברכות',
      'סמיכה מחוץ לשערי העזרה',
      'סמיכה באמצעות מקל בלבד',
    ],
    correctOption: 0,
    explanation: 'מצוות סמיכה היא בשתי הידיים ובכל כוחו של בעל הקורבן בתוך העזרה במקום הראוי לשחיטה.',
  },
  {
    id: 'c6_b2',
    source: 'משנה חגיגה פ"א מ"ו',
    question: 'אם אדם לא הקריב את קורבנות החג ביום הראשון של סוכות או פסח, עד מתי הוא יכול להשלים?',
    options: [
      'בכל שבעת ימי החג ובסוכות כולל יום שמיני עצרת ("מצוות תשלומים")',
      'ביום הראשון בלבד ואם לא הקריב הפסיד',
      'רק ביום האחרון של החג',
      'בכל ימות השנה בלא הגבלה',
    ],
    correctOption: 0,
    explanation: 'מי שלא חג ביום טוב הראשון של חג - חוגג את כל החג כולו ויום טוב האחרון של חג.',
  },
  {
    id: 'c6_b3',
    source: 'משנה סוטה פ"ז מ"ח',
    question: 'מהי מצוות "הקהל" המתקיימת במוצאי שנת השמיטה בחג הסוכות במקדש?',
    options: [
      'קריאת התורה על ידי המלך במקדש בפני כל העם: אנשים, נשים וטף',
      'ספירת כל בני ישראל בעזרה',
      'איסוף כל פירות המעשר לבית האוצר',
      'שחיטת קורבן פסח שני',
    ],
    correctOption: 0,
    explanation: 'במוצאי שנת השמיטה בחג הסוכות מקהילים את כל העם (אנשים, נשים וטף) והמלך קורא בספר דברים בעזרת הנשים.',
  },
];

interface Chapter6SacrificeJoyProps {
  onAddCoins?: (amount: number) => void;
  onAddStars: (amount: number) => void;
  onCompleteTask: (taskId: string) => void;
  onTriggerCelebration: () => void;
  completedTasks: string[];
}

export const Chapter6SacrificeJoy: React.FC<Chapter6SacrificeJoyProps> = ({
  onAddCoins = (_amount: number) => {},
  onAddStars,
  onCompleteTask,
  onTriggerCelebration,
  completedTasks,
}) => {
  const { language, t } = useLanguage();
  const { difficulty, config: diffConfig, openMishnaModal } = useDifficulty();
  const chapterContent = getChapterContent(language);
  // Task 1: Semichah Hold Progress & Halakhic Quiz
  const [semichahProgress, setSemichahProgress] = useState<number>(0);
  const [semichahQuizAnswered, setSemichahQuizAnswered] = useState<boolean>(false);
  const [selectedSemichahOption, setSelectedSemichahOption] = useState<number | null>(null);
  const [semichahQuestion] = useState(() => shuffleQuestion({
    question: '❓ כיצד מתקיימת מצוות סמיכה על הקורבן כהלכתה?',
    options: [
      'בשתי הידיים בכל כוחו על ראש הבהמה בעזרה',
      'ביד אחת בלבד וללא הנחת משקל',
      'על גבי גב הבהמה ולא על הראש',
    ],
    correctOption: 0,
  }));

  // Task 2: Sacrificial Service Step Sequence
  const [priestSequence, setPriestSequence] = useState<string[]>([]);
  const CORRECT_SEQUENCE = ['שחיטה', 'קבלה', 'הולכה', 'זריקה', 'הקטרה'];
  const [SEQUENCE_OPTIONS] = useState(() => shuffleQuestion({ question: '', options: ['זריקה', 'שחיטה', 'הקטרה', 'קבלה', 'הולכה'], correctOption: 0 }).options);

  // Task 3: Simchat HeChag Quiz
  const [simchahQuizAnswered, setSimchahQuizAnswered] = useState<boolean>(false);
  const [selectedSimchahOption, setSelectedSimchahOption] = useState<number | null>(null);
  const [celebrationStarted, setCelebrationStarted] = useState<boolean>(false);
  const [simchahQuestion] = useState(() => shuffleQuestion({
    question: '❓ באיזה אירוע מיוחד במקדש היו החסידים ואנשי מעשה מרקדים בלפידי אש?',
    options: [
      'שמחת בית השואבה בחג הסוכות',
      'שמחת הביכורים בחג השבועות',
      'שמחת הקרבת הפסח בחג המצות',
    ],
    correctOption: 0,
  }));

  const handleHoldSemichah = () => {
    soundManager.playClick();
    const interval = setInterval(() => {
      setSemichahProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          soundManager.playSuccess();
          if (semichahQuizAnswered) {
            onCompleteTask('c6_semichah');
          }
          return 100;
        }
        return prev + 25;
      });
    }, 300);
  };

  const handleAnswerSemichahQuiz = (optIdx: number) => {
    if (selectedSemichahOption === semichahQuestion.correctOption) return;

    setSelectedSemichahOption(optIdx);
    setSemichahQuizAnswered(true);

    if (optIdx === semichahQuestion.correctOption) {
      soundManager.playCoin();
      onAddStars(10);
      if (semichahProgress >= 100) {
        soundManager.playSuccess();
        onCompleteTask('c6_semichah');
      }
    } else {
      soundManager.playClick();
    }
  };

  const handleAddStepToSequence = (stepName: string) => {
    if (priestSequence.includes(stepName)) return;
    soundManager.playClick();

    const nextSeq = [...priestSequence, stepName];
    setPriestSequence(nextSeq);

    if (nextSeq.length === CORRECT_SEQUENCE.length) {
      const isCorrect = nextSeq.every((val, index) => val === CORRECT_SEQUENCE[index]);
      if (isCorrect) {
        soundManager.playSuccess();
        onAddStars(15);
        onCompleteTask('c6_priest_service');
      } else {
        soundManager.playClick();
      }
    }
  };

  const handleResetSequence = () => {
    soundManager.playClick();
    setPriestSequence([]);
  };

  const handleAnswerSimchahQuiz = (optIdx: number) => {
    if (selectedSimchahOption === simchahQuestion.correctOption) return;

    setSelectedSimchahOption(optIdx);
    setSimchahQuizAnswered(true);

    if (optIdx === simchahQuestion.correctOption) {
      soundManager.playCoin();
      onAddStars(10);
    } else {
      soundManager.playClick();
    }
  };

  const handleStartCelebration = () => {
    soundManager.playTrumpetFanfare();
    setCelebrationStarted(true);
    onTriggerCelebration();
    onAddStars(20);
    onCompleteTask('c6_celebration');
  };

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm text-slate-800">
        <h2 className="text-xl sm:text-2xl font-black font-heading mb-1 text-slate-900">
          {chapterContent.c6.title}
        </h2>
        <p className="text-sm sm:text-base font-medium text-slate-600 leading-relaxed">
          {chapterContent.c6.subTitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* TASK 1: SEMICHAH LAWS & QUIZ */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between text-slate-800">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <span className="text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-xl">
                משימה 1
              </span>
              {completedTasks.includes('c6_semichah') && (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" /> הושלם!
                </span>
              )}
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-2 flex items-center gap-2">
              <Hand className="w-5 h-5 text-blue-600" /> מצוות סמיכה והלכותיה
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 font-medium mb-3 leading-relaxed">
              סמוך ידיך על ראש הבהמה וענה על שאלת המשנה במנחות:
            </p>

            <button
              disabled={semichahProgress >= 100}
              onClick={handleHoldSemichah}
              className={`w-full py-2.5 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 mb-3 shadow-xs active:scale-98 ${
                semichahProgress >= 100
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-200'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{semichahProgress >= 100 ? 'סמיכה נשלמה!' : `סמוך ידיך בכל כוחך (${semichahProgress}%)`}</span>
            </button>

            {/* Semichah Quiz Box */}
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl shadow-xs">
              <p className="text-xs sm:text-sm font-bold text-slate-900 mb-2 leading-snug">
                {semichahQuestion.question}
              </p>

              {/* Kid Hint */}
              {diffConfig.hasVisualHints && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-2 rounded-xl text-xs font-semibold mb-2.5 text-right shadow-xs">
                  🌱 רמז לעולה הצעיר: מניחים את שתי הידיים בין שתי קרני הבהמה וסומכים בכל הכוח!
                </div>
              )}

              {/* Mishna Citation */}
              {diffConfig.hasMishnaCitations && (
                <div className="bg-purple-50 border border-purple-200 text-purple-950 p-2 rounded-xl text-xs font-semibold mb-2.5 flex items-center justify-between gap-2 text-right shadow-xs">
                  <span className="leading-snug">משנה מנחות פ"ט מ"ח: סמיכה בכל כוחו בשתי ידיו</span>
                  <button
                    onClick={() => openMishnaModal('mishna_menachot_semichah')}
                    className="bg-purple-700 hover:bg-purple-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 flex items-center gap-1 shadow-xs transition-all"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>עיין במשנה</span>
                  </button>
                </div>
              )}

              <div className="space-y-1.5">
                {semichahQuestion.options.map((opt, optIdx) => {
                  const isSelected = selectedSemichahOption === optIdx;
                  const isSemichahCorrect = selectedSemichahOption === semichahQuestion.correctOption;

                  return (
                    <button
                      key={optIdx}
                      disabled={isSemichahCorrect}
                      onClick={() => handleAnswerSemichahQuiz(optIdx)}
                      className={`w-full p-2 rounded-xl text-xs sm:text-sm font-semibold text-right transition-all border ${
                        isSemichahCorrect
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

              {semichahQuizAnswered && (
                selectedSemichahOption === semichahQuestion.correctOption ? (
                  <p className="text-xs text-emerald-800 font-bold mt-2 pt-1.5 border-t border-emerald-200">
                    💡 לפי המשנה במסכת מנחות: "מניח שתי ידיו בין שתי קרניו... וסומך בכל כוחו"!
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
            סטטוס: {semichahProgress >= 100 && semichahQuizAnswered ? 'הושלם בהצטיינות!' : 'סמוך ידיים וענה על השאלה'}
          </div>
        </div>

        {/* TASK 2: SACRIFICIAL SERVICE ORDER CHALLENGE */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between text-slate-800">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <span className="text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-xl">
                משימה 2
              </span>
              {completedTasks.includes('c6_priest_service') && (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" /> הושלם!
                </span>
              )}
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-2 flex items-center gap-2">
              <Flame className="w-5 h-5 text-amber-500" /> סדר עבודת הקורבן (זבחים)
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 font-medium mb-3 leading-relaxed">
              סדר את 5 שלבי העבודה בסדר ההלכתי המדויק לפי המשנה:
            </p>

            {/* Kid Hint */}
            {diffConfig.hasVisualHints && (
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-2 rounded-xl text-xs font-semibold mb-2.5 text-right shadow-xs">
                🌱 רמז: הסדר מתחיל בשחיטה, קבלה, הולכה, זריקת הדם ולבסוף הקטרת האימורים!
              </div>
            )}

            {/* Mishna Citation */}
            {diffConfig.hasMishnaCitations && (
              <div className="bg-purple-50 border border-purple-200 text-purple-950 p-2 rounded-xl text-xs font-semibold mb-2.5 flex items-center justify-between gap-2 text-right shadow-xs">
                <span className="leading-snug">משנה זבחים פ"ה: סדר עבודות הדם והאימורים</span>
                <button
                  onClick={() => openMishnaModal('mishna_zevachim_order')}
                  className="bg-purple-700 hover:bg-purple-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 flex items-center gap-1 shadow-xs transition-all"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>עיין במשנה</span>
                </button>
              </div>
            )}

            {/* Selected Sequence View */}
            <div className="bg-slate-50 border border-slate-200 p-3 rounded-2xl mb-3 text-center">
              <span className="text-xs font-bold text-slate-700 block mb-1.5">הסדר שנבחר:</span>
              <div className="flex flex-wrap justify-center gap-1.5 min-h-[32px]">
                {priestSequence.length === 0 ? (
                  <span className="text-xs text-slate-400 font-medium">לחץ על השלבים למטה לפי הסדר</span>
                ) : (
                  priestSequence.map((step, idx) => (
                    <span key={idx} className="text-xs bg-white text-slate-800 px-2.5 py-1 rounded-xl font-bold border border-slate-200 shadow-xs">
                      {idx + 1}. {step}
                    </span>
                  ))
                )}
              </div>
            </div>

            {/* Option Buttons */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              {SEQUENCE_OPTIONS.map((step) => {
                const isSelected = priestSequence.includes(step);
                return (
                  <button
                    key={step}
                    disabled={isSelected || completedTasks.includes('c6_priest_service')}
                    onClick={() => handleAddStepToSequence(step)}
                    className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all ${
                      isSelected
                        ? 'bg-slate-100 text-slate-400 border-slate-200 opacity-60'
                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 shadow-xs'
                    }`}
                  >
                    + {step}
                  </button>
                );
              })}
            </div>

            {priestSequence.length > 0 && !completedTasks.includes('c6_priest_service') && (
              <button
                onClick={handleResetSequence}
                className="w-full py-2 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 rounded-xl text-xs font-bold transition-all"
              >
                נקה ובחר מחדש
              </button>
            )}
          </div>

          <div className="text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-600 text-center font-bold mt-2">
            סדר העבודה: {completedTasks.includes('c6_priest_service') ? 'שחיטה ➔ קבלה ➔ הולכה ➔ זריקה ➔ הקטרה ✓' : 'סדר את 5 השלבים כהלכה'}
          </div>
        </div>

        {/* TASK 3: HOLIDAY CELEBRATION & TRIVIA */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between text-slate-800">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <span className="text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-xl">
                משימה 3
              </span>
              {completedTasks.includes('c6_celebration') && (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" /> הושלם!
                </span>
              )}
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-2 flex items-center gap-2">
              <HeartHandshake className="w-5 h-5 text-rose-600" /> שמחת החג וניסוך המים
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 font-medium mb-3 leading-relaxed">
              "מי שלא ראה שמחת בית השואבה - לא ראה שמחה מימיו"!
            </p>

            {/* Simchah Quiz Box */}
            <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-2xl shadow-xs mb-3">
              <p className="text-xs sm:text-sm font-bold text-slate-900 mb-2 leading-snug">
                {simchahQuestion.question}
              </p>

              {/* Kid Hint */}
              {diffConfig.hasVisualHints && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-2 rounded-xl text-xs font-semibold mb-2.5 text-right shadow-xs">
                  🌱 רמז לעולה הצעיר: בחג הסוכות רקדו בלפידי אש בעזרת הנשים בשמחת בית השואבה!
                </div>
              )}

              {/* Mishna Citation */}
              {diffConfig.hasMishnaCitations && (
                <div className="bg-purple-50 border border-purple-200 text-purple-950 p-2 rounded-xl text-xs font-semibold mb-2.5 flex items-center justify-between gap-2 text-right shadow-xs">
                  <span className="leading-snug">משנה סוכה פ"ה מ"א-ד: חסידים ואנשי מעשה היו מרקדים בפניהם באבוקות של אור</span>
                  <button
                    onClick={() => openMishnaModal('mishna_sukka_shoeva')}
                    className="bg-purple-700 hover:bg-purple-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 flex items-center gap-1 shadow-xs transition-all"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>עיין במשנה</span>
                  </button>
                </div>
              )}

              <div className="space-y-1.5">
                {simchahQuestion.options.map((opt, optIdx) => {
                  const isSelected = selectedSimchahOption === optIdx;
                  const isSimchahCorrect = selectedSimchahOption === simchahQuestion.correctOption;

                  return (
                    <button
                      key={optIdx}
                      disabled={isSimchahCorrect}
                      onClick={() => handleAnswerSimchahQuiz(optIdx)}
                      className={`w-full p-2 rounded-xl text-xs sm:text-sm font-semibold text-right transition-all border ${
                        isSimchahCorrect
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

              {simchahQuizAnswered && (
                selectedSimchahOption === simchahQuestion.correctOption ? (
                  <p className="text-xs text-emerald-800 font-bold mt-2 pt-1.5 border-t border-emerald-200">
                    💡 נכון מאד! ניסוך המים בחג הסוכות מביא ברכה למים של כל השנה.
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

          <button
            disabled={celebrationStarted || !simchahQuizAnswered}
            onClick={handleStartCelebration}
            className={`w-full py-3 rounded-2xl font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-2 shadow-xs active:scale-98 ${
              celebrationStarted
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold'
                : simchahQuizAnswered
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm shadow-blue-200 animate-bounce'
                : 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
            }`}
          >
            <Award className="w-4 h-4" />
            <span>{celebrationStarted ? 'החגיגה בעיצומה!' : 'פתח בשמחת החג בירושלים! (+20 כוכבים)'}</span>
          </button>
        </div>

      </div>

      {/* OPTIONAL BONUS HALAKHIC QUIZ */}
      <OptionalBonusQuiz
        chapterTitle={chapterContent.c6.title}
        questions={chapterContent.c6.bonusQuestions.length > 0 ? chapterContent.c6.bonusQuestions.map((q, idx) => ({ ...q, id: `c6_b${idx+1}`, correctOption: CHAPTER_6_BONUS_QUESTIONS[idx]?.correctOption ?? 0 })) : CHAPTER_6_BONUS_QUESTIONS}
        onAddCoins={onAddCoins}
        onAddStars={onAddStars}
      />

    </div>
  );
};
