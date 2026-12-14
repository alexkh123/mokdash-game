import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { SupportedLanguage } from './LanguageContext';

export type TorahDifficulty = 'beginner' | 'scholar' | 'mishna';

export interface DifficultyConfig {
  id: TorahDifficulty;
  hebrewTitle: string;
  hebrewSubtitle: string;
  hebrewDescription: string;
  icon: string;
  badgeName: string;
  color: string;
  borderColor: string;
  bgColor: string;
  scoreMultiplier: number;
  hasVisualHints: boolean;
  hasMishnaCitations: boolean;
}

export const DIFFICULTY_CONFIGS: Record<TorahDifficulty, DifficultyConfig> = {
  beginner: {
    id: 'beginner',
    hebrewTitle: 'עולה צעיר (לילדים)',
    hebrewSubtitle: 'הסברים קלים ורמזים מאוירים',
    hebrewDescription: 'רמה פשוטה ומהנה המותאמת לילדים ולמתחילים: רמזים מאוירים, חישובים פשוטים וסיוע צמוד לאורך כל המסע!',
    icon: '🌱',
    badgeName: 'פרחי כהונה',
    color: '#16A34A',
    borderColor: '#15803D',
    bgColor: '#F0FDF4',
    scoreMultiplier: 1.0,
    hasVisualHints: true,
    hasMishnaCitations: false,
  },
  scholar: {
    id: 'scholar',
    hebrewTitle: 'עולה לרגל (למדן)',
    hebrewSubtitle: 'שאלות הלכתיות וחישוב חומש',
    hebrewDescription: 'רמה קלאסית ומאוזנת: שאלות מקיפות בהלכות העלייה, חישובי מעשר שני ודמאי, ובדיקת קורבנות לפי ההלכה.',
    icon: '📜',
    badgeName: 'חכם העלייה',
    color: '#D97706',
    borderColor: '#B45309',
    bgColor: '#FFFBEB',
    scoreMultiplier: 1.5,
    hasVisualHints: false,
    hasMishnaCitations: true,
  },
  mishna: {
    id: 'mishna',
    hebrewTitle: 'תלמיד חכם (בקיא במשנה)',
    hebrewSubtitle: 'דורש ידע במשנה וציטוטים מדויקים',
    hebrewDescription: 'רמה מאתגרת למתקדמים: שאלות הדורשות ידע מדויק במשניות (חגיגה, מעשר שני, שקלים, מנחות, סוכה, תמיד ומידות) וציטוטי חז"ל!',
    icon: '👑',
    badgeName: 'גאון המשנה',
    color: '#9333EA',
    borderColor: '#7E22CE',
    bgColor: '#FAF5FF',
    scoreMultiplier: 2.0,
    hasVisualHints: false,
    hasMishnaCitations: true,
  },
};

interface LocalizedDifficultyText {
  title: string;
  subtitle: string;
  desc: string;
  levelLabel: string;
}

