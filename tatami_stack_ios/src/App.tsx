/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Phase, StudyGroup } from './types';
import { HIRAGANA_DATA, KATAKANA_DATA, KANJI_1_DATA, KANJI_2_DATA, KANJI_3_DATA, KANJI_4_DATA } from './data';
import MainMenu from './components/MainMenu';
import SubMenu from './components/SubMenu';
import Flashcard from './components/Flashcard';
import Quiz from './components/Quiz';
import { LayoutGrid, List } from 'lucide-react';

export default function App() {
  const [currentPhase, setCurrentPhase] = useState<Phase | null>(null);
  const [currentGroup, setCurrentGroup] = useState<StudyGroup | 'all' | null>(null);
  const [viewMode, setViewMode] = useState<'main-menu' | 'sub-menu' | 'study' | 'quiz'>('main-menu');
  const [cardIndex, setCardIndex] = useState(0);

  const handleSelectPhase = (phase: Phase) => {
    setCurrentPhase(phase);
    setViewMode('sub-menu');
  };

  const handleSelectGroup = (group: StudyGroup | 'all') => {
    setCurrentGroup(group);
    setViewMode('study');
    setCardIndex(0);
  };

  const handleStartQuiz = () => {
    setViewMode('quiz');
  };

  const handleBackToMain = () => {
    setCurrentPhase(null);
    setCurrentGroup(null);
    setViewMode('main-menu');
  };

  const handleBackToSub = () => {
    setCurrentGroup(null);
    setViewMode('sub-menu');
  };

  const getFilteredData = () => {
    if (!currentPhase) return [];
    let baseData = [];
    if (currentPhase === 'hiragana') baseData = HIRAGANA_DATA;
    else if (currentPhase === 'katakana') baseData = KATAKANA_DATA;
    else if (currentPhase === 'kanji1') baseData = KANJI_1_DATA;
    else if (currentPhase === 'kanji2') baseData = KANJI_2_DATA;
    else if (currentPhase === 'kanji3') baseData = KANJI_3_DATA;
    else if (currentPhase === 'kanji4') baseData = KANJI_4_DATA;

    if (currentGroup === 'all' || !currentGroup) return baseData;
    return baseData.slice(currentGroup.range[0], currentGroup.range[1]);
  };

  const data = getFilteredData();

  const handleNext = () => {
    if (cardIndex < data.length - 1) {
      setCardIndex(prev => prev + 1);
    } else {
      setCardIndex(0);
    }
  };

  const handleBack = () => {
    if (cardIndex > 0) {
      setCardIndex(prev => prev - 1);
    } else {
      setCardIndex(data.length - 1);
    }
  };

  const formatPhase = (phase: Phase | null) => {
    if (!phase) return '';
    if (phase.startsWith('kanji')) {
      return `KANJI ${phase.replace('kanji', '')}`;
    }
    return phase.toUpperCase();
  };

  return (
    <div className="min-h-screen bg-[#1D1918] text-[#E2DFD8] font-sans selection:bg-[#FF3366]/30 selection:text-[#FF3366]">
      <main className="relative z-10 min-h-screen flex flex-col items-center justify-center p-4">
        <AnimatePresence mode="wait">
          {viewMode === 'main-menu' && (
            <motion.div
              key="main-menu"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="w-full flex justify-center"
            >
              <MainMenu onSelectPhase={handleSelectPhase} />
            </motion.div>
          )}

          {viewMode === 'sub-menu' && currentPhase && (
            <motion.div
              key="sub-menu"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full flex justify-center"
            >
              <SubMenu 
                phase={currentPhase} 
                onSelectGroup={handleSelectGroup} 
                onStartQuiz={handleStartQuiz}
                onBackToMain={handleBackToMain}
              />
            </motion.div>
          )}

          {viewMode === 'quiz' && currentPhase && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex flex-col items-center w-full max-w-2xl"
            >
              <div className="w-full grid grid-cols-3 items-center mb-2">
                <div className="flex justify-start">
                  <button 
                    onClick={handleBackToMain}
                    className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-bold transition-colors text-sm"
                  >
                    <LayoutGrid className="w-4 h-4 mr-1.5" />
                    Main Menu
                  </button>
                </div>
                <div className="text-center">
                  <h2 className="text-lg font-black uppercase tracking-widest text-[#E2DFD8] leading-none">
                    {formatPhase(currentPhase)} Quiz
                  </h2>
                </div>
                <div className="flex justify-end">
                  <button 
                    onClick={handleBackToSub}
                    className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-bold transition-colors text-sm"
                  >
                    <List className="w-4 h-4 mr-1.5" />
                    Sub Menu
                  </button>
                </div>
              </div>

              <Quiz 
                data={getFilteredData()} 
                phase={currentPhase} 
                onComplete={() => setViewMode('sub-menu')}
                onExit={handleBackToSub}
              />
            </motion.div>
          )}

          {viewMode === 'study' && currentPhase && (
            <motion.div
              key="study"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex flex-col items-center w-full max-w-lg"
            >
              <div className="w-full grid grid-cols-3 items-center mb-2">
                <div className="flex justify-start">
                  <button 
                    onClick={handleBackToMain}
                    className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-bold transition-colors text-sm"
                  >
                    <LayoutGrid className="w-4 h-4 mr-1.5" />
                    Main Menu
                  </button>
                </div>
                <div className="text-center flex flex-col gap-0.5">
                  <h3 className="text-sm font-black uppercase tracking-widest text-[#E2DFD8] leading-none">
                    {formatPhase(currentPhase)}
                  </h3>
                  <div className="min-h-[2rem] flex items-center justify-center">
                    <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-[#6482FF] leading-tight text-center max-w-[180px]">
                      {currentGroup === 'all' ? 'All Characters' : currentGroup?.name}
                    </h2>
                  </div>
                  <p className="text-[10px] text-[#9A948F] font-mono font-bold tracking-tighter">
                    {cardIndex + 1} / {data.length}
                  </p>
                </div>
                <div className="flex justify-end">
                  <button 
                    onClick={handleBackToSub}
                    className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-bold transition-colors text-sm"
                  >
                    <List className="w-4 h-4 mr-1.5" />
                    Sub Menu
                  </button>
                </div>
              </div>

              <Flashcard 
                item={data[cardIndex]} 
                isKanji={currentPhase.startsWith('kanji')} 
                isFirst={cardIndex === 0}
                onNext={handleNext}
                onBack={handleBack}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
