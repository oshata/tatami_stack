import React, { useState, useRef, useEffect } from 'react';
import { FlashcardItem } from '../types';
import CharacterCanvas, { CharacterCanvasHandle } from './CharacterCanvas';
import { Trash2, Eye, EyeOff, HelpCircle, ChevronRight, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FlashcardProps {
  item: FlashcardItem;
  onNext: () => void;
  onBack: () => void;
  isKanji?: boolean;
  isFirst?: boolean;
}

const Flashcard: React.FC<FlashcardProps> = ({ item, onNext, onBack, isKanji, isFirst = false }) => {
  const [isRevealed, setIsRevealed] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showStrokeOrder, setShowStrokeOrder] = useState(true);
  const canvasRef = useRef<CharacterCanvasHandle>(null);

  // Reset states when item changes
  useEffect(() => {
    setIsRevealed(false);
    setShowHint(false);
    canvasRef.current?.clear();
  }, [item.char, item.word, item.question, item.id]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      switch (e.key) {
        case 'ArrowRight':
          e.preventDefault();
          onNext();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          if (!isFirst) onBack();
          break;
        case 'ArrowUp':
          e.preventDefault();
          setIsRevealed(true);
          break;
        case 'ArrowDown':
          e.preventDefault();
          setShowHint(prev => !prev);
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onNext, onBack, isFirst]);

  const isGrammar = item.type === 'grammar';

  return (
    <div className="flex flex-col w-full bg-[#131417] rounded-3xl shadow-xl overflow-hidden border border-[#2A2B31]">
      {/* Top Section: Character & Canvas */}
      <div className="relative aspect-[1/0.95] bg-transparent flex items-center justify-center border-b border-[#2A2B31]">
        {!isGrammar && (
          <>
            <div className="relative w-64 h-64 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-[10rem] font-medium text-[#E2DFD8] opacity-20 select-none leading-none">
                  {item.char || item.word}
                </span>
              </div>
              
              <div className="absolute inset-0 z-10">
                <CharacterCanvas ref={canvasRef} character={item} showStrokeOrder={showStrokeOrder} />
              </div>
            </div>

            {/* Stroke Order Toggle Button */}
            <button
              onClick={() => setShowStrokeOrder(!showStrokeOrder)}
              className="absolute bottom-4 left-4 p-3 bg-[#131417] text-[#9A948F] hover:text-[#E2DFD8] rounded-xl shadow-lg border border-[#2A2B31] transition-all active:scale-95 hover:bg-[#2A2B31] z-30"
              title={showStrokeOrder ? "Hide Stroke Order" : "Show Stroke Order"}
            >
              {showStrokeOrder ? <EyeOff size={24} /> : <Eye size={24} />}
            </button>

            {/* Manual Clear Button */}
            <button
              onClick={() => canvasRef.current?.clear()}
              className="absolute bottom-4 right-4 p-3 bg-[#131417] text-[#9A948F] hover:text-[#E2DFD8] rounded-xl shadow-lg border border-[#2A2B31] transition-all active:scale-95 hover:bg-[#2A2B31] z-30"
              aria-label="Clear drawing"
            >
              <Trash2 size={24} />
            </button>
          </>
        )}

        {/* Prompt Text for Grammar or Vocab overlay */}
        {(item.word || item.question) && (
          <div className={`absolute inset-0 flex items-center justify-center p-8 text-center ${!isGrammar ? 'pointer-events-none' : ''}`}>
            <h2 className="text-3xl font-bold text-[#E2DFD8] leading-relaxed">
              {item.word || item.question}
            </h2>
          </div>
        )}

        {/* Stroke Order Indicator */}
        {item.strokeCount && (
          <div className="absolute top-4 right-4 px-3 py-1 bg-[#2A2B31] rounded-full text-[10px] font-black text-[#9A948F] uppercase tracking-widest">
            Stroke Order: {item.strokeCount}
          </div>
        )}
      </div>

      {/* Middle Section: Revealable Answer */}
      <div className="h-28 shrink-0 flex flex-col items-center justify-center p-3 space-y-1">
        <div className="h-full flex items-center justify-center w-full">
          <AnimatePresence mode="wait">
            {!isRevealed ? (
              <motion.button
                key="reveal-btn"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                onClick={() => setIsRevealed(true)}
                className="relative z-50 flex items-center gap-2 px-8 py-4 bg-[#2D1B8F] text-white rounded-xl font-bold shadow-lg hover:bg-[#5138ED] active:scale-95 transition-all"
              >
                <Eye size={20} />
                Reveal Answer
              </motion.button>
            ) : (
              <motion.div
                key="answer-content"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full px-4"
              >
                <div className="flex items-center justify-between gap-6 w-full">
                  {/* Kun'yomi (Left) */}
                  <div className="flex-1 text-left">
                    {item.kunyomi ? (
                      <div className="flex flex-col">
                        <span className="font-bold text-[#6482FF] uppercase text-[10px] tracking-wider">Kun</span>
                        <div className="text-sm text-[#9A948F] leading-tight">{item.kunyomi}</div>
                      </div>
                    ) : <div className="w-full" />}
                  </div>

                  {/* Reading / Meaning (Middle) */}
                  <div className="flex-[2] text-center">
                    <div className="text-2xl font-black text-[#5138ED] leading-none mb-1">
                      {item.reading || item.answer || item.romaji}
                    </div>
                    {item.meaning && (
                      <div className="text-lg text-[#9A948F] font-medium italic leading-tight">
                        {item.meaning}
                      </div>
                    )}
                  </div>

                  {/* On'yomi (Right) */}
                  <div className="flex-1 text-right">
                    {item.onyomi ? (
                      <div className="flex flex-col">
                        <span className="font-bold text-[#6482FF] uppercase text-[10px] tracking-wider">On</span>
                        <div className="text-sm text-[#9A948F] leading-tight">{item.onyomi}</div>
                      </div>
                    ) : <div className="w-full" />}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Section: Back, Hint & Next */}
      <div className="p-3 bg-[#131417] border-t border-[#2A2B31]">
        <div className="flex gap-2">
          <button
            onClick={onBack}
            disabled={isFirst}
            className={`flex items-center justify-center p-3 rounded-2xl font-bold transition-all border-2 ${
              isFirst 
                ? 'bg-[#131417] border-[#2A2B31] text-[#2A2B31] cursor-not-allowed' 
                : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:border-[#6482FF] hover:text-[#E2DFD8] active:scale-95'
            }`}
            aria-label="Previous card"
          >
            <ChevronLeft size={24} />
          </button>

          <button
            onClick={() => setShowHint(!showHint)}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl font-bold transition-all border-2 ${
              showHint 
                ? 'bg-[#2A2211] border-[#8C6D23] text-[#D4A336]' 
                : 'bg-[#131417] border-[#2A2B31] text-[#9A948F] hover:border-[#8C6D23] hover:text-[#D4A336] active:scale-95'
            }`}
          >
            <HelpCircle size={20} />
            <span>Hint</span>
          </button>
          
          <button
            onClick={onNext}
            className="flex items-center justify-center p-3 bg-[#131417] border-2 border-[#2A2B31] text-[#9A948F] rounded-2xl font-bold hover:text-[#E2DFD8] hover:border-[#6482FF] hover:bg-[#2A2B31] active:scale-95 transition-all shadow-lg"
            aria-label="Next card"
          >
            <ChevronRight size={24} />
          </button>
        </div>

        {/* Hint Content - Fixed Height to prevent shifts */}
        <div className="h-12 mt-2 flex items-center justify-center overflow-hidden">
          <AnimatePresence>
            {showHint && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="text-xs text-[#D4A336] text-center font-medium bg-[#2A2211] p-2 rounded-xl w-full h-full flex items-center justify-center overflow-y-auto"
              >
                {item.mnemonic || item.hint || "No hint available for this item."}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Flashcard;
