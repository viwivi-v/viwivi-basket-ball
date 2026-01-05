
import React from 'react';

interface ClockProps {
  time: number;
  label: string;
  isRed?: boolean;
  size?: 'large' | 'small';
}

export const ClockDisplay: React.FC<ClockProps> = ({ time, label, isRed, size = 'large' }) => {
  const minutes = Math.floor(time / 60);
  const seconds = time % 60;
  const displayTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  const shotClockTime = time.toString().padStart(2, '0');

  const isShotClock = label.toLowerCase().includes('shot');

  return (
    <div className="flex flex-col items-center justify-center bg-gray-900 border-4 border-gray-800 rounded-xl p-4 shadow-2xl">
      <span className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">{label}</span>
      <div className={`scoreboard-font font-black leading-none ${
        isRed ? 'text-red-500 red-glow' : 'text-orange-500 digital-glow'
      } ${size === 'large' ? 'text-7xl md:text-9xl' : 'text-4xl md:text-6xl'}`}>
        {isShotClock ? shotClockTime : displayTime}
      </div>
    </div>
  );
};
