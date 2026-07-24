
import { motion } from 'motion/react';
import { Phase, StudyGroup } from '../types';
import { ChevronRight, LayoutGrid, Trophy } from 'lucide-react';
import { HIRAGANA_GROUPS, KATAKANA_GROUPS, KANJI_1_GROUPS, KANJI_2_GROUPS, KANJI_3_GROUPS, KANJI_4_GROUPS } from '../data';

interface SubMenuProps {
  phase: Phase;
  onSelectGroup: (group: StudyGroup | 'all') => void;
  onStartQuiz: () => void;
  onBackToMain: () => void;
}

export default function SubMenu({ phase, onSelectGroup, onStartQuiz, onBackToMain }: SubMenuProps) {
  const categories: Record<Phase, { label: string; symbol: string; color: string; groups: StudyGroup[] }> = {
    hiragana: { 
      label: 'Hiragana', 
      symbol: 'あ', 
      color: 'bg-[#B3003B]',
      groups: HIRAGANA_GROUPS
    },
    katakana: { 
      label: 'Katakana', 
      symbol: 'ア', 
      color: 'bg-[#0033A0]',
      groups: KATAKANA_GROUPS
    },
    kanji1: { 
      label: 'Kanji 1', 
      symbol: '一', 
      color: 'bg-[#3B0086]',
      groups: KANJI_1_GROUPS
    },
    kanji2: { 
      label: 'Kanji 2', 
      symbol: '見', 
      color: 'bg-[#009966]',
      groups: KANJI_2_GROUPS
    },
    kanji3: { 
      label: 'Kanji 3', 
      symbol: '父', 
      color: 'bg-[#D97700]',
      groups: KANJI_3_GROUPS
    },
    kanji4: { 
      label: 'Kanji 4', 
      symbol: '前', 
      color: 'bg-[#0088B3]',
      groups: KANJI_4_GROUPS
    },
  };

  const cat = categories[phase];

  return (
    <div className="w-full max-w-2xl">
      <header className="flex justify-between items-center mb-6">
        <button 
          onClick={onBackToMain}
          className="flex items-center text-[#9A948F] hover:text-[#E2DFD8] font-bold transition-colors text-sm"
        >
          <LayoutGrid className="w-4 h-4 mr-2" />
          Main Menu
        </button>
        <h1 className="text-2xl font-black text-[#E2DFD8] tracking-tighter">
          {cat.label} <span className="text-[#FF3366]">Stack</span>
        </h1>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col"
      >
        <div className={`p-4 rounded-t-2xl ${cat.color} text-white shadow-md`}>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl font-bold leading-none">{cat.symbol}</span>
            <h2 className="text-xl font-black tracking-tight">{cat.label}</h2>
          </div>
          <p className="text-white/80 text-[8px] font-medium tracking-widest uppercase">Select a stack to practice.</p>
        </div>

        <div className="bg-[#131417] rounded-b-xl border border-[#2A2B31] p-3 shadow-md space-y-2">
          <button
            onClick={() => onSelectGroup('all')}
            className="w-full flex items-center justify-between p-3 rounded-xl bg-[#131417] hover:bg-[#2A2B31] hover:text-[#6482FF] transition-all group font-bold text-base text-[#E2DFD8] border border-[#2A2B31] hover:border-[#6482FF]"
          >
            <span>Study All</span>
            <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
          </button>

          <div className="h-px bg-[#2A2B31] my-2" />

          <button
            onClick={onStartQuiz}
            className="w-full flex items-center justify-between p-3 rounded-xl bg-[#2D1B8F] text-white hover:bg-[#5138ED] transition-all group font-bold text-base shadow-none"
          >
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-yellow-400" />
              <span>Start Quiz</span>
            </div>
            <ChevronRight className="w-4 h-4 opacity-50 group-hover:opacity-100 transition-opacity" />
          </button>

          <div className="h-px bg-[#2A2B31] my-2" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {cat.groups.map((group) => (
              <button
                key={group.id}
                onClick={() => onSelectGroup(group)}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-[#2A2B31] hover:border-[#6482FF] hover:bg-[#2A2B31] transition-all group"
              >
                <span className="font-bold text-sm text-[#E2DFD8]">{group.name}</span>
                <ChevronRight className="w-3 h-3 text-[#9A948F] group-hover:text-[#6482FF]" />
              </button>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
