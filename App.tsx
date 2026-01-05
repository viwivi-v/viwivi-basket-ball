
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { TeamState, GameState, GameStatus, CommentaryLog } from './types';
import { ClockDisplay } from './components/ClockDisplay';
import { TeamPanel } from './components/TeamPanel';
import { generateCommentary } from './services/geminiService';

const App: React.FC = () => {
  // --- State ---
  const [homeTeam, setHomeTeam] = useState<TeamState>({
    name: 'Home',
    score: 0,
    fouls: 0,
    timeouts: 3,
    color: '#ef4444'
  });

  const [awayTeam, setAwayTeam] = useState<TeamState>({
    name: 'Away',
    score: 0,
    fouls: 0,
    timeouts: 3,
    color: '#3b82f6'
  });

  const [gameState, setGameState] = useState<GameState>({
    period: 1,
    gameClock: 720, // 12 minutes
    shotClock: 24,
    status: GameStatus.IDLE,
    possession: 'home'
  });

  const [commentary, setCommentary] = useState<CommentaryLog[]>([]);
  const [isAiThinking, setIsAiThinking] = useState(false);
  
  // Audio Refs (optional visual feedback)
  const buzzerRef = useRef<HTMLAudioElement | null>(null);

  // --- Logic ---
  const addCommentary = (message: string, type: 'AI' | 'SYSTEM' = 'SYSTEM') => {
    const log: CommentaryLog = {
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      message,
      type
    };
    setCommentary(prev => [log, ...prev].slice(0, 10));
  };

  const triggerAiCommentary = async (action?: string) => {
    if (!process.env.API_KEY) return;
    setIsAiThinking(true);
    try {
      const text = await generateCommentary(gameState, homeTeam, awayTeam, action);
      addCommentary(text, 'AI');
    } catch (err) {
      console.error("AI Error:", err);
    } finally {
      setIsAiThinking(false);
    }
  };

  const toggleGame = () => {
    if (gameState.status === GameStatus.RUNNING) {
      setGameState(prev => ({ ...prev, status: GameStatus.PAUSED }));
      addCommentary("Game Paused");
    } else {
      setGameState(prev => ({ ...prev, status: GameStatus.RUNNING }));
      addCommentary("Game Resumed");
    }
  };

  const resetShotClock = (seconds: number = 24) => {
    setGameState(prev => ({ ...prev, shotClock: seconds }));
  };

  const nextPeriod = () => {
    setGameState(prev => ({
      ...prev,
      period: prev.period < 4 ? prev.period + 1 : 1,
      gameClock: 720,
      shotClock: 24,
      status: GameStatus.IDLE
    }));
    addCommentary(`Starting Period ${gameState.period + 1}`);
  };

  // --- Clock Effects ---
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (gameState.status === GameStatus.RUNNING) {
      interval = setInterval(() => {
        setGameState(prev => {
          const nextGameClock = prev.gameClock > 0 ? prev.gameClock - 1 : 0;
          const nextShotClock = prev.shotClock > 0 ? prev.shotClock - 1 : 0;

          if (nextGameClock === 0 || nextShotClock === 0) {
            // End condition
            return {
              ...prev,
              gameClock: nextGameClock,
              shotClock: nextShotClock,
              status: nextGameClock === 0 ? GameStatus.OVER : GameStatus.PAUSED
            };
          }

          return {
            ...prev,
            gameClock: nextGameClock,
            shotClock: nextShotClock
          };
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [gameState.status]);

  // Handle Possession toggle
  const togglePossession = () => {
    setGameState(prev => ({
      ...prev,
      possession: prev.possession === 'home' ? 'away' : 'home'
    }));
  };

  return (
    <div className="min-h-screen flex flex-col p-4 md:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header / Stats Ticker */}
      <header className="flex justify-between items-center bg-gray-900/50 p-4 rounded-xl border border-gray-800">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center font-bold text-xl">🏀</div>
          <h1 className="text-xl md:text-2xl font-black italic tracking-tighter">HOOPS MASTER <span className="text-orange-500">PRO</span></h1>
        </div>
        <div className="hidden md:flex gap-6 text-xs font-bold uppercase tracking-widest text-gray-400">
          <span>Venue: Madison Square Garden</span>
          <span>Broadcast: Global Sports Network</span>
        </div>
        <div className="flex gap-2">
          <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${gameState.status === GameStatus.RUNNING ? 'bg-green-500/20 text-green-500' : 'bg-red-500/20 text-red-500'}`}>
            {gameState.status}
          </div>
        </div>
      </header>

      {/* Main Scoreboard Area */}
      <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Home Team */}
        <div className="lg:col-span-4 order-2 lg:order-1">
          <TeamPanel
            team={homeTeam}
            side="home"
            isPossession={gameState.possession === 'home'}
            onUpdateScore={(pts) => setHomeTeam(prev => ({ ...prev, score: Math.max(0, prev.score + pts) }))}
            onUpdateFouls={(delta) => setHomeTeam(prev => ({ ...prev, fouls: Math.max(0, prev.fouls + delta) }))}
            onUpdateTimeouts={(delta) => setHomeTeam(prev => ({ ...prev, timeouts: Math.max(0, prev.timeouts + delta) }))}
            onNameChange={(name) => setHomeTeam(prev => ({ ...prev, name }))}
          />
        </div>

        {/* Center Clock & Info */}
        <div className="lg:col-span-4 flex flex-col items-center space-y-6 order-1 lg:order-2">
          <div className="flex flex-col items-center">
            <div className="bg-orange-600 text-white px-6 py-1 rounded-t-lg font-black text-sm uppercase">Period {gameState.period}</div>
            <ClockDisplay time={gameState.gameClock} label="Game Clock" />
          </div>

          <div className="flex gap-4 w-full">
            <div className="flex-1">
              <ClockDisplay time={gameState.shotClock} label="Shot Clock" isRed={gameState.shotClock <= 5} size="small" />
            </div>
            <div className="flex flex-col gap-2 justify-center">
              <button 
                onClick={() => resetShotClock(24)}
                className="bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded font-bold text-xs uppercase transition-all active:scale-95"
              >
                Reset 24
              </button>
              <button 
                onClick={() => resetShotClock(14)}
                className="bg-gray-800 hover:bg-gray-700 px-4 py-2 rounded font-bold text-xs uppercase transition-all active:scale-95"
              >
                Reset 14
              </button>
            </div>
          </div>

          <div className="flex gap-3 w-full">
            <button 
              onClick={toggleGame}
              className={`flex-1 py-4 rounded-xl font-black text-xl uppercase transition-all active:scale-95 shadow-lg ${
                gameState.status === GameStatus.RUNNING 
                  ? 'bg-red-600 hover:bg-red-500 shadow-red-900/40' 
                  : 'bg-green-600 hover:bg-green-500 shadow-green-900/40'
              }`}
            >
              {gameState.status === GameStatus.RUNNING ? 'STOP' : 'START'}
            </button>
            <button 
              onClick={togglePossession}
              className="px-6 py-4 bg-gray-800 hover:bg-gray-700 rounded-xl font-black text-xl active:scale-95 transition-all shadow-lg border border-gray-700"
            >
              ⇄
            </button>
          </div>
        </div>

        {/* Away Team */}
        <div className="lg:col-span-4 order-3 lg:order-3">
          <TeamPanel
            team={awayTeam}
            side="away"
            isPossession={gameState.possession === 'away'}
            onUpdateScore={(pts) => setAwayTeam(prev => ({ ...prev, score: Math.max(0, prev.score + pts) }))}
            onUpdateFouls={(delta) => setAwayTeam(prev => ({ ...prev, fouls: Math.max(0, prev.fouls + delta) }))}
            onUpdateTimeouts={(delta) => setAwayTeam(prev => ({ ...prev, timeouts: Math.max(0, prev.timeouts + delta) }))}
            onNameChange={(name) => setAwayTeam(prev => ({ ...prev, name }))}
          />
        </div>
      </main>

      {/* Control Footer & AI Commentary */}
      <footer className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-gray-800">
        <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800 flex flex-col gap-4">
          <h3 className="text-gray-400 font-bold uppercase text-xs tracking-widest">Game Management</h3>
          <div className="grid grid-cols-2 gap-2">
            <button onClick={nextPeriod} className="bg-gray-800 hover:bg-gray-700 p-2 rounded text-xs font-bold uppercase">Next Period</button>
            <button onClick={() => setGameState(p => ({...p, gameClock: 720, shotClock: 24}))} className="bg-gray-800 hover:bg-gray-700 p-2 rounded text-xs font-bold uppercase">Reset Clock</button>
            <button onClick={() => window.location.reload()} className="bg-red-900/30 hover:bg-red-900/50 p-2 rounded text-xs font-bold uppercase text-red-400 border border-red-900/50">Full Reset</button>
            <button onClick={() => triggerAiCommentary()} disabled={isAiThinking} className="bg-orange-900/30 hover:bg-orange-900/50 p-2 rounded text-xs font-bold uppercase text-orange-400 border border-orange-900/50">
              {isAiThinking ? 'Analyzing...' : 'AI Insights'}
            </button>
          </div>
        </div>

        <div className="md:col-span-2 bg-gray-900/50 p-6 rounded-2xl border border-gray-800 flex flex-col gap-4 max-h-64">
          <div className="flex justify-between items-center">
            <h3 className="text-gray-400 font-bold uppercase text-xs tracking-widest">Live Commentary & AI Analysis</h3>
            <span className="text-[10px] text-orange-500 font-bold bg-orange-500/10 px-2 py-0.5 rounded">BETA</span>
          </div>
          <div className="overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-gray-800">
            {commentary.length === 0 && <p className="text-gray-600 text-sm italic">No commentary yet. Start the clock!</p>}
            {commentary.map((log, i) => (
              <div key={i} className={`text-sm flex gap-3 ${log.type === 'AI' ? 'text-orange-200' : 'text-gray-400'}`}>
                <span className="text-[10px] font-mono text-gray-600 mt-1 whitespace-nowrap">{log.timestamp}</span>
                <p>
                  {log.type === 'AI' && <span className="font-black text-orange-500 mr-2">[AI]</span>}
                  {log.message}
                </p>
              </div>
            ))}
          </div>
        </div>
      </footer>

      {/* Keyboard Shortcuts Hint */}
      <div className="text-center text-[10px] text-gray-700 uppercase tracking-widest pb-4">
        Pro Tip: Customize team names by clicking them directly. All stats update in real-time.
      </div>
    </div>
  );
};

export default App;
