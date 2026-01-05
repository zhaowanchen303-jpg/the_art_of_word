
export enum CardType {
  NOUN = '名词',
  VERB = '动词',
  MODIFIER = '修饰词/副词',
  CONJUNCTION = '连词'
}

export enum Rarity {
  COMMON = 'Common',
  UNCOMMON = 'Uncommon',
  RARE = 'Rare',
  LEGENDARY = 'Legendary'
}

export interface PolicyFragment {
  id: string;
  text: string;
  type: CardType;
  chips: number;
  mult: number;
  intensity: number; // 1 to 5 scale
}

export interface AnalystTool {
  id: string;
  name: string;
  description: string;
  rarity: Rarity;
  effect: (score: GameScore, hand: PolicyFragment[]) => GameScore;
  price: number;
}

export interface GameScore {
  chips: number;
  multiplier: number;
}

export interface HandResult {
  name: string;
  baseChips: number;
  baseMult: number;
  totalScore: number;
  intensityBonus: number;
  reputationGain: number;
}

export enum GameState {
  MENU = 'MENU',
  TUTORIAL = 'TUTORIAL',
  PLAYING = 'PLAYING',
  SHOP = 'SHOP',
  GAMEOVER = 'GAMEOVER',
  VICTORY = 'VICTORY'
}

export interface PolicyBlind {
  id: string;
  title: string;
  description: string;
  targetScore: number;
  reward: number;
  isBoss: boolean;
}
