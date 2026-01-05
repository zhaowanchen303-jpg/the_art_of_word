
import React from 'react';
import { AnalystTool, Rarity } from '../types';

interface JokerProps {
  tool: AnalystTool;
  onClick?: () => void;
  isShop?: boolean;
}

const Joker: React.FC<JokerProps> = ({ tool, onClick, isShop }) => {
  const getRarityColor = (rarity: Rarity) => {
    switch (rarity) {
      case Rarity.COMMON: return 'from-slate-700 to-slate-900 border-slate-500';
      case Rarity.UNCOMMON: return 'from-emerald-700 to-emerald-900 border-emerald-400';
      case Rarity.RARE: return 'from-blue-700 to-blue-900 border-blue-400';
      case Rarity.LEGENDARY: return 'from-amber-600 to-amber-900 border-amber-300';
    }
  };

  return (
    <div
      onClick={onClick}
      className={`
        relative w-24 h-32 bg-gradient-to-br rounded-lg border-2 shadow-lg p-2 flex flex-col items-center cursor-help transition-all group
        ${getRarityColor(tool.rarity)}
        ${isShop ? 'hover:scale-105 cursor-pointer' : ''}
      `}
    >
      <div className="text-[8px] font-bold uppercase tracking-wider mb-1 opacity-80">{tool.rarity}</div>
      <div className="text-[10px] font-bold text-center border-b border-white/20 pb-1 mb-1">{tool.name}</div>
      <div className="text-[8px] text-center leading-tight opacity-90">{tool.description}</div>
      
      {isShop && (
        <div className="mt-auto pt-1 text-[10px] font-bold text-amber-300">
          ${tool.price}
        </div>
      )}
      
      {/* Tooltip on hover */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 p-2 bg-slate-900 border border-slate-700 rounded text-[10px] hidden group-hover:block z-50 shadow-2xl">
        <div className="text-amber-400 font-bold mb-1">{tool.name}</div>
        <div className="text-slate-200">{tool.description}</div>
      </div>
    </div>
  );
};

export default Joker;
