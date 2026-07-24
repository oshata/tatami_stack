
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Character, KanjiCharacter, Phase } from '../types';
import { Check, X, Trophy } from 'lucide-react';

interface QuizProps {
  data: (Character | KanjiCharacter)[];
  phase: Phase;
  onComplete: (score: number) => void;
  onExit: () => void;
}

export default function Quiz({ data, phase, onComplete, onExit }: QuizProps) {
  const [questions, setQuestions] = useState<(Character | KanjiCharacter)[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [options, setOptions] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  useEffect(() => {
    // Shuffle and pick 10 questions
    const shuffled = [...data].sort(() => 0.5 - Math.random()).slice(0, 10);
    setQuestions(shuffled);
    generateOptions(shuffled[0]);
  }, [data]);

  const generateOptions = (correctItem: Character | KanjiCharacter) => {
    const correctValue = phase.startsWith('kanji') ? (correctItem as KanjiCharacter).meaning : (correctItem as Character).romaji;
    const others = data
      .filter(item => item.char !== correctItem.char)
      .map(item => phase.startsWith('kanji') ? (item as KanjiCharacter).meaning : (item as Character).romaji)
      .sort(() => 0.5 - Math.random())
      .slice(0, 3);
    
    setOptions([...others, correctValue].sort(() => 0.5 - Math.random()));
  };

  const handleAnswer = (option: string) => {
    if (selectedOption) return;
    
    const correctValue = phase.startsWith('kanji') 
      ? (questions[currentIndex] as KanjiCharacter).meaning 
      : (questions[currentIndex] as Character).romaji;
    
    setSelectedOption(option);
    const correct = option === correctValue;
    setIsCorrect(correct);
    
    if (correct) setScore(s => s + 1);

    setTimeout(() => {
      if (currentIndex < questions.length - 1) {
        const nextIndex = currentIndex + 1;
        setCurrentIndex(nextIndex);
        generateOptions(questions[nextIndex]);
        setSelectedOption(null);
        setIsCorrect(null);
      } else {
        setShowResult(true);
      }
    }, 1000);
  };

  if (questions.length === 0) return null;

  if (showResult) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-[#131417] p-8 rounded-3xl shadow-2xl text-center max-w-md w-full border-2 border-[#2A2B31]"
      >
        <Trophy className="w-20 h-20 text-[#D4A336] mx-auto mb-4" />
        <h2 className="text-3xl font-bold text-[#E2DFD8] mb-2">Quiz Complete!</h2>
        <p className="text-[#9A948F] mb-6">You scored {score} out of {questions.length}</p>
        
        <div className="space-y-3">
          <button 
            onClick={() => onComplete(score)}
            className="w-full py-4 bg-[#2D1B8F] text-white rounded-xl font-bold hover:bg-[#5138ED] transition-colors shadow-lg"
          >
            Finish
          </button>
        </div>
      </motion.div>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="w-full max-w-lg">
      <div className="mb-8 flex justify-end items-center px-2">
        <div className="text-[#9A948F] font-mono text-sm">
          Question {currentIndex + 1} / {questions.length}
        </div>
      </div>

      <motion.div 
        key={currentIndex}
        initial={{ x: 20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className="bg-[#131417] p-8 rounded-3xl shadow-xl text-center mb-6 border-2 border-[#2A2B31]"
      >
        <span className="text-8xl font-bold text-[#E2DFD8]">{currentQuestion.char}</span>
      </motion.div>

      <div className="grid grid-cols-2 gap-4">
        {options.map((option, idx) => {
          const isSelected = selectedOption === option;
          const correctValue = phase.startsWith('kanji') 
            ? (currentQuestion as KanjiCharacter).meaning 
            : (currentQuestion as Character).romaji;
          const isCorrectOption = option === correctValue;

          let bgColor = 'bg-[#131417] hover:bg-[#2A2B31]';
          let borderColor = 'border-[#2A2B31]';
          let textColor = 'text-[#9A948F] hover:text-[#E2DFD8]';

          if (selectedOption) {
            if (isCorrectOption) {
              bgColor = 'bg-[#009966]/20';
              borderColor = 'border-[#009966]';
              textColor = 'text-[#009966]';
            } else if (isSelected) {
              bgColor = 'bg-[#FF3366]/20';
              borderColor = 'border-[#FF3366]';
              textColor = 'text-[#FF3366]';
            }
          }

          return (
            <motion.button
              key={idx}
              whileHover={{ scale: selectedOption ? 1 : 1.02 }}
              whileTap={{ scale: selectedOption ? 1 : 0.98 }}
              onClick={() => handleAnswer(option)}
              disabled={!!selectedOption}
              className={`p-6 rounded-2xl border-2 ${borderColor} ${bgColor} ${textColor} font-bold text-xl transition-all flex items-center justify-center relative overflow-hidden`}
            >
              {option}
              {selectedOption && isCorrectOption && (
                <Check className="absolute right-4 w-6 h-6 text-[#009966]" />
              )}
              {isSelected && !isCorrectOption && (
                <X className="absolute right-4 w-6 h-6 text-[#FF3366]" />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
