
import { PolicyFragment, CardType, HandResult, AnalystTool } from './types';

export const calculateHand = (selectedCards: PolicyFragment[], activeTools: AnalystTool[]): HandResult => {
  if (selectedCards.length === 0) return { name: '无组合', baseChips: 0, baseMult: 0, totalScore: 0, intensityBonus: 0, reputationGain: 0 };

  let baseChips = selectedCards.reduce((acc, c) => acc + c.chips, 0);
  let baseMult = selectedCards.reduce((acc, c) => acc * c.mult, 1);
  let handName = '基础解读';
  let reputationGain = 1;

  // Combination Detection
  const types = selectedCards.map(c => c.type);
  const texts = selectedCards.map(c => c.text);
  const intensities = selectedCards.map(c => c.intensity);
  const maxIntensity = Math.max(...intensities);

  // 1. Regulatory Pivot: Low Intensity + High Intensity Verb
  const lowIntVerbs = selectedCards.filter(c => c.type === CardType.VERB && c.intensity <= 2);
  const highIntVerbs = selectedCards.filter(c => c.type === CardType.VERB && c.intensity >= 4);
  if (lowIntVerbs.length > 0 && highIntVerbs.length > 0) {
    handName = '政策转向 (Pivot)';
    baseChips += 300;
    baseMult *= 3.0;
    reputationGain += 2;
  }

  // 2. Strict Prohibition (The "Strictly Prohibit" bonus)
  if (texts.includes('严禁') || texts.includes('重拳出击') || texts.includes('坚决')) {
    handName = '重磅监管';
    baseChips += 150 * intensities.filter(i => i >= 4).length;
    baseMult *= 1.5;
    reputationGain += 1;
  }

  // 3. Synonym Swap: Multiple Verbs
  const verbCount = types.filter(t => t === CardType.VERB).length;
  if (verbCount >= 2 && handName === '基础解读') {
    handName = '同义替换';
    baseChips += 50 * verbCount;
    baseMult += 0.5 * verbCount;
  }

  // 4. Intensifier: Verb + Modifier
  const hasVerb = types.includes(CardType.VERB);
  const hasModifier = types.includes(CardType.MODIFIER);
  if (hasVerb && hasModifier) {
    if (handName === '基础解读') handName = '程度强化';
    baseChips += 100 * maxIntensity;
    baseMult *= (1.5 + (maxIntensity * 0.2));
    
    // Joker synergy check
    if (activeTools.some(t => t.id === 'eye-of-hawk')) {
      baseMult += 3;
    }
  }

  // 5. Tool-specific reputation gains
  if (activeTools.some(t => t.id === 'compliance-expert')) {
    if (texts.includes('规范') || texts.includes('引导')) {
      reputationGain += 1;
    }
  }
  
  if (activeTools.some(t => t.id === 'mind-reader') && maxIntensity >= 5) {
    reputationGain *= 2;
  }

  const intensityBonus = intensities.reduce((a, b) => a + b, 0) * 10;
  const totalScore = Math.floor((baseChips + intensityBonus) * baseMult);

  return {
    name: handName,
    baseChips: baseChips + intensityBonus,
    baseMult,
    totalScore,
    intensityBonus,
    reputationGain
  };
};
