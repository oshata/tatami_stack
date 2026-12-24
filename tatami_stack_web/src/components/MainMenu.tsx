import { motion } from 'motion/react';
import { Phase } from '../types';
import { ChevronRight } from 'lucide-react';

interface MainMenuProps {
  onSelectPhase: (phase: Phase) => void;
}

export default function MainMenu({ onSelectPhase }: MainMenuProps) {
  const categories: { id: Phase; label: string; symbol: string; color: string }[] = [
    { 
      id: 'hiragana', 
      label: 'Hiragana', 
      symbol: 'あ', 
      color: 'bg-[#B3003B]'
    },
    { 
      id: 'katakana', 
      label: 'Katakana', 
      symbol: 'ア', 
      color: 'bg-[#0033A0]'
    },
    { 
      id: 'kanji1', 
      label: 'Kanji 1', 
      symbol: '一', 
      color: 'bg-[#3B0086]'
    },
    { 
      id: 'kanji2', 
      label: 'Kanji 2', 
      symbol: '見', 
      color: 'bg-[#009966]'
    },
    { 
      id: 'kanji3', 
      label: 'Kanji 3', 
      symbol: '父', 
      color: 'bg-[#D97700]'
    },
    { 
      id: 'kanji4', 
      label: 'Kanji 4', 
      symbol: '前', 
      color: 'bg-[#0088B3]'
    },
  ];

  return (
    <div className="w-full max-w-5xl">
      <header className="text-center mb-8 flex flex-col items-center">
        <div className="text-5xl font-black text-[#2A2B31] mb-1 select-none tracking-widest">畳<span className="text-[#FF3366]">積み</span></div>
        <h1 className="text-4xl font-black text-[#E2DFD8] tracking-tighter">
          TATAMI <span className="text-[#FF3366]">STACK</span>
        </h1>
      </header>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {categories.map((cat, idx) => (
          <motion.button
            key={cat.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02, y: -2 }}
            whileTap={{ scale: 0.98 }}
            transition={{ delay: idx * 0.05 }}
            onClick={() => onSelectPhase(cat.id)}
            className="flex flex-col text-left group"
          >
            <div className={`w-full p-4 rounded-2xl ${cat.color} text-white shadow-md relative overflow-hidden`}>
              <div className="absolute -right-2 -bottom-4 opacity-10 group-hover:opacity-20 transition-opacity select-none">
                <span className="text-[5rem] font-bold leading-none">{cat.symbol}</span>
              </div>
              <div className="relative z-10">
                <div className="text-2xl font-bold mb-1 leading-none">{cat.symbol}</div>
                <h2 className="text-lg font-black tracking-tight mb-0.5">{cat.label}</h2>
                <div className="flex items-center text-white/80 font-bold uppercase tracking-widest text-[8px]">
                  Enter Level <ChevronRight className="w-2 h-2 ml-0.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
}