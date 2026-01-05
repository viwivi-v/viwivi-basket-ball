
export interface TeamState {
  name: string;
  score: number;
  fouls: number;
  timeouts: number;
  color: string;
}

export enum GameStatus {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  PAUSED = 'PAUSED',
  OVER = 'OVER'
}

export interface GameState {
  period: number;
  gameClock: number; // in seconds
  shotClock: number; // in seconds
  status: GameStatus;
  possession: 'home' | 'away' | null;
}

export interface CommentaryLog {
  timestamp: string;
  message: string;
  type: 'AI' | 'SYSTEM';
}
