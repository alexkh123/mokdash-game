import React, { useState, useMemo } from 'react';
import { Coins, CheckCircle2, ArrowLeft, Scroll, Sparkles, Calculator, HelpCircle, Check, X, BookOpen, Crown } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { OptionalBonusQuiz, BonusQuestion } from './OptionalBonusQuiz';
import { useLanguage } from '../context/LanguageContext';
import { useDifficulty } from '../context/DifficultyContext';
import { getChapterContent } from '../data/localizedChapterContent';
import { getChapter1Questions } from '../data/localizedQuestions';
import { shuffleQuestion } from '../utils/shuffle';

const CHAPTER_1_BONUS_QUESTIONS: BonusQuestion[] = [
  {
    id: 'c1_b1',
    source: 'משנה מעשר שני פ"ד',
    question: 'מה מברכים בשעת פדיון מעשר שני בבית לפני העלייה לירושלים?',
    options: [
      'אשר קדשנו במצוותיו וצונו על פדיון מעשר שני',
      'אשר קדשנו במצוותיו וצונו על אכילת מעשר',
      'אשר קדשנו במצוותיו וצונו להביא ביכורים',
      'אין מברכים ברכה כלל',
    ],
    correctOption: 0,
    explanation: 'לפי הנפסק בהלכה מברכים ברכת המצווה: "על פדיון מעשר שני".',
  },
  {
    id: 'c1_b2',
    source: 'משנה חגיגה פ"א מ"ב',
    question: 'מהו שיעור המינימום (בכסף) לחיוב עולת ראייה ושלמי חגיגה לפי בית הלל?',
    options: [
      'עולת ראייה - מעה כסף; שלמי חגיגה - שתי כסף',
      'עולת ראייה - שתי כסף; שלמי חגיגה - מעה כסף',
      'שניהם דינר זהב אחד',
      'אין שיעור קצוב מן התורה',
    ],
    correctOption: 0,
    explanation: 'בית הלל אומרים: "הראייה מעה כסף, והחגיגה שתי כסף".',
  },
  {
    id: 'c1_b3',
    source: 'רמב"ם הלכות מעשר שני פ"ד',
    question: 'כיצד הקלו חכמים על העולה לרגל לשאת את כספי פדיון מעשר שני ממרחק?',
    options: [
      'התירו לפדות את כספי הכסף על גבי דינר זהב כדי להקל על המשקל בדרך',
      'התירו לבטל את המעשר בשעת הדחק',
      'התירו להשאיר את הפירות בבית עד בשנה הבאה',
      'התירו להמיר את המעשר בבגדים',
    ],
    correctOption: 0,
    explanation: 'הפודה מעשר שני מותר לציין את המעות על גבי דינר זהב כדי שמשא הדרך יהיה קל, ובירושלים יפרוט אותו חזרה למטבעות כסף.',
  },
];

interface Chapter1HomeProps {
  coins: number;
  onAddCoins: (amount: number) => void;
  onAddStars: (amount: number) => void;
  onSelectSacrifices: (choices: { olatReiyah: boolean; shalmeiChagigah: boolean; shalmeiSimcha: boolean }) => void;
  onCompleteTask: (taskId: string) => void;
  onNextChapter: () => void;
  completedTasks: string[];
}

