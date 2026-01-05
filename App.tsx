
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { GameState, PolicyFragment, AnalystTool, CardType } from './types';
import { NOUNS, VERBS, MODIFIERS, CONJUNCTIONS, BLINDS, ANALYST_TOOLS } from './constants';
import { calculateHand } from './GameEngine';
import Card from './components/Card';
import Joker from './components/Joker';
import { generatePolicyDescription } from './services/gemini';

const App: React.FC = () => {
  // Game State
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [currentBlindIndex, setCurrentBlindIndex] = useState(0);
  const [influenceScore, setInfluenceScore] = useState(0);
  const [reputation, setReputation] = useState(10);
  const [playsRemaining, setPlaysRemaining] = useState(4);
  const [discardsRemaining, setDiscardsRemaining] = useState(3);
  const [tutorialStep, setTutorialStep] = useState(0);
  
  // Deck and Hand
  const [deck, setDeck] = useState<PolicyFragment[]>([]);
  const [hand, setHand] = useState<PolicyFragment[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeTools, setActiveTools] = useState<AnalystTool[]>([]);
  
  // UI States
  const [blindDescription, setBlindDescription] = useState("");
  const [isScoring, setIsScoring] = useState(false);
  const [lastHandResult, setLastHandResult] = useState<any>(null);
  const [reputationPopup, setReputationPopup] = useState<number | null>(null);

  const currentBlind = BLINDS[currentBlindIndex];

  // Memoized current hand preview
  const currentHandPreview = useMemo(() => {
    if (selectedIds.length === 0) return null;
    const selectedCards = hand.filter(c => selectedIds.includes(c.id));
    return calculateHand(selectedCards, activeTools);
  }, [selectedIds, hand, activeTools]);

  const initGame = useCallback(() => {
    const initialDeck: PolicyFragment[] = [];
    const pools = [NOUNS, VERBS, MODIFIERS, CONJUNCTIONS];
    const types = [CardType.NOUN, CardType.VERB, CardType.MODIFIER, CardType.CONJUNCTION];
    
    for (let i = 0; i < 40; i++) {
      const typeIdx = Math.floor(Math.random() * pools.length);
      const pool = pools[typeIdx];
      const template = pool[Math.floor(Math.random() * pool.length)];
      initialDeck.push({
        ...template,
        id: `card-${i}-${Math.random().toString(36).substr(2, 9)}`,
        type: types[typeIdx],
      } as PolicyFragment);
    }
    
    setDeck(initialDeck);
    const shuffled = [...initialDeck].sort(() => Math.random() - 0.5);
    setHand(shuffled.slice(0, 8));
    setDeck(shuffled.slice(8));
    
    setGameState(GameState.TUTORIAL);
    setTutorialStep(0);
    setInfluenceScore(0);
    setPlaysRemaining(4);
    setDiscardsRemaining(3);
    setCurrentBlindIndex(0);
    setReputation(10);
    setActiveTools([]);
  }, []);

  const drawHand = (sourceDeck: PolicyFragment[], count: number) => {
    const shuffled = [...sourceDeck].sort(() => Math.random() - 0.5);
    setHand(shuffled.slice(0, count));
    setDeck(shuffled.slice(count));
  };

  useEffect(() => {
    if (gameState === GameState.PLAYING) {
      generatePolicyDescription(currentBlind.title).then(setBlindDescription);
    }
  }, [currentBlind, gameState]);

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(i => i !== id));
    } else {
      if (selectedIds.length < 5) {
        setSelectedIds(prev => [...prev, id]);
      }
    }
  };

  const playHand = () => {
    if (selectedIds.length === 0 || playsRemaining <= 0 || isScoring) return;

    setIsScoring(true);
    const selectedCards = hand.filter(c => selectedIds.includes(c.id));
    const result = calculateHand(selectedCards, activeTools);
    
    setLastHandResult(result);
    
    setTimeout(() => {
      const newScore = influenceScore + result.totalScore;
      setInfluenceScore(newScore);
      setPlaysRemaining(p => p - 1);
      
      setReputation(r => r + result.reputationGain);
      setReputationPopup(result.reputationGain);
      setTimeout(() => setReputationPopup(null), 1500);

      if (activeTools.some(t => t.id === 'market-speculator')) {
        if (result.totalScore > currentBlind.targetScore * 0.5) {
          setReputation(r => r + 5);
        }
      }
      
      const newHand = hand.filter(c => !selectedIds.includes(c.id));
      const cardsNeeded = 8 - newHand.length;
      const newDraw = deck.slice(0, cardsNeeded);
      const remainingDeck = deck.slice(cardsNeeded);
      
      setHand([...newHand, ...newDraw]);
      setDeck(remainingDeck);
      setSelectedIds([]);
      setIsScoring(false);

      if (newScore >= currentBlind.targetScore) {
        setTimeout(() => setGameState(GameState.SHOP), 1000);
      } else if (playsRemaining <= 1) {
        setTimeout(() => setGameState(GameState.GAMEOVER), 1000);
      }
    }, 800);
  };

  const discardHand = () => {
    if (selectedIds.length === 0 || discardsRemaining <= 0 || isScoring) return;

    const selectedCardsInHand = hand.filter(c => selectedIds.includes(c.id));
    const remainingHand = hand.filter(c => !selectedIds.includes(c.id));
    const cardsNeeded = selectedIds.length;
    
    const newDraw = deck.slice(0, cardsNeeded);
    const newDeck = [...deck.slice(cardsNeeded), ...selectedCardsInHand].sort(() => Math.random() - 0.5);

    setHand([...remainingHand, ...newDraw]);
    setDeck(newDeck);
    setSelectedIds([]);
    setDiscardsRemaining(d => d - 1);
  };

  const buyTool = (tool: AnalystTool) => {
    if (reputation >= tool.price && activeTools.length < 5) {
      setReputation(r => r - tool.price);
      setActiveTools(prev => [...prev, tool]);
    }
  };

  const nextLevel = () => {
    if (currentBlindIndex + 1 < BLINDS.length) {
      setCurrentBlindIndex(prev => prev + 1);
      setGameState(GameState.PLAYING);
      setInfluenceScore(0);
      setPlaysRemaining(4);
      setDiscardsRemaining(3);
      drawHand([...deck, ...hand], 8);
    } else {
      setGameState(GameState.VICTORY);
    }
  };

  if (gameState === GameState.MENU) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[url('https://picsum.photos/1920/1080?grayscale&blur=10')] bg-cover bg-center">
        <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md" />
        <div className="relative z-10 text-center p-12 bg-slate-900/40 border border-slate-700/50 rounded-3xl shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in duration-1000">
          <h1 className="text-7xl font-black mb-2 text-transparent bg-clip-text bg-gradient-to-br from-blue-300 via-white to-red-400 tracking-tighter drop-shadow-2xl">
            措辞的艺术
          </h1>
          <p className="text-2xl text-slate-400 mb-12 font-extralight tracking-widest uppercase italic">Policy Showdown</p>
          <button
            onClick={initGame}
            className="px-16 py-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-full font-black text-2xl transition-all hover:scale-105 shadow-[0_10px_40px_rgba(37,99,235,0.6)] active:scale-95 border-t border-white/20"
          >
            启动分析终端
          </button>
        </div>
      </div>
    );
  }

  if (gameState === GameState.TUTORIAL) {
    const steps = [
      {
        title: "欢迎，首席政策分析官",
        content: "在这里，文字不仅是信息，更是影响市场的武器。你将分析各种政策文件碎片，通过精准的文字组合释放影响力。",
        icon: "🖋️"
      },
      {
        title: "解读逻辑：分析组合",
        content: (
          <div className="text-left space-y-2 text-sm">
            <p>通过不同的词汇组合，你可以触发更高级的解读逻辑：</p>
            <ul className="list-disc pl-5 space-y-1 text-slate-300">
              <li><b className="text-blue-400">同义替换</b>：打出2个或更多动词，微调政策倾向。</li>
              <li><b className="text-blue-400">程度强化</b>：动词 + 修饰词（如：大力 + 支持），大幅提升倍率。</li>
              <li><b className="text-red-400">政策转向 (Pivot)</b>：弱动词 + 强动词（如：引导 + 严禁），产生剧烈市场波动。</li>
              <li><b className="text-amber-400">重磅监管</b>：包含“严禁”、“重拳出击”等极高强度词。</li>
            </ul>
          </div>
        ),
        icon: "🧩"
      },
      {
        title: "敏锐观察：强度差异",
        content: "每张卡牌顶部的红格代表【监管强度】。从 强度1 (规范、引导) 到 强度5 (严禁、坚决)。识别这些差异并进行组合，是获得高额声望奖励的关键。",
        icon: "🔥"
      },
      {
        title: "智库战略插件",
        content: "每次成功解读会为你积累'声望'。在智库站中，你可以购买'战略插件'。这些被动工具将为你提供持续的评分加成或经济收益。",
        icon: "🧠"
      },
      {
        title: "挑战目标",
        content: "每个关卡都有一个'影响力达标线'。在有限的分析次数内达到该分数即可通关。一旦分析机会耗尽仍未达标，你将被行业淘汰。",
        icon: "🎯"
      }
    ];

    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 p-6 overflow-hidden">
        <div className="max-w-2xl w-full bg-slate-900 border border-slate-700 p-10 rounded-3xl shadow-2xl flex flex-col items-center relative animate-in slide-in-from-bottom-10 duration-500">
          <div className="text-6xl mb-6 animate-bounce">{steps[tutorialStep].icon}</div>
          <h2 className="text-3xl font-black mb-4 text-blue-400 text-center uppercase tracking-tight">{steps[tutorialStep].title}</h2>
          <div className="text-xl text-slate-300 leading-relaxed text-center min-h-[140px] flex items-center justify-center">
            {steps[tutorialStep].content}
          </div>
          
          <div className="flex gap-4 mt-10 w-full">
            {tutorialStep > 0 && (
              <button
                onClick={() => setTutorialStep(s => s - 1)}
                className="flex-1 py-4 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl transition-all"
              >
                上一步
              </button>
            )}
            <button
              onClick={() => {
                if (tutorialStep < steps.length - 1) {
                  setTutorialStep(s => s + 1);
                } else {
                  setGameState(GameState.PLAYING);
                }
              }}
              className="flex-[2] py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg active:scale-95"
            >
              {tutorialStep === steps.length - 1 ? "理解完毕，开始分析" : "下一步"}
            </button>
          </div>

          <div className="flex gap-2 mt-8">
            {steps.map((_, i) => (
              <div key={i} className={`w-3 h-3 rounded-full transition-all ${i === tutorialStep ? 'bg-blue-400 w-8' : 'bg-slate-700'}`} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (gameState === GameState.GAMEOVER) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white p-10 animate-in fade-in duration-1000">
        <h2 className="text-6xl font-black mb-4 text-red-500 animate-pulse">解读失准 (FAILED)</h2>
        <p className="text-xl text-slate-400 mb-8 text-center max-w-md">
          你的影响力评分未能达标。监管层认为你的分析存在误导，市场信心崩塌。
        </p>
        <button onClick={() => setGameState(GameState.MENU)} className="px-10 py-4 bg-slate-800 border border-slate-700 rounded-full font-bold hover:bg-slate-700 transition-colors">
          重新应聘
        </button>
      </div>
    );
  }

  if (gameState === GameState.VICTORY) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-white p-10 animate-in fade-in duration-1000">
        <h2 className="text-6xl font-black mb-4 text-emerald-400">定海神针 (VERIFIED)</h2>
        <p className="text-xl text-slate-400 mb-8 text-center max-w-md">
          恭喜你！你对最高层意图的揣摩已入化境，成为了政策界的终极风向标。
        </p>
        <div className="flex gap-4">
          <div className="bg-slate-900 p-6 rounded-2xl border border-emerald-500/50 text-center">
            <div className="text-sm text-slate-500 uppercase mono">累计声望</div>
            <div className="text-4xl font-black text-emerald-400">${reputation}</div>
          </div>
        </div>
        <button onClick={() => setGameState(GameState.MENU)} className="mt-10 px-10 py-4 bg-emerald-600 rounded-full font-bold hover:bg-emerald-500 transition-colors shadow-2xl">
          荣归故里
        </button>
      </div>
    );
  }

  if (gameState === GameState.SHOP) {
    return (
      <div className="min-h-screen bg-slate-950 p-8 flex flex-col items-center overflow-auto animate-in slide-in-from-right duration-500">
        <header className="w-full max-w-5xl flex justify-between items-center mb-12">
          <div className="flex flex-col">
            <div className="text-sm text-slate-500 uppercase font-bold mono">当前阶段: 文件解读成功</div>
            <div className="text-4xl font-black text-white">智库补给站</div>
          </div>
          <div className="flex items-center gap-4 bg-slate-900 px-6 py-4 border border-emerald-500 rounded-2xl shadow-[0_0_20px_rgba(16,185,129,0.2)]">
            <div className="text-emerald-400 font-black text-2xl mono">${reputation}</div>
            <div className="text-[10px] text-emerald-600 uppercase font-bold ml-2">可用声望</div>
          </div>
        </header>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 w-full max-w-5xl">
          {ANALYST_TOOLS.map(tool => (
            <div key={tool.id} className="flex flex-col items-center bg-slate-900/30 p-4 rounded-2xl border border-slate-800 hover:border-slate-600 transition-all group">
              <Joker tool={tool} isShop />
              <button
                disabled={reputation < tool.price || activeTools.some(t => t.id === tool.id)}
                onClick={() => buyTool(tool)}
                className={`mt-4 w-full py-2 rounded-lg font-bold transition-all ${
                  reputation < tool.price || activeTools.some(t => t.id === tool.id)
                  ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg active:scale-95'
                }`}
              >
                {activeTools.some(t => t.id === tool.id) ? '已装备' : `购买 (${tool.price})`}
              </button>
            </div>
          ))}
        </div>

        <button
          onClick={nextLevel}
          className="mt-16 px-20 py-5 bg-white text-slate-950 rounded-full font-black text-2xl transition-all hover:scale-105 active:scale-95 shadow-2xl"
        >
          解读下一文件 →
        </button>
      </div>
    );
  }

  return (
    <div className="h-screen bg-slate-950 text-slate-200 flex flex-col p-4 relative overflow-hidden select-none animate-in fade-in duration-700">
      {/* Reputation Popup */}
      {reputationPopup !== null && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-5xl font-black text-emerald-400 animate-bounce z-50 pointer-events-none drop-shadow-lg">
          +${reputationPopup} 声望
        </div>
      )}

      {/* Header */}
      <header className="flex justify-between items-start mb-6 z-10 gap-4">
        <div className="flex gap-4">
          <div className="bg-slate-900/80 border border-slate-700/50 p-5 rounded-2xl min-w-[280px] shadow-2xl backdrop-blur-md">
            <div className="text-[10px] text-slate-500 uppercase font-black mb-1 mono flex justify-between">
              <span>政策档案库</span>
              <span className={currentBlind.isBoss ? 'text-red-500' : 'text-blue-500'}>{currentBlindIndex + 1}/3</span>
            </div>
            <div className={`text-xl font-black ${currentBlind.isBoss ? 'text-red-400 animate-pulse' : 'text-blue-400'}`}>
              {currentBlind.title}
            </div>
            <div className="text-xs text-slate-400 leading-relaxed mt-2 italic min-h-[3rem] border-l-2 border-slate-700 pl-2">
              {blindDescription || '正在同步文件详情...'}
            </div>
            <div className="mt-4 flex justify-between items-end">
              <div>
                <div className="text-[10px] mono text-slate-600 uppercase font-bold">达标线</div>
                <div className="text-2xl font-black text-white mono">{currentBlind.targetScore.toLocaleString()}</div>
              </div>
              <div className="text-right">
                <div className="text-[10px] mono text-slate-600 uppercase font-bold">当前影响力</div>
                <div className={`text-xl font-black mono transition-colors duration-500 ${influenceScore >= currentBlind.targetScore ? 'text-emerald-400' : 'text-white/50'}`}>
                  {Math.min(100, Math.floor((influenceScore / currentBlind.targetScore) * 100))}%
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <div className="bg-slate-900/80 border border-slate-700/50 px-6 py-3 rounded-2xl flex items-center justify-between min-w-[180px] shadow-xl">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-500 font-black uppercase mono tracking-widest">累计影响力</span>
                <span className="text-3xl font-black text-amber-400 mono leading-none mt-1">{influenceScore.toLocaleString()}</span>
              </div>
            </div>
            <div className="flex gap-3">
               <div className="bg-slate-900/80 border border-slate-700/50 px-4 py-2 rounded-xl flex flex-col items-center min-w-[90px] shadow-lg">
                  <div className="text-[8px] text-slate-500 uppercase font-black mono">分析剩余</div>
                  <div className="text-2xl font-black text-blue-400 mono">{playsRemaining}</div>
               </div>
               <div className="bg-slate-900/80 border border-slate-700/50 px-4 py-2 rounded-xl flex flex-col items-center min-w-[90px] shadow-lg">
                  <div className="text-[8px] text-slate-500 uppercase font-black mono">重读剩余</div>
                  <div className="text-2xl font-black text-red-400 mono">{discardsRemaining}</div>
               </div>
               <div className="bg-slate-900/80 border border-slate-700/50 px-4 py-2 rounded-xl flex flex-col items-center min-w-[90px] shadow-lg">
                  <div className="text-[8px] text-slate-500 uppercase font-black mono">声望资本</div>
                  <div className="text-2xl font-black text-emerald-400 mono">${reputation}</div>
               </div>
            </div>
          </div>
        </div>

        <div className="flex gap-2 p-2 bg-slate-900/40 rounded-2xl border border-slate-800/50">
          {activeTools.map(tool => (
            <Joker key={tool.id} tool={tool} />
          ))}
          {Array.from({ length: 5 - activeTools.length }).map((_, i) => (
            <div key={`empty-${i}`} className="w-24 h-32 border-2 border-dashed border-slate-800/30 rounded-lg flex flex-col items-center justify-center text-slate-800 text-[8px] font-black uppercase mono tracking-tighter">
              <span>插件槽位</span>
              <span>EMPTY</span>
            </div>
          ))}
        </div>
      </header>

      {/* Main Play Area */}
      <main className="flex-1 flex flex-col items-center justify-center relative -mt-10">
        {/* Scoring / Combo Preview */}
        <div className="absolute top-[10%] transform flex flex-col items-center z-50 transition-all duration-300">
          {currentHandPreview && !isScoring && (
            <div className="animate-in fade-in slide-in-from-top-4 flex flex-col items-center">
              <div className="px-6 py-2 bg-slate-900/90 border border-blue-500/50 rounded-full text-blue-400 font-black text-sm uppercase tracking-widest shadow-xl mb-4">
                当前组合：{currentHandPreview.name}
              </div>
              <div className="flex items-center gap-6 text-4xl font-black italic opacity-50">
                <span className="text-blue-400">{currentHandPreview.baseChips}</span>
                <span className="text-white text-2xl">×</span>
                <span className="text-red-400">{currentHandPreview.baseMult.toFixed(1)}</span>
              </div>
            </div>
          )}
          
          {isScoring && lastHandResult && (
            <div className="flex flex-col items-center">
              <div className="text-2xl font-black text-blue-400 uppercase tracking-[0.3em] bg-blue-950/80 border border-blue-500/30 px-10 py-3 rounded-full mb-6 animate-bounce shadow-[0_0_30px_rgba(59,130,246,0.5)]">
                {lastHandResult.name}
              </div>
              <div className="flex items-center gap-6 text-8xl font-black italic tracking-tighter">
                <div className="flex flex-col items-center">
                  <span className="text-blue-400 drop-shadow-[0_0_20px_rgba(59,130,246,0.6)]">{lastHandResult.baseChips}</span>
                  <span className="text-[10px] not-italic mono text-blue-600">CHIPS</span>
                </div>
                <span className="text-white animate-pulse">×</span>
                <div className="flex flex-col items-center">
                  <span className="text-red-400 drop-shadow-[0_0_20px_rgba(248,113,113,0.6)]">{lastHandResult.baseMult.toFixed(1)}</span>
                  <span className="text-[10px] not-italic mono text-red-600">MULT</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Selected Cards */}
        <div className="flex gap-2 min-h-[200px] items-center justify-center">
          {hand.filter(c => selectedIds.includes(c.id)).map(c => (
            <div key={`selected-${c.id}`} className="transform scale-110 animate-in slide-in-from-bottom-5 duration-300">
              <Card fragment={c} selected={true} onClick={() => toggleSelect(c.id)} disabled={isScoring} />
            </div>
          ))}
          {selectedIds.length === 0 && (
            <div className="text-slate-800 font-black text-4xl uppercase tracking-[0.5em] opacity-10 select-none animate-pulse">
              分析中...
            </div>
          )}
        </div>

        <div className="mt-16 flex gap-6">
          <button
            onClick={playHand}
            disabled={selectedIds.length === 0 || playsRemaining <= 0 || isScoring}
            className={`px-16 py-5 rounded-full font-black text-2xl uppercase tracking-tighter transition-all transform active:scale-90
              ${selectedIds.length === 0 || playsRemaining <= 0 || isScoring 
                ? 'bg-slate-900 text-slate-700 cursor-not-allowed border border-slate-800' 
                : 'bg-blue-600 hover:bg-blue-500 text-white shadow-[0_15px_40px_rgba(37,99,235,0.5)] hover:-translate-y-1'
              }
            `}
          >
            发布分析报告
          </button>
          <button
            onClick={discardHand}
            disabled={selectedIds.length === 0 || discardsRemaining <= 0 || isScoring}
            className={`px-16 py-5 rounded-full font-black text-2xl uppercase tracking-tighter transition-all transform active:scale-90
              ${selectedIds.length === 0 || discardsRemaining <= 0 || isScoring 
                ? 'bg-slate-900 text-slate-700 cursor-not-allowed border border-slate-800' 
                : 'bg-red-600 hover:bg-red-500 text-white shadow-[0_15px_40px_rgba(220,38,38,0.5)] hover:-translate-y-1'
              }
            `}
          >
            撤回并重读
          </button>
        </div>
      </main>

      {/* Hand area with fan-out effect */}
      <footer className="h-60 flex justify-center items-end pb-8 px-10 gap-1.5 z-20">
        {hand.map((c, idx) => (
          <div 
            key={c.id} 
            className="transition-transform duration-300 ease-out"
            style={{ 
              transform: `rotate(${(idx - 3.5) * 3}deg) translateY(${Math.abs(idx - 3.5) * 6}px)`,
              zIndex: idx 
            }}
          >
            <Card
              fragment={c}
              selected={selectedIds.includes(c.id)}
              onClick={() => toggleSelect(c.id)}
              disabled={isScoring}
            />
          </div>
        ))}
      </footer>
    </div>
  );
};

export default App;