export const LOCALIZED_DIFFICULTY: Record<SupportedLanguage, Record<TorahDifficulty, LocalizedDifficultyText>> = {
  he: {
    beginner: {
      title: 'עולה צעיר (לילדים)',
      subtitle: 'הסברים פשוטים ורמזים מאוירים',
      desc: 'רמה קלה וכיפית לילדים: רמזים ויזואליים, חישובים פשוטים ותמיכה מלאה.',
      levelLabel: 'רמה קלה',
    },
    scholar: {
      title: 'עולה לרגל (למדן)',
      subtitle: 'שאלות הלכה וחישוב חומש',
      desc: 'רמה מאוזנת: מושגי הלכה, חישוב מעשר שני ודיני המקדש.',
      levelLabel: 'רמה בינונית',
    },
    mishna: {
      title: 'תלמיד חכם (בקיא במשנה)',
      subtitle: 'דורש ידע מעמיק במשנה וציטוטים',
      desc: 'רמה מתקדמת הדורשת ידע במשניות השונות, דיוקי לשון חז"ל וסוגיות קודשים.',
      levelLabel: 'רמה קשה (משנה)',
    },
  },
  en: {
    beginner: {
      title: 'Young Pilgrim (Kids)',
      subtitle: 'Simple explanations & illustrated hints',
      desc: 'Easy & fun level for kids: visual hints, simplified math and full guidance.',
      levelLabel: 'Easy Level',
    },
    scholar: {
      title: 'Pilgrim Scholar (Intermediate)',
      subtitle: 'Halachic questions & Maaser calculation',
      desc: 'Balanced level: Halachic concepts, Second Tithe calculations & Temple laws.',
      levelLabel: 'Medium Level',
    },
    mishna: {
      title: 'Mishna Sage (Advanced)',
      subtitle: 'Requires deep Mishnaic knowledge & citations',
      desc: 'Advanced level requiring knowledge of the Mishna tractates, exact Tannaitic quotes & Temple laws.',
      levelLabel: 'Hard Level (Mishna)',
    },
  },
  ru: {
    beginner: {
      title: 'Юный паломник (Детский)',
      subtitle: 'Простые объяснения и наглядные подсказки',
      desc: 'Легкий и увлекательный уровень для детей: визуальные подсказки и простые расчеты.',
      levelLabel: 'Легкий уровень',
    },
    scholar: {
      title: 'Знаток заповедей (Средний)',
      subtitle: 'Вопросы алахи и расчет десятины',
      desc: 'Сбалансированный уровень: законы паломничества, выкуп Второй десятины и Храм.',
      levelLabel: 'Средний уровень',
    },
    mishna: {
      title: 'Знаток Мишны (Сложный)',
      subtitle: 'Требует глубоких знаний Мишны и цитат',
      desc: 'Продвинутый уровень, требующий глубоких знаний трактатов Мишны и точных формулировок.',
      levelLabel: 'Сложный (Мишна)',
    },
  },
  es: {
    beginner: {
      title: 'Joven Peregrino (Niños)',
      subtitle: 'Explicaciones sencillas y pistas visuales',
      desc: 'Nivel fácil y divertido para niños: pistas ilustradas y cálculos simples.',
      levelLabel: 'Nivel Fácil',
    },
    scholar: {
      title: 'Erudito Peregrino (Medio)',
      subtitle: 'Preguntas halájicas y cálculo del diezmo',
      desc: 'Nivel equilibrado: conceptos halájicos y leyes del Templo.',
      levelLabel: 'Nivel Medio',
    },
    mishna: {
      title: 'Sabio de la Mishná (Avanzado)',
      subtitle: 'Requiere conocimiento profundo de la Mishná',
      desc: 'Nivel avanzado que requiere dominio de los tratados de la Mishná y citas textuales.',
      levelLabel: 'Nivel Difícil (Mishná)',
    },
  },
  pt: {
    beginner: {
      title: 'Jovem Peregrino (Infantil)',
      subtitle: 'Explicações simples e dicas ilustradas',
      desc: 'Nível fácil e divertido para crianças: dicas visuais e cálculos simples.',
      levelLabel: 'Nível Fácil',
    },
    scholar: {
      title: 'Erudito Peregrino (Médio)',
      subtitle: 'Questões haláchicas e cálculo do dízimo',
      desc: 'Nível equilibrado: conceitos haláchicos e leis do Templo.',
      levelLabel: 'Nível Médio',
    },
    mishna: {
      title: 'Sábio da Mishná (Avançado)',
      subtitle: 'Requer conhecimento profundo da Mishná',
      desc: 'Nível avançado que requer domínio dos tratados da Mishná e citações textuais.',
      levelLabel: 'Nível Difícil (Mishná)',
    },
  },
  fr: {
    beginner: {
      title: 'Jeune Pèlerin (Enfants)',
      subtitle: 'Explications simples et indices visuels',
      desc: 'Niveau facile et ludique pour enfants: indices illustrés et calculs simples.',
      levelLabel: 'Niveau Facile',
    },
    scholar: {
      title: 'Érudit Pèlerin (Moyen)',
      subtitle: 'Questions de Halakha et calcul de la dîme',
      desc: 'Niveau équilibré: notions halakhiques et lois du Temple.',
      levelLabel: 'Niveau Moyen',
    },
    mishna: {
      title: 'Maître de la Mishna (Avancé)',
      subtitle: 'Exige une connaissance approfondie de la Mishna',
      desc: 'Niveau avancé exigeant la maîtrise des traités de la Mishna et des citations textuelles.',
      levelLabel: 'Niveau Difficile (Mishna)',
    },
  },
};

interface DifficultyContextType {
  difficulty: TorahDifficulty;
  setDifficulty: (level: TorahDifficulty) => void;
  config: DifficultyConfig;
  getDifficultyText: (lang: SupportedLanguage) => LocalizedDifficultyText;
  isDifficultyModalOpen: boolean;
  openDifficultyModal: () => void;
  closeDifficultyModal: () => void;
  activeMishnaId: string | null;
  openMishnaModal: (mishnaId: string) => void;
  closeMishnaModal: () => void;
}

const DifficultyContext = createContext<DifficultyContextType | undefined>(undefined);

const STORAGE_KEY = 'temple_game_difficulty_level';

export const DifficultyProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [difficulty, setDifficultyState] = useState<TorahDifficulty>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === 'beginner' || saved === 'scholar' || saved === 'mishna') {
        return saved;
      }
    } catch {
      // Ignore localStorage errors
    }
    return 'beginner'; // Default friendly level
  });

  const [isDifficultyModalOpen, setIsDifficultyModalOpen] = useState<boolean>(false);
  const [activeMishnaId, setActiveMishnaId] = useState<string | null>(null);

  const setDifficulty = (level: TorahDifficulty) => {
    setDifficultyState(level);
    try {
      localStorage.setItem(STORAGE_KEY, level);
    } catch {
      // Ignore
    }
  };

  const getDifficultyText = (lang: SupportedLanguage): LocalizedDifficultyText => {
    const table = LOCALIZED_DIFFICULTY[lang] || LOCALIZED_DIFFICULTY['he'];
    return table[difficulty] || table['beginner'];
  };

  const openDifficultyModal = () => setIsDifficultyModalOpen(true);
  const closeDifficultyModal = () => setIsDifficultyModalOpen(false);

  const openMishnaModal = (mishnaId: string) => setActiveMishnaId(mishnaId);
  const closeMishnaModal = () => setActiveMishnaId(null);

  return (
    <DifficultyContext.Provider
      value={{
        difficulty,
        setDifficulty,
        config: DIFFICULTY_CONFIGS[difficulty],
        getDifficultyText,
        isDifficultyModalOpen,
        openDifficultyModal,
        closeDifficultyModal,
        activeMishnaId,
        openMishnaModal,
        closeMishnaModal,
      }}
    >
      {children}
    </DifficultyContext.Provider>
  );
};

export function useDifficulty(): DifficultyContextType {
  const context = useContext(DifficultyContext);
  if (!context) {
    throw new Error('useDifficulty must be used within a DifficultyProvider');
  }
  return context;
}