export const Chapter1Home: React.FC<Chapter1HomeProps> = ({
  coins,
  onAddCoins,
  onAddStars,
  onSelectSacrifices,
  onCompleteTask,
  onNextChapter,
  completedTasks,
}) => {
  const { language, t } = useLanguage();
  const { difficulty, config: diffConfig, openMishnaModal } = useDifficulty();
  const chapterContent = getChapterContent(language);
  const localizedQ = useMemo(() => getChapter1Questions(language), [language]);

  // Task 1: Ma'aser Sheni Calculation Challenge
  const [currentCalcIndex, setCurrentCalcIndex] = useState<number>(0);
  const [calcSolvedCount, setCalcSolvedCount] = useState<number>(0);
  const [selectedCalcAnswer, setSelectedCalcAnswer] = useState<number | null>(null);
  const [calcFeedback, setCalcFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);

  const CALC_PROBLEMS = localizedQ.calcProblems;

  // Task 2: Sacrificial Laws Quiz
  const [quizAnswered, setQuizAnswered] = useState<{ [key: number]: number }>({});
  const [quizScore, setQuizScore] = useState<number>(0);

  const SACRIFICE_QUIZ = useMemo(() => {
    return localizedQ.sacrificeQuiz.map((q) => shuffleQuestion(q));
  }, [localizedQ.sacrificeQuiz]);

  // Task 3: Packing Backpack & Halakhic Prerequisites
  const [packedGearState, setPackedGearState] = useState<{ [id: string]: boolean }>({});
  const packedGear = useMemo(() => {
    return localizedQ.packedGear.map((g) => ({
      ...g,
      packed: packedGearState[g.id] ?? false,
    }));
  }, [localizedQ.packedGear, packedGearState]);

  const [activePackQuestionId, setActivePackQuestionId] = useState<string | null>(null);
  const [packFeedback, setPackFeedback] = useState<{ id: string; isCorrect: boolean; text: string } | null>(null);

  // Handle Ma'aser Calculation
  const handleAnswerCalc = (chosenOption: number) => {
    setSelectedCalcAnswer(chosenOption);
    const problem = CALC_PROBLEMS[currentCalcIndex];

    if (chosenOption === problem.correctTotal) {
      soundManager.playCoin();
      setCalcFeedback({ isCorrect: true, text: `${t('calcCorrect', 'חישוב מדויק!')} ${problem.explanation}` });
      onAddCoins(15);
      onAddStars(10);

      const nextSolved = calcSolvedCount + 1;
      setCalcSolvedCount(nextSolved);

      if (nextSolved >= CALC_PROBLEMS.length) {
        soundManager.playSuccess();
        onCompleteTask('c1_harvest');
      }
    } else {
      soundManager.playClick();
      setCalcFeedback({ isCorrect: false, text: t('calcIncorrect', 'תשובה שגויה! נסה שוב.') });
    }
  };

  const handleNextCalcProblem = () => {
    setCalcFeedback(null);
    setSelectedCalcAnswer(null);
    if (currentCalcIndex < CALC_PROBLEMS.length - 1) {
      setCurrentCalcIndex(currentCalcIndex + 1);
    }
  };

  // Handle Quiz Option Answer
  const handleSelectQuizOption = (qId: number, optIdx: number) => {
    const quiz = SACRIFICE_QUIZ.find((q) => q.id === qId)!;
    if (quizAnswered[qId] === quiz.correctOption) return;

    const isCorrect = optIdx === quiz.correctOption;

    if (isCorrect) {
      soundManager.playCoin();
      onAddStars(10);
      setQuizScore((prev) => prev + 1);
    } else {
      soundManager.playClick();
    }

    const nextAnswered = { ...quizAnswered, [qId]: optIdx };
    setQuizAnswered(nextAnswered);

    // Check if all answered correctly
    const allCorrect = SACRIFICE_QUIZ.every((q) => nextAnswered[q.id] === q.correctOption);
    if (allCorrect) {
      soundManager.playSuccess();
      onSelectSacrifices({ olatReiyah: true, shalmeiChagigah: true, shalmeiSimcha: true });
      onCompleteTask('c1_scroll');
    }
  };

  // Handle Packing Question Answer
  const handleAnswerPackQuestion = (itemId: string, optionIdx: number) => {
    const item = packedGear.find((g) => g.id === itemId);
    if (!item || item.packed) return;

    const isCorrect = optionIdx === item.correctOption;

    if (isCorrect) {
      soundManager.playCoin();
      onAddCoins(10);
      onAddStars(10);

      setPackedGearState((prev) => ({ ...prev, [itemId]: true }));
      setPackFeedback({ id: itemId, isCorrect: true, text: `${t('correct', 'נכון מאד!')} ${item.explanation}` });
      setActivePackQuestionId(null);

      const nextGear = packedGear.map((g) => (g.id === itemId ? { ...g, packed: true } : g));
      if (nextGear.every((g) => g.packed)) {
        soundManager.playSuccess();
        onCompleteTask('c1_pack');
      }
    } else {
      soundManager.playClick();
      setPackFeedback({ id: itemId, isCorrect: false, text: t('packIncorrect', 'תשובה לא מדויקת. קרא את דין הטהרה ונסה שנית!') });
    }
  };

  const currentProblem = CALC_PROBLEMS[currentCalcIndex];
  const canProgress =
    completedTasks.includes('c1_harvest') &&
    completedTasks.includes('c1_scroll') &&
    completedTasks.includes('c1_pack');

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm text-slate-800">
        <h2 className="text-xl sm:text-2xl font-black font-heading mb-1 text-slate-900">
          {chapterContent.c1.title}
        </h2>
        <p className="text-sm sm:text-base font-medium text-slate-600 leading-relaxed">
          {chapterContent.c1.subTitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* TASK 1: MA'ASER SHENI MATH CALCULATION */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between text-slate-800">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <span className="text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-xl">
                {t('mission', 'משימה')} 1
              </span>
              {completedTasks.includes('c1_harvest') && (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" /> {t('taskCompleted', 'הושלם!')}
                </span>
              )}
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-2 flex items-center gap-2">
              <Calculator className="w-5 h-5 text-blue-600" /> {t('c1MathTitle', 'אתגר חישוב פדיון מעשר שני (+ חומש)')}
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 font-medium mb-4 leading-relaxed">
              {t('c1MathDesc', 'לפי המשנה (מעשר שני פ"ד): הפודה מעשר שני של עצמו מוסיף חומש! פתור את החישוב:')}
            </p>

            {/* Math Question Box */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl mb-4 text-center shadow-xs">
              <div className="text-4xl mb-2">{currentProblem.emoji}</div>
              <span className="text-sm sm:text-base font-bold text-slate-900 block mb-1">
                {currentProblem.fruitName} ({currentProblem.baseValue} {t('coins', 'מטבעות')})
              </span>
              <p className="text-xs sm:text-sm font-semibold text-slate-700 mb-2">
                {t('c1MathPrompt', 'מהו סך הכל מטבעות הכסף לפדיון הפירות כולל חומש (+25%)?')}
              </p>

              {/* Kid Hint for Beginner Mode */}
              {diffConfig.hasVisualHints && currentProblem.kidHint && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-2.5 rounded-xl text-xs font-semibold my-2 text-right shadow-xs">
                  {currentProblem.kidHint}
                </div>
              )}

              {/* Mishna citation and study trigger for Scholar & Mishna modes */}
              {diffConfig.hasMishnaCitations && currentProblem.mishnaQuote && (
                <div className="bg-purple-50 border border-purple-200 text-purple-950 p-2.5 rounded-xl text-xs font-semibold my-2 flex items-center justify-between gap-2 text-right shadow-xs">
                  <span className="leading-snug">{currentProblem.mishnaQuote}</span>
                  {currentProblem.mishnaId && (
                    <button
                      onClick={() => openMishnaModal(currentProblem.mishnaId!)}
                      className="bg-purple-700 hover:bg-purple-800 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg shrink-0 flex items-center gap-1 shadow-xs transition-all"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>עיין במשנה</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Option Buttons */}
            <div className="grid grid-cols-2 gap-2.5 mb-4">
              {currentProblem.options.map((opt) => (
                <button
                  key={opt}
                  disabled={calcFeedback !== null && calcFeedback.isCorrect}
                  onClick={() => handleAnswerCalc(opt)}
                  className={`py-2.5 px-3 rounded-xl border font-bold text-xs sm:text-sm transition-all flex items-center justify-center gap-1.5 shadow-xs ${
                    selectedCalcAnswer === opt
                      ? calcFeedback?.isCorrect
                        ? 'bg-emerald-600 text-white border-emerald-600 font-extrabold'
                        : 'bg-rose-600 text-white border-rose-600 font-extrabold'
                      : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <Coins className="w-4 h-4 text-amber-500" />
                  <span>{opt} {t('coins', 'מטבעות')}</span>
                </button>
              ))}
            </div>

            {/* Feedback Message */}
            {calcFeedback && (
              <div
                className={`p-3.5 rounded-2xl border text-xs sm:text-sm font-semibold leading-relaxed mb-4 ${
                  calcFeedback.isCorrect
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    : 'bg-rose-50 border-rose-200 text-rose-950'
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm mb-1">
                  {calcFeedback.isCorrect ? <Check className="w-4 h-4 text-emerald-600" /> : <X className="w-4 h-4 text-rose-600" />}
                  <span>{calcFeedback.isCorrect ? t('calcCorrect', 'חישוב מדויק!') : t('calcIncorrect', 'חישוב שגוי')}</span>
                </div>
                <p className="text-xs">{calcFeedback.text}</p>

                {calcFeedback.isCorrect && currentCalcIndex < CALC_PROBLEMS.length - 1 && (
                  <button
                    onClick={handleNextCalcProblem}
                    className="mt-3 text-xs bg-slate-800 text-white px-3.5 py-1.5 rounded-xl font-bold hover:bg-slate-900 shadow-xs transition-all"
                  >
                    {t('nextCalcProblem', 'עבור לחישוב הבא ➔')}
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-600 text-center font-bold">
            {t('solvedCalcs', 'חישובים שנפתרו')}: {calcSolvedCount} / {CALC_PROBLEMS.length}
          </div>
        </div>

        {/* TASK 2: SACRIFICE LAWS HALAKHIC QUIZ */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between text-slate-800">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <span className="text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-xl">
                {t('mission', 'משימה')} 2
              </span>
              {completedTasks.includes('c1_scroll') && (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" /> {t('taskCompleted', 'הושלם!')}
                </span>
              )}
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-2 flex items-center gap-2">
              <Scroll className="w-5 h-5 text-blue-600" /> {t('c1QuizTitle', 'חידון הלכות קורבנות החג')}
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 font-medium mb-4 leading-relaxed">
              {t('c1QuizDesc', 'ענה על השאלות ההלכתיות כדי לחתום על מגילת קורבנות העלייה לרגל:')}
            </p>

            <div className="space-y-4 mb-4">
              {SACRIFICE_QUIZ.map((q) => {
                const isAnswered = quizAnswered[q.id] !== undefined;
                const selectedOpt = quizAnswered[q.id];
                const isCorrect = isAnswered && selectedOpt === q.correctOption;

                return (
                  <div key={q.id} className="bg-slate-50 border border-slate-200 p-4 rounded-2xl shadow-xs">
                    <p className="text-xs sm:text-sm font-bold text-slate-900 mb-2.5 leading-snug">
                      {q.id}. {q.question}
                    </p>

                    {/* Kid Hint for Beginner */}
                    {diffConfig.hasVisualHints && q.kidHint && (
                      <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-2 rounded-xl text-xs font-semibold mb-2.5 text-right shadow-xs">
                        {q.kidHint}
                      </div>
                    )}

                    {/* Mishna citation and study trigger for Scholar & Mishna */}
                    {diffConfig.hasMishnaCitations && q.mishnaQuote && (
                      <div className="bg-purple-50 border border-purple-200 text-purple-950 p-2 rounded-xl text-xs font-semibold mb-2.5 flex items-center justify-between gap-2 text-right shadow-xs">
                        <span className="leading-snug">{q.mishnaQuote}</span>
                        {q.mishnaId && (
                          <button
                            onClick={() => openMishnaModal(q.mishnaId!)}
                            className="bg-purple-700 hover:bg-purple-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 flex items-center gap-1 shadow-xs transition-all"
                          >
                            <BookOpen className="w-3 h-3" />
                            <span>עיין במשנה</span>
                          </button>
                        )}
                      </div>
                    )}

                    <div className="grid grid-cols-1 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = selectedOpt === optIdx;

                        return (
                          <button
                            key={optIdx}
                            disabled={isCorrect}
                            onClick={() => handleSelectQuizOption(q.id, optIdx)}
                            className={`p-2.5 rounded-xl text-xs sm:text-sm font-semibold text-right transition-all border ${
                              isCorrect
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

                    {isAnswered && (
                      isCorrect ? (
                        <p className="text-xs text-emerald-800 font-bold mt-2 pt-2 border-t border-emerald-200">
                          💡 {q.explanation}
                        </p>
                      ) : (
                        <div className="mt-2 text-xs font-bold text-rose-800 bg-rose-50 p-2 rounded-xl border border-rose-200 flex items-center gap-1.5">
                          <X className="w-4 h-4 text-rose-600" />
                          <span>{t('incorrect', 'תשובה שגויה! נסה שנית.')}</span>
                        </div>
                      )
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-600 text-center font-bold">
            {t('quizScoreLabel', 'ציון בחידון ההלכה')}: {quizScore} / {SACRIFICE_QUIZ.length} {t('correctAnswers', 'תשובות נכונות')}
          </div>
        </div>

        {/* TASK 3: PACKING BACKPACK & HALAKHIC PREREQUISITES */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between text-slate-800">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <span className="text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-xl">
                {t('mission', 'משימה')} 3
              </span>
              {completedTasks.includes('c1_pack') && (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" /> {t('taskCompleted', 'הושלם!')}
                </span>
              )}
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-2">{t('c1PackTitle', 'אריזת תרמיל המסע וטהרה')}</h3>

            <p className="text-xs sm:text-sm text-slate-600 font-medium mb-4 leading-relaxed">
              {t('c1PackDesc', 'ענה על השאלה ההלכתית עבור כל חפץ כדי לארוז אותו בתרמיל המסע:')}
            </p>

            <div className="space-y-3 mb-4">
              {packedGear.map((item) => {
                const isExpanded = activePackQuestionId === item.id;

                return (
                  <div
                    key={item.id}
                    className={`p-3.5 rounded-2xl border transition-all ${
                      item.packed
                        ? 'bg-emerald-50/70 border-emerald-300 shadow-xs'
                        : isExpanded
                        ? 'bg-blue-50/60 border-blue-300 shadow-xs'
                        : 'bg-slate-50/60 hover:bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5 flex-1">
                        <span className="text-2xl mt-0.5">{item.icon}</span>
                        <div>
                          <span className="text-xs sm:text-sm font-bold text-slate-900 block">{item.name}</span>
                          <span className="text-[11px] text-slate-500 font-medium block leading-snug mt-0.5">
                            📜 {item.halakhaRule}
                          </span>
                        </div>
                      </div>

                      {item.packed ? (
                        <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 shrink-0 bg-emerald-100/80 px-2.5 py-1 rounded-xl border border-emerald-300">
                          <CheckCircle2 className="w-4 h-4" /> {t('packedTag', 'ארוז!')}
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            soundManager.playClick();
                            setActivePackQuestionId(isExpanded ? null : item.id);
                          }}
                          className="text-xs bg-slate-800 hover:bg-slate-900 text-white px-3 py-1.5 rounded-xl font-bold shrink-0 transition-all shadow-xs active:scale-95"
                        >
                          {isExpanded ? t('closeQuestion', 'סגור שאלה') : t('answerAndPack', 'ענה וארוז ❓')}
                        </button>
                      )}
                    </div>

                    {/* Question Box when expanded and not packed */}
                    {!item.packed && (isExpanded || packedGear.filter(g => !g.packed)[0]?.id === item.id) && (
                      <div className="mt-3 pt-3 border-t border-slate-200 bg-white p-3.5 rounded-xl">
                        <p className="text-xs sm:text-sm font-bold text-slate-900 mb-2.5 leading-snug">
                          ❓ {item.question}
                        </p>

                        {/* Kid Hint for Beginner */}
                        {diffConfig.hasVisualHints && item.kidHint && (
                          <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-2 rounded-xl text-xs font-semibold mb-2.5 text-right shadow-xs">
                            {item.kidHint}
                          </div>
                        )}

                        {/* Mishna Citation and study trigger for Scholar & Mishna */}
                        {diffConfig.hasMishnaCitations && item.mishnaQuote && (
                          <div className="bg-purple-50 border border-purple-200 text-purple-950 p-2 rounded-xl text-xs font-semibold mb-2.5 flex items-center justify-between gap-2 text-right shadow-xs">
                            <span className="leading-snug">{item.mishnaQuote}</span>
                            {item.mishnaId && (
                              <button
                                onClick={() => openMishnaModal(item.mishnaId!)}
                                className="bg-purple-700 hover:bg-purple-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 flex items-center gap-1 shadow-xs transition-all"
                              >
                                <BookOpen className="w-3 h-3" />
                                <span>עיין במשנה</span>
                              </button>
                            )}
                          </div>
                        )}

                        <div className="space-y-1.5">
                          {item.options.map((opt, optIdx) => (
                            <button
                              key={optIdx}
                              onClick={() => handleAnswerPackQuestion(item.id, optIdx)}
                              className="w-full p-2.5 rounded-xl text-xs font-bold text-right bg-slate-50 hover:bg-blue-50/80 border border-slate-200 hover:border-blue-300 text-slate-800 transition-all leading-snug shadow-xs"
                            >
                              {opt}
                            </button>
                          ))}
                        </div>

                        {packFeedback && packFeedback.id === item.id && (
                          <div
                            className={`mt-2.5 p-2.5 rounded-xl text-xs font-bold ${
                              packFeedback.isCorrect
                                ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                                : 'bg-rose-50 text-rose-900 border border-rose-200'
                            }`}
                          >
                            {packFeedback.text}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Packed Success Explanation */}
                    {item.packed && (
                      <p className="text-xs text-emerald-800 font-bold mt-2 pt-1 border-t border-emerald-100">
                        💡 {item.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-600 text-center font-bold">
            {t('itemsPacked', 'חפצים שנארזו')}: {packedGear.filter((g) => g.packed).length} / 4
          </div>
        </div>

      </div>

      {/* OPTIONAL BONUS HALAKHIC QUIZ */}
      <OptionalBonusQuiz
        chapterTitle={chapterContent.c1.title}
        questions={chapterContent.c1.bonusQuestions.length > 0 ? chapterContent.c1.bonusQuestions.map((q, idx) => ({ ...q, id: `c1_b${idx+1}`, correctOption: CHAPTER_1_BONUS_QUESTIONS[idx]?.correctOption ?? 0 })) : CHAPTER_1_BONUS_QUESTIONS}
        onAddCoins={onAddCoins}
        onAddStars={onAddStars}
      />

      {/* Chapter Progress & Navigation */}
      <div className="flex items-center justify-between bg-white border border-slate-200 p-5 sm:p-6 rounded-3xl shadow-sm text-slate-800">
        <div>
          <span className="text-xs text-slate-500 font-bold block">{t('progressInChapter', 'התקדמות בפרק א\'')}</span>
          <span className="text-base sm:text-lg font-black text-slate-900">
            {completedTasks.filter((task) => task.startsWith('c1_')).length} / 3 {t('tasksCompleted', 'משימות הושלמו')}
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
          <span>{t('nextChapterBtn', 'צא לדרך לירושלים!')}</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
