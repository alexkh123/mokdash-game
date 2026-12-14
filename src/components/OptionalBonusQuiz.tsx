import React, { useState, useMemo } from 'react';
import { HelpCircle, Sparkles, Check, X, BookOpen } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { useLanguage } from '../context/LanguageContext';
import { shuffleQuestion } from '../utils/shuffle';

export interface BonusQuestion {
  id: string;
  source: string; // e.g., 'משנה מעשר שני', 'רמב"ם הלכות חגיגה'
  question: string;
  options: string[];
  correctOption: number;
  explanation: string;
}

interface OptionalBonusQuizProps {
  chapterTitle: string;
  questions: BonusQuestion[];
  onAddCoins: (amount: number) => void;
  onAddStars: (amount: number) => void;
}

export const OptionalBonusQuiz: React.FC<OptionalBonusQuizProps> = ({
  chapterTitle,
  questions,
  onAddCoins,
  onAddStars,
}) => {
  const { t } = useLanguage();
  const [answeredState, setAnsweredState] = useState<{ [qId: string]: number }>({});
  const [bonusCoinsEarned, setBonusCoinsEarned] = useState<number>(0);
  const [bonusStarsEarned, setBonusStarsEarned] = useState<number>(0);

  const shuffledQuestions = useMemo(() => {
    return questions.map((q) => shuffleQuestion(q));
  }, [questions]);

  const handleAnswerQuestion = (qId: string, optionIdx: number) => {
    const question = shuffledQuestions.find((q) => q.id === qId);
    if (!question) return;

    // Don't allow changing if already answered correctly
    if (answeredState[qId] === question.correctOption) return;

    const isCorrect = optionIdx === question.correctOption;

    if (isCorrect) {
      soundManager.playCoin();
      onAddCoins(10);
      onAddStars(10);
      setBonusCoinsEarned((prev) => prev + 10);
      setBonusStarsEarned((prev) => prev + 10);
    } else {
      soundManager.playClick();
    }

    setAnsweredState((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const answeredCount = Object.keys(answeredState).length;

  return (
    <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm text-slate-800 relative overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-5 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 shadow-xs shrink-0">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-black text-slate-900 font-heading">
                {t('bonusQuizTitle', 'אתגרי רשות הלכתיים - בונוס!')}
              </h3>
              <span className="bg-slate-100 text-slate-700 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-slate-200">
                {t('optionalTag', 'רשות! לא חובה למעבר')}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {t('bonusQuizDesc', 'שאלות מתוך ספרי ההלכה - תשובות נכונות מעניקות בונוס מטבעות וכוכבים!')}
            </p>
          </div>
        </div>

        {/* Bonus Counter */}
        <div className="bg-amber-50/70 border border-amber-200 px-3.5 py-1.5 rounded-xl flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-950 shadow-xs">
          <Sparkles className="w-4 h-4 text-amber-500" />
          <span>{t('earnedBonus', 'בונוס שנצבר')}: +{bonusCoinsEarned} {t('coins', 'מטבעות')} | +{bonusStarsEarned} {t('starsCount', 'כוכבים')}</span>
        </div>
      </div>

      {/* Questions List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {shuffledQuestions.map((q, idx) => {
          const isAnswered = answeredState[q.id] !== undefined;
          const selectedOption = answeredState[q.id];
          const isCorrect = isAnswered && selectedOption === q.correctOption;

          return (
            <div
              key={q.id}
              className={`p-4 rounded-2xl border flex flex-col justify-between transition-all ${
                isAnswered
                  ? isCorrect
                    ? 'bg-emerald-50/70 border-emerald-300 shadow-xs'
                    : 'bg-rose-50/70 border-rose-300 shadow-xs'
                  : 'bg-slate-50/60 border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                {/* Source & Question Number */}
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[11px] bg-slate-200/80 text-slate-800 font-bold px-2.5 py-0.5 rounded-lg flex items-center gap-1">
                    <BookOpen className="w-3 h-3 text-slate-600" />
                    {q.source}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">
                    {t('question', 'שאלה')} {idx + 1} {t('outOf', 'מתוך')} {questions.length}
                  </span>
                </div>

                <p className="text-sm font-bold text-slate-900 mb-3 leading-snug">
                  {q.question}
                </p>

                {/* Options */}
                <div className="space-y-2 mb-3">
                  {q.options.map((opt, optIdx) => {
                    const isOptSelected = selectedOption === optIdx;

                    return (
                      <button
                        key={optIdx}
                        disabled={isCorrect}
                        onClick={() => handleAnswerQuestion(q.id, optIdx)}
                        className={`w-full p-2.5 rounded-xl text-xs sm:text-sm font-semibold text-right transition-all border leading-snug ${
                          isCorrect
                            ? isOptSelected
                              ? 'bg-emerald-600 text-white border-emerald-600 font-bold shadow-xs'
                              : 'bg-white/60 text-slate-400 border-slate-200'
                            : isOptSelected
                            ? 'bg-rose-600 text-white border-rose-600 font-bold'
                            : 'bg-white hover:bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-700 shadow-xs'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Feedback & Explanation */}
              {isAnswered && (
                <div
                  className={`mt-2 p-3 rounded-xl text-xs font-semibold border ${
                    isCorrect
                      ? 'bg-emerald-100/70 text-emerald-900 border-emerald-300'
                      : 'bg-rose-100/70 text-rose-900 border-rose-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold mb-1">
                    {isCorrect ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-700" />
                        <span>{t('correctBonusMsg', 'נכון! קיבלת +10 מטבעות ו-+10 כוכבים!')}</span>
                      </>
                    ) : (
                      <>
                        <X className="w-4 h-4 text-rose-700" />
                        <span>{t('incorrect', 'תשובה שגויה! נסה שוב.')}</span>
                      </>
                    )}
                  </div>
                  {isCorrect && (
                    <p className="text-[11px] leading-relaxed opacity-90">💡 {q.explanation}</p>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 text-center text-xs font-medium text-slate-400">
        {t('answeredBonusCount', 'ענית על')} {answeredCount} {t('outOf', 'מתוך')} {questions.length} {t('bonusQuestionsCount', 'שאלות הבונוס בפרק זה')}
      </div>
    </div>
  );
};
