import React, { useState } from 'react';
import { COLORS } from './GameConstants';

export default function NamePrompt({ onSubmit }) {
  const [name, setName] = useState('');

  const handleSubmit = () => {
    onSubmit(name.trim() || 'Runner-77');
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center px-6"
      style={{ background: 'rgba(5,5,20,0.95)', backdropFilter: 'blur(8px)' }}>
      <div className="w-full max-w-xs flex flex-col items-center gap-4">
        <div className="text-center">
          <p className="text-xs tracking-[0.4em] mb-2" style={{ color: COLORS.neonMagenta }}>SYSTEM INIT</p>
          <h2 className="text-xl font-black" style={{ color: COLORS.neonCyan, textShadow: `0 0 15px ${COLORS.neonCyan}` }}>
            ENTER RUNNER ID
          </h2>
          <p className="text-[10px] mt-2" style={{ color: '#556677' }}>
            Your identity in Neo Tokyo's network
          </p>
        </div>

        <input
          type="text"
          placeholder="Runner-77"
          value={name}
          onChange={e => setName(e.target.value.slice(0, 20))}
          maxLength={20}
          className="w-full px-4 py-3 rounded-xl text-center text-lg font-bold outline-none"
          style={{
            background: 'rgba(0,240,255,0.08)',
            color: '#fff',
            border: `2px solid ${COLORS.neonCyan}44`,
            caretColor: COLORS.neonCyan,
          }}
          autoFocus
        />

        <button onClick={handleSubmit}
          className="w-full py-3 rounded-xl font-bold text-base tracking-wider transition-all active:scale-95"
          style={{
            background: `linear-gradient(135deg, ${COLORS.neonCyan}, ${COLORS.neonMagenta})`,
            color: '#fff',
            boxShadow: `0 0 20px ${COLORS.neonCyan}33`,
          }}>
          INITIALIZE →
        </button>

        <p className="text-[9px]" style={{ color: '#334455' }}>Editable anytime in Profile</p>
      </div>
    </div>
  );
}