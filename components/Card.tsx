
import React from 'react';
import { PolicyFragment, CardType } from '../types';

interface CardProps {
  fragment: PolicyFragment;
  selected: boolean;
  onClick: () => void;
  disabled?: boolean;
}

const Card: React.FC<CardProps> = ({ fragment, selected, onClick, disabled }) => {
  const getTypeColor = (type: CardType) => {
    switch (type) {
      case CardType.NOUN: return 'border-blue-500 text-blue-400 bg-blue-950/40';
      case CardType.VERB: return 'border-red-500 text-red-400 bg-red-950/40';
      case CardType.MODIFIER: return 'border-amber-500 text-amber-400 bg-amber-950/40';
      case CardType.CONJUNCTION: return 'border-emerald-500 text-emerald-400 bg-emerald-950/40';
      default: return 'border-slate-500 text-slate-400';
    }
  };

  const getIntensityLevel = () => {
    return Array.from({ length: 5 }).map((_, i) => (
      <div 
        key={i} 
        className={`w-full h-1 rounded-full ${i < fragment.intensity ? 'bg-red-500 shadow-[0_0_5px_rgba(239,68,68,0.8)]' : 'bg-slate-800'}`} 
      />
    ));
  };

  return (
    <div
      onClick={!disabled ? onClick : undefined}
      className={`
        relative w-28 h-40 rounded-xl border-2 cursor-pointer transition-all duration-300 transform
        flex flex-col items-center justify-between p-3 select-none
        ${selected ? '-translate-y-8 scale-110 shadow-[0_0_30px_rgba(255,255,255,0.3)] border-white z-30' : `${getTypeColor(fragment.type)} hover:-translate-y-3`}
        ${disabled ? 'opacity-50 grayscale cursor-not-allowed' : ''}
        ${fragment.intensity >= 4 && !selected ? 'ring-1 ring-red-500 ring-offset-2 ring-offset-slate-950' : ''}
      `}
    >
      <div className="w-full flex justify-between items-center mb-1">
        <div className="text-[8px] uppercase font-black tracking-tighter opacity-60 mono">{fragment.type}</div>
        <div className="flex gap-0.5 w-8">
          {getIntensityLevel()}
        </div>
      </div>
      
      <div className={`text-lg font-black text-center leading-tight drop-shadow-lg transition-colors ${selected ? 'text-white' : ''}`}>
        {fragment.text}
      </div>
      
      <div className="w-full mt-auto">
        <div className="flex justify-between w-full text-[9px] font-bold mono border-t border-white/10 pt-2">
          <span className="text-blue-300">C:{fragment.chips}</span>
          <span className="text-red-300">X:{fragment.mult}</span>
        </div>
      </div>
      
      {/* Balatro-like glow effect for selected */}
      {selected && (
        <div className="absolute inset-0 rounded-xl border-2 border-white animate-pulse pointer-events-none" />
      )}
      
      {/* High Intensity Tag */}
      {fragment.intensity >= 5 && (
        <div className="absolute -top-2 -right-2 bg-red-600 text-white text-[8px] font-bold px-1.5 py-0.5 rounded-sm shadow-lg rotate-12 uppercase">
          Heavy
        </div>
      )}
    </div>
  );
};

export default Card;
