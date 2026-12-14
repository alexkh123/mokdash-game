import React, { useState, useEffect, useMemo } from 'react';
import { Music, CheckCircle2, ArrowLeft, Heart, Compass, Sparkles, HelpCircle, Check, X, BookOpen } from 'lucide-react';
import { soundManager } from '../utils/audio';
import { OptionalBonusQuiz, BonusQuestion } from './OptionalBonusQuiz';
import { useLanguage } from '../context/LanguageContext';
import { useDifficulty } from '../context/DifficultyContext';
import { getChapterContent } from '../data/localizedChapterContent';
import { getChapter2Questions } from '../data/localizedQuestions';
import { shuffleQuestion } from '../utils/shuffle';

const CHAPTER_2_BONUS_QUESTIONS: BonusQuestion[] = [
  {
    id: 'c2_b1',
    source: 'משנה מעשר שני פ"ד מ"א',
    question: 'מה הדין אם עולה לרגל מצא בדרך לירושלים מעות (מטבעות) פזורות בזמן החג?',
    options: [
      'המעות שנמצאו בדרך לירושלים בחזקת מעשר שני הן בזמן הרגל',
      'המעות שייכות למוצאן כחולין גמורים',
      'חייב להקדישן לבדק הבית',
      'אסור לנגוע בהן כלל',
    ],
    correctOption: 0,
    explanation: 'חכמים גזרו שבזמן הרגל מעות שנמצאו בדרך לירושלים בחזקת מעשר שני הן, מפני שרוב הנוסעים נושאים מעשר שני.',
  },
  {
    id: 'c2_b2',
    source: 'ספר שמות ל"ד / מכילתא',
    question: 'מהי ההבטחה האלוהית בתורה לגבי שמירת הנכסים בזמן שכל העם עולה לרגל?',
    options: [
      '"ולא יחמוד איש את ארצך בעלותך לראות את פני ה\'"',
      '"וכיפר בעד ביתו ובעד כל קהל ישראל"',
      '"ופנית בבוקר והלכת לאוהליך"',
      '"כי ירחיב ה\' את גבולך"',
    ],
    correctOption: 0,
    explanation: 'התורה מבטיחה נס שבעת העלייה לרגל האויבים והשכנים לא יחמדו ולא יתקפו את נכסי העולים לרגל.',
  },
  {
    id: 'c2_b3',
    source: 'משנה פסחים פ"ד מ"ח',
    question: 'כיצד היו אנשי יריחו מקבלים ומכבדים את שיירות העולים לרגל שעברו בעירם?',
    options: [
      'היו מגישים להם מים וקציעות (תאנים מיובשות) בחינם',
      'היו גובים ממנם מס דרכים',
      'היו מלווים אותם בתוף ומחול עד שער ירושלים',
      'היו סוגרים את שערי העיר',
    ],
    correctOption: 0,
    explanation: 'אנשי יריחו היו ידועים בהכנסת אורחים מופלאה לעולים לרגל והגישו להם מים ומזון לדרך.',
  },
];

interface Chapter2RoadProps {
  onAddCoins?: (amount: number) => void;
  onAddStars: (amount: number) => void;
  onCompleteTask: (taskId: string) => void;
  onNextChapter: () => void;
  completedTasks: string[];
}

