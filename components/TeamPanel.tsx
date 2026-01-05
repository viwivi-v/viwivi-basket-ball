
import React from 'react';
import { TeamState } from '../types';

interface TeamPanelProps {
  team: TeamState;
  side: 'home' | 'away';
  isPossession: boolean;
  onUpdateScore: (points: number) => void;
  onUpdateFouls: (delta: number) => void;
  onUpdateTimeouts: (delta: number) => void;
  onNameChange: (name: string) => void;
}

export const TeamPanel: React.FC<TeamPanelProps> = ({
  team,
  side,
  isPossession,
  onUpdateScore,
  onUpdateFouls,
  onUpdateTimeouts,
  onNameChange
}) => {
  const alignmentClass = side === 'home' ? 'items-start' : 'items-end';
  const textAlignClass = side === 'home' ? 'text-left' : 'text-right';

  return (
    <div className={`flex flex-col ${alignmentClass} w-full space-y-4`}>
      <div className="flex items-center gap-3">
        {side === 'home' && isPossession && <div className="w-4 h-4 rounded-full bg-orange-500 animate-pulse shadow-[0_0_10px_#f97316]" />}
        <input
          type="text"
          value={team.name}
          onChange={(e) => onNameChange(e.target.value)}
          className={`bg-transparent text-2xl md:text-4xl font-black uppercase tracking-tighter outline-none hover:bg-gray-800 transition-colors px-2 rounded ${textAlignClass}`}
        />
        {side === 'away' && isPossession && <div className="w-4 h-4 rounded-full bg-orange-500 animate-pulse shadow-[0_0_10px_#f97316]" />}
      </div>

      <div className={`flex flex-col ${alignmentClass} w-full`}>
        <div className="scoreboard-font text-8xl md:text-[10rem] font-black text-white leading-none mb-6">
          {team.score.toString().padStart(2, '0')}
        </div>

        <div className="flex gap-2 mb-8">
          <button onClick={() => onUpdateScore(1)} className="bg-gray-800 hover:bg-orange-600 px-3 py-1 rounded text-sm font-bold transition-colors">+1</button>
          <button onClick={() => onUpdateScore(2)} className="bg-gray-800 hover:bg-orange-600 px-3 py-1 rounded text-sm font-bold transition-colors">+2</button>
          <button onClick={() => onUpdateScore(3)} className="bg-gray-800 hover:bg-orange-600 px-3 py-1 rounded text-sm font-bold transition-colors">+3</button>
          <button onClick={() => onUpdateScore(-1)} className="bg-gray-900 border border-gray-700 hover:bg-red-900 px-3 py-1 rounded text-sm font-bold transition-colors">-1</button>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full md:w-64">
          <div className="bg-gray-900 p-3 rounded-lg border border-gray-800">
            <div className="text-gray-500 text-[10px] uppercase font-bold mb-1">Fouls</div>
            <div className="flex items-center justify-between">
              <span className="scoreboard-font text-2xl text-red-500">{team.fouls}</span>
              <div className="flex flex-col gap-1">
                <button onClick={() => onUpdateFouls(1)} className="text-xs bg-gray-800 p-1 rounded hover:bg-gray-700">▲</button>
                <button onClick={() => onUpdateFouls(-1)} className="text-xs bg-gray-800 p-1 rounded hover:bg-gray-700">▼</button>
              </div>
            </div>
          </div>

          <div className="bg-gray-900 p-3 rounded-lg border border-gray-800">
            <div className="text-gray-500 text-[10px] uppercase font-bold mb-1">TOL</div>
            <div className="flex items-center justify-between">
              <span className="scoreboard-font text-2xl text-blue-500">{team.timeouts}</span>
              <div className="flex flex-col gap-1">
                <button onClick={() => onUpdateTimeouts(1)} className="text-xs bg-gray-800 p-1 rounded hover:bg-gray-700">▲</button>
                <button onClick={() => onUpdateTimeouts(-1)} className="text-xs bg-gray-800 p-1 rounded hover:bg-gray-700">▼</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
