'use client';

import { useState } from 'react';

export default function DesignSection() {
  const [colorInput, setColorInput] = useState('#FF5733');
  const hexToRgb = (hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : 'Inválido';
  };

  const themes = [
    { name: 'Dark Blue', colors: ['#0a2237', '#1a4d5f', '#2d7a99'] },
    { name: 'Purple Neon', colors: ['#1a0033', '#4d0099', '#9933ff'] },
    { name: 'Cyan Dream', colors: ['#001a33', '#0066cc', '#00ccff'] },
    { name: 'Warm', colors: ['#331a00', '#994d00', '#ff9933'] },
  ];

  const connectors = [
    { name: 'DMX XLR 5-pin', pins: ['1: GND', '2: D-', '3: D+', '4: GND', '5: GND (opt.)'] },
    { name: 'Ethernet CAT6', pins: ['1: W/O', '2: O', '3: W/G', '4: B', '5: W/B', '6: G', '7: W/Br', '8: Br'] },
    { name: 'PowerCON', pins: ['1: L', '2: N', '3: PE (GND)', '4: PE (GND)'] },
  ];

  return (
    <div className="space-y-4">
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">🎨 Conversor de Cores</h3>
        <div className="space-y-3">
          <div className="flex gap-3 items-center">
            <input
              type="color"
              value={colorInput}
              onChange={(e) => setColorInput(e.target.value)}
              className="w-16 h-16 rounded-xl cursor-pointer border border-white/20"
            />
            <input
              type="text"
              value={colorInput}
              onChange={(e) => setColorInput(e.target.value)}
              className="flex-1 backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-4 py-2 text-white font-mono focus:outline-none focus:border-white/40"
              placeholder="#000000"
            />
          </div>
          <div className="backdrop-blur-md bg-white/5 border border-white/20 rounded-xl p-3">
            <div className="text-white/60 text-sm">RGB:</div>
            <code className="text-white font-mono">{hexToRgb(colorInput)}</code>
          </div>
        </div>
      </div>

      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">🎭 Galeria de Temas</h3>
        <div className="grid grid-cols-2 gap-3">
          {themes.map((theme, idx) => (
            <button
              key={idx}
              className="backdrop-blur-md bg-white/5 border border-white/20 rounded-xl p-3 hover:border-white/40 transition text-left"
            >
              <div className="font-semibold text-white text-sm mb-2">{theme.name}</div>
              <div className="flex gap-1">
                {theme.colors.map((color, i) => (
                  <div
                    key={i}
                    className="w-6 h-6 rounded-md border border-white/30"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">📌 Pinagem de Conectores</h3>
        <div className="space-y-3">
          {connectors.map((conn, idx) => (
            <div key={idx} className="backdrop-blur-md bg-white/5 border border-white/20 rounded-xl p-3">
              <div className="font-semibold text-white text-sm mb-2">{conn.name}</div>
              <div className="text-xs text-white/70 space-y-1">
                {conn.pins.map((pin, i) => (
                  <div key={i}>{pin}</div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">📋 Ícones Disponíveis</h3>
        <div className="grid grid-cols-6 gap-2">
          {['🎭', '💡', '🎯', '⚙️', '🔧', '⚡', '📊', '🔐', '✨', '🚨', '💾', '🌐'].map((icon, idx) => (
            <button
              key={idx}
              className="backdrop-blur-md bg-white/5 border border-white/20 rounded-lg p-2 hover:bg-white/10 transition text-2xl"
              title="Copiar"
            >
              {icon}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