export const Chapter2Road: React.FC<Chapter2RoadProps> = ({
  onAddCoins = (_amount: number) => {},
  onAddStars,
  onCompleteTask,
  onNextChapter,
  completedTasks,
}) => {
  const { language, t } = useLanguage();
  const { difficulty, config: diffConfig, openMishnaModal } = useDifficulty();
  const chapterContent = getChapterContent(language);
  const localizedQ = useMemo(() => getChapter2Questions(language), [language]);

  // Rhythm Song Game State
  const [songProgress, setSongProgress] = useState<number>(0);
  const [activeBeat, setActiveBeat] = useState<number>(1);
  const [songVerse, setSongVerse] = useState<string>('שִׁיר הַמַּעֲלוֹת לְדָוִד – שָׂמַחְתִּי בְּאֹמְרִים לִי בֵּית ה\' נֵלֵךְ!');
  const [isPlayingSongAudio, setIsPlayingSongAudio] = useState<boolean>(false);

  // Hospitality & Demai Tithing Quiz State
  const [sharedWater, setSharedWater] = useState<boolean>(false);
  const [demaiQuizAnswered, setDemaiQuizAnswered] = useState<boolean>(false);
  const [selectedDemaiOption, setSelectedDemaiOption] = useState<number | null>(null);

  const demaiQuestion = useMemo(() => shuffleQuestion(localizedQ.demaiQuestion), [localizedQ.demaiQuestion]);

  // Pilgrimage Halakhot Overlook Trivia State
  const [overlookQuizAnswered, setOverlookQuizAnswered] = useState<boolean>(false);
  const [selectedOverlookOption, setSelectedOverlookOption] = useState<number | null>(null);

  const overlookQuestion = useMemo(() => shuffleQuestion(localizedQ.overlookQuestion), [localizedQ.overlookQuestion]);

  // Rhythm beat ticker
  useEffect(() => {
    if (songProgress >= 10) return;
    const interval = setInterval(() => {
      setActiveBeat((prev) => (prev % 4) + 1);
    }, 900);
    return () => clearInterval(interval);
  }, [songProgress]);

  const handlePlayFullSong = () => {
    setIsPlayingSongAudio(true);
    onAddStars(10);
    soundManager.playSongOfAscents((verseText, progressPercent) => {
      setSongVerse(verseText);
      const prog = Math.round(progressPercent / 10);
      setSongProgress((prev) => Math.max(prev, prog));
      if (progressPercent >= 75) {
        setIsPlayingSongAudio(false);
        soundManager.playSuccess();
        onCompleteTask('c2_song');
      }
    });
  };

  const handleTapBeat = (beatNumber: number) => {
    if (beatNumber === activeBeat) {
      soundManager.playHarpNote(440 + beatNumber * 100);
      const nextProgress = songProgress + 2;
      setSongProgress(nextProgress);
      onAddStars(3);

      let currentText = songVerse;
      if (nextProgress === 4) {
        currentText = 'עֹמְדוֹת הָיוּ רַגְלֵינוּ בִּשְׁעָרַיִךְ יְרוּשָׁלָםִ!';
        setSongVerse(currentText);
      } else if (nextProgress === 8) {
        currentText = 'יְרוּשָׁלַםִ הַבְּנוּיָה כְּעִיר שֶׁחֻבְּרָה לָהּ יַחְדָּו!';
        setSongVerse(currentText);
      }

      // Speak Hebrew verse aloud on beat click
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(currentText);
        utterance.lang = 'he-IL';
        utterance.rate = 1.0;
        window.speechSynthesis.speak(utterance);
      }

      if (nextProgress >= 10) {
        soundManager.playSuccess();
        onCompleteTask('c2_song');
      }
    } else {
      soundManager.playClick();
    }
  };

  const handleShareWater = () => {
    soundManager.playSuccess();
    setSharedWater(true);
    onAddStars(5);
    if (demaiQuizAnswered) {
      onCompleteTask('c2_hospitality');
    }
  };

  const handleAnswerDemaiQuiz = (optIdx: number) => {
    if (selectedDemaiOption === demaiQuestion.correctOption) return;

    setSelectedDemaiOption(optIdx);
    setDemaiQuizAnswered(true);

    if (optIdx === demaiQuestion.correctOption) {
      // Correct: Demai (מעשר שני ותרומת מעשר מספק)
      soundManager.playCoin();
      onAddStars(10);
      if (sharedWater) {
        onCompleteTask('c2_hospitality');
      }
    } else {
      soundManager.playClick();
    }
  };

  const handleAnswerOverlookQuiz = (optIdx: number) => {
    if (selectedOverlookOption === overlookQuestion.correctOption) return;

    setSelectedOverlookOption(optIdx);
    setOverlookQuizAnswered(true);

    if (optIdx === overlookQuestion.correctOption) {
      // Correct: חרש, שוטה, קטן וסומא
      soundManager.playTrumpetFanfare();
      onAddStars(15);
      onCompleteTask('c2_overlook');
    } else {
      soundManager.playClick();
    }
  };

  const canProgress =
    completedTasks.includes('c2_song') &&
    completedTasks.includes('c2_hospitality') &&
    completedTasks.includes('c2_overlook');

  return (
    <div className="space-y-6">
      {/* Intro Banner */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-sm text-slate-800">
        <h2 className="text-xl sm:text-2xl font-black font-heading mb-1 text-slate-900">
          {chapterContent.c2.title}
        </h2>
        <p className="text-sm sm:text-base font-medium text-slate-600 leading-relaxed">
          {chapterContent.c2.subTitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* TASK 1: RHYTHM SONG GAME */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between text-slate-800">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <span className="text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-xl">
                {t('mission', 'משימה')} 1
              </span>
              {completedTasks.includes('c2_song') && (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" /> {t('taskCompleted', 'הושלם!')}
                </span>
              )}
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-2 flex items-center gap-2">
              <Music className="w-5 h-5 text-blue-600" /> {t('c2SongTitle', 'שירת שירי המעלות')}
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 font-medium mb-4 leading-relaxed">
              {t('c2SongDesc', 'לחץ על התוף כשהוא מהבהב בקצב כדי לשיר עם השיירה העולה לירושלים:')}
            </p>

            {/* Song Verse Box */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl mb-4 text-center shadow-xs">
              <p className="text-xs sm:text-sm font-bold text-slate-900 leading-relaxed">
                &ldquo;{songVerse}&rdquo;
              </p>
            </div>

            {/* Play Audio Song Button */}
            <button
              onClick={handlePlayFullSong}
              disabled={isPlayingSongAudio}
              className={`w-full mb-4 py-2.5 px-3 rounded-xl font-bold text-xs border shadow-xs transition-all flex items-center justify-center gap-2 ${
                isPlayingSongAudio
                  ? 'bg-blue-50 text-blue-800 border-blue-300 animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-900 text-white border-slate-800 active:scale-98'
              }`}
            >
              <span>{isPlayingSongAudio ? t('songPlaying', '🔊 מנגן ושר את השיר בקול...') : t('playSongBtn', '🔊 השמע את השיר בנגינה ושירה בפועל 🎵')}</span>
            </button>

            {/* Rhythm Buttons 1-4 */}
            <div className="grid grid-cols-4 gap-2 mb-4">
              {[1, 2, 3, 4].map((b) => {
                const isActive = activeBeat === b;
                return (
                  <button
                    key={b}
                    onClick={() => handleTapBeat(b)}
                    className={`py-3 rounded-xl font-bold text-sm border transition-all flex flex-col items-center gap-1 shadow-xs ${
                      isActive
                        ? 'bg-blue-600 text-white border-blue-600 scale-105 shadow-md animate-pulse'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <span>🥁</span>
                    <span className="text-xs font-black">{b}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-600 font-bold">
              <span>{t('songProgress', 'התקדמות השיר')}</span>
              <span>{Math.min(100, songProgress * 10)}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden border border-slate-200">
              <div
                className="bg-blue-600 h-full transition-all duration-300 rounded-full"
                style={{ width: `${Math.min(100, songProgress * 10)}%` }}
              />
            </div>
          </div>
        </div>

        {/* TASK 2: HOSPITALITY & DEMAI TITHING QUIZ */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between text-slate-800">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <span className="text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-xl">
                {t('mission', 'משימה')} 2
              </span>
              {completedTasks.includes('c2_hospitality') && (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" /> {t('taskCompleted', 'הושלם!')}
                </span>
              )}
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-2 flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-500" /> {t('c2HospitalityTitle', 'הכנסת אורחים והלכות דמאי')}
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 font-medium mb-4 leading-relaxed">
              {t('c2HospitalityDesc', 'שתף מים עם הנוסעים וענה על שאלה בהלכות פירות פונדק ("דמאי"):')}
            </p>

            <button
              disabled={sharedWater}
              onClick={handleShareWater}
              className={`w-full p-3 rounded-2xl border text-right transition-all flex items-center justify-between mb-4 ${
                sharedWater
                  ? 'bg-emerald-50/70 border-emerald-300'
                  : 'bg-slate-50 hover:bg-slate-100 border-slate-200 shadow-xs active:scale-98'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">🥤</span>
                <div>
                  <span className="text-xs sm:text-sm font-bold text-slate-900 block">{t('serveWaterBtn', 'השקה מים קרים לעולים לרגל')}</span>
                  <span className="text-[11px] text-slate-500 font-medium">{t('serveWaterSub', 'מצוות הכנסת אורחים במעלה ההר')}</span>
                </div>
              </div>
              {sharedWater ? (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-100 px-2 py-0.5 rounded-lg border border-emerald-300">
                  <CheckCircle2 className="w-3.5 h-3.5" /> שותף!
                </span>
              ) : (
                <span className="text-xs bg-slate-800 text-white px-2.5 py-1 rounded-xl font-bold">{t('shareWaterTag', 'שתף מים')}</span>
              )}
            </button>

            {/* Demai Quiz Box */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl shadow-xs">
              <p className="text-xs sm:text-sm font-bold text-slate-900 mb-2.5 leading-snug">
                {demaiQuestion.question}
              </p>

              {/* Kid Hint */}
              {diffConfig.hasVisualHints && demaiQuestion.kidHint && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-2 rounded-xl text-xs font-semibold mb-2.5 text-right shadow-xs">
                  {demaiQuestion.kidHint}
                </div>
              )}

              {/* Mishna Citation */}
              {diffConfig.hasMishnaCitations && demaiQuestion.mishnaQuote && (
                <div className="bg-purple-50 border border-purple-200 text-purple-950 p-2 rounded-xl text-xs font-semibold mb-2.5 flex items-center justify-between gap-2 text-right shadow-xs">
                  <span className="leading-snug">{demaiQuestion.mishnaQuote}</span>
                  {demaiQuestion.mishnaId && (
                    <button
                      onClick={() => openMishnaModal(demaiQuestion.mishnaId!)}
                      className="bg-purple-700 hover:bg-purple-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 flex items-center gap-1 shadow-xs transition-all"
                    >
                      <BookOpen className="w-3 h-3" />
                      <span>עיין במשנה</span>
                    </button>
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                {demaiQuestion.options.map((opt, optIdx) => {
                  const isSelected = selectedDemaiOption === optIdx;
                  const isDemaiCorrect = selectedDemaiOption === demaiQuestion.correctOption;

                  return (
                    <button
                      key={optIdx}
                      disabled={isDemaiCorrect}
                      onClick={() => handleAnswerDemaiQuiz(optIdx)}
                      className={`w-full p-2.5 rounded-xl text-xs sm:text-sm font-semibold text-right transition-all border ${
                        isDemaiCorrect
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

              {demaiQuizAnswered && (
                selectedDemaiOption === demaiQuestion.correctOption ? (
                  <p className="text-xs text-emerald-800 font-bold mt-2.5 pt-2 border-t border-emerald-200">
                    💡 {t('demaiExplanation', 'לפי המשנה במסכת דמאי: עמי הארץ נחשדו שלא להפריש מעשר שני ותרומת מעשר, ולכן האוכל אצלם מעשר דמאי!')}
                  </p>
                ) : (
                  <div className="mt-2.5 text-xs font-bold text-rose-800 bg-rose-50 p-2 rounded-xl border border-rose-200 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-600" />
                    <span>{t('incorrect', 'תשובה שגויה! נסה שנית.')}</span>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-600 text-center font-bold mt-3">
            {t('statusLabel', 'סטטוס')}: {sharedWater && demaiQuizAnswered ? t('completedExcellence', 'הושלם בהצטיינות!') : t('hospitalityPrompt', 'השקה מים וענה על שאלת דמאי')}
          </div>
        </div>

        {/* TASK 3: JERUSALEM LOOKOUT & PILGRIMAGE TRIVIA */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-sm flex flex-col justify-between text-slate-800">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <span className="text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-xl">
                {t('mission', 'משימה')} 3
              </span>
              {completedTasks.includes('c2_overlook') && (
                <span className="text-xs text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-4 h-4" /> {t('taskCompleted', 'הושלם!')}
                </span>
              )}
            </div>

            <h3 className="text-lg font-black text-slate-900 mb-2 flex items-center gap-2">
              <Compass className="w-5 h-5 text-blue-600" /> {t('c2OverlookTitle', 'תצפית הר הצופים והלכות הראייה')}
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 font-medium mb-4 leading-relaxed">
              {t('c2OverlookDesc', 'מול חומות ירושלים, ענה על שאלת המשנה במסכת חגיגה (פ"א מ"א):')}
            </p>

            {/* Overlook Quiz Box */}
            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl shadow-xs mb-3">
              <p className="text-xs sm:text-sm font-bold text-slate-900 mb-2.5 leading-snug">
                {overlookQuestion.question}
              </p>

              {/* Kid Hint */}
              {diffConfig.hasVisualHints && overlookQuestion.kidHint && (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-950 p-2 rounded-xl text-xs font-semibold mb-2.5 text-right shadow-xs">
                  {overlookQuestion.kidHint}
                </div>
              )}

              {/* Mishna Citation */}
              {diffConfig.hasMishnaCitations && overlookQuestion.mishnaQuote && (
                <div className="bg-purple-50 border border-purple-200 text-purple-950 p-2 rounded-xl text-xs font-semibold mb-2.5 flex items-center justify-between gap-2 text-right shadow-xs">
                  <span className="leading-snug">{overlookQuestion.mishnaQuote}</span>
                  {overlookQuestion.mishnaId && (
                    <button
                      onClick={() => openMishnaModal(overlookQuestion.mishnaId!)}
                      className="bg-purple-700 hover:bg-purple-800 text-white text-[10px] font-bold px-2 py-0.5 rounded-lg shrink-0 flex items-center gap-1 shadow-xs transition-all"
                    >
                      <BookOpen className="w-3 h-3" />
                      <span>עיין במשנה</span>
                    </button>
                  )}
                </div>
              )}

              <div className="space-y-1.5">
                {overlookQuestion.options.map((opt, optIdx) => {
                  const isSelected = selectedOverlookOption === optIdx;
                  const isOverlookCorrect = selectedOverlookOption === overlookQuestion.correctOption;

                  return (
                    <button
                      key={optIdx}
                      disabled={isOverlookCorrect}
                      onClick={() => handleAnswerOverlookQuiz(optIdx)}
                      className={`w-full p-2.5 rounded-xl text-xs sm:text-sm font-semibold text-right transition-all border ${
                        isOverlookCorrect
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

              {overlookQuizAnswered && (
                selectedOverlookOption === overlookQuestion.correctOption ? (
                  <p className="text-xs text-emerald-800 font-bold mt-2.5 pt-2 border-t border-emerald-200">
                    💡 {t('overlookExplanation', '"הכל חייבין בראייה, חוץ מחרש שוטה וקטן... ומי שאינו יכול לעלות ברגליו"!')}
                  </p>
                ) : (
                  <div className="mt-2.5 text-xs font-bold text-rose-800 bg-rose-50 p-2 rounded-xl border border-rose-200 flex items-center gap-1.5">
                    <X className="w-4 h-4 text-rose-600" />
                    <span>{t('incorrect', 'תשובה שגויה! נסה שנית.')}</span>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="text-xs bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-slate-600 text-center font-bold">
            ברכת המקום: {overlookQuizAnswered ? 'שנאמרה בהצטיינות! ✨' : 'ענה על שאלת הראייה'}
          </div>
        </div>

      </div>

      {/* OPTIONAL BONUS HALAKHIC QUIZ */}
      <OptionalBonusQuiz
        chapterTitle={chapterContent.c2.title}
        questions={chapterContent.c2.bonusQuestions.length > 0 ? chapterContent.c2.bonusQuestions.map((q, idx) => ({ ...q, id: `c2_b${idx+1}`, correctOption: CHAPTER_2_BONUS_QUESTIONS[idx]?.correctOption ?? 0 })) : CHAPTER_2_BONUS_QUESTIONS}
        onAddCoins={onAddCoins}
        onAddStars={onAddStars}
      />

      {/* Chapter Progress & Navigation */}
      <div className="flex items-center justify-between bg-white border border-slate-200 p-5 sm:p-6 rounded-3xl shadow-sm text-slate-800">
        <div>
          <span className="text-xs text-slate-500 font-bold block">{t('progressInChapter', 'התקדמות בפרק ב\'')}</span>
          <span className="text-base sm:text-lg font-black text-slate-900">
            {completedTasks.filter((task) => task.startsWith('c2_')).length} / 3 {t('tasksCompleted', 'משימות הושלמו')}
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
          <span>{t('nextChapterBtn', 'היכנס לירושלים!')}</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
