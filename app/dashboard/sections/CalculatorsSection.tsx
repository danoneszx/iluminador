'use client';

import { useState } from 'react';

export default function CalculatorsSection() {
  const [dmxCalc, setDmxCalc] = useState({ universes: 1, channels: 1 });
  const [voltageCalc, setVoltageCalc] = useState({ voltage: 230, current: 10, distance: 50, cableAwg: 16 });
  const [beamCalc, setBeamCalc] = useState({ distance: 10, angle: 45 });
  const [tapTempo, setTapTempo] = useState(120);

  const dmxTotal = dmxCalc.universes * 512 + dmxCalc.channels;
  const voltageDrop = (voltageCalc.voltage * voltageCalc.current * voltageCalc.distance) / 100;
  const beamWidth = 2 * voltageCalc.distance * Math.tan((beamCalc.angle / 2) * (Math.PI / 180));

  return (
    <div className="space-y-4">
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">🌐 Calculadora DMX</h3>
        <div className="space-y-3">
          <div>
            <label className="text-white/70 text-sm">Universos</label>
            <input
              type="number"
              min="1"
              value={dmxCalc.universes}
              onChange={(e) => setDmxCalc({ ...dmxCalc, universes: parseInt(e.target.value) || 1 })}
              className="w-full backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-white/40"
            />
          </div>
          <div>
            <label className="text-white/70 text-sm">Canais adicionais</label>
            <input
              type="number"
              min="0"
              max="512"
              value={dmxCalc.channels}
              onChange={(e) => setDmxCalc({ ...dmxCalc, channels: parseInt(e.target.value) || 1 })}
              className="w-full backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-white/40"
            />
          </div>
          <div className="backdrop-blur-md bg-white/5 border border-white/20 rounded-xl p-3">
            <div className="text-white/60 text-sm">Total de canais:</div>
            <div className="text-2xl font-bold text-white">{dmxTotal}</div>
          </div>
        </div>
      </div>

      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">⚡ Queda de Tensão</h3>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-white/70 text-sm">Tensão (V)</label>
              <input
                type="number"
                value={voltageCalc.voltage}
                onChange={(e) => setVoltageCalc({ ...voltageCalc, voltage: parseFloat(e.target.value) || 230 })}
                className="w-full backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-white/40"
              />
            </div>
            <div>
              <label className="text-white/70 text-sm">Corrente (A)</label>
              <input
                type="number"
                value={voltageCalc.current}
                onChange={(e) => setVoltageCalc({ ...voltageCalc, current: parseFloat(e.target.value) || 10 })}
                className="w-full backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-white/40"
              />
            </div>
          </div>
          <div>
            <label className="text-white/70 text-sm">Distância (m)</label>
            <input
              type="number"
              value={voltageCalc.distance}
              onChange={(e) => setVoltageCalc({ ...voltageCalc, distance: parseFloat(e.target.value) || 50 })}
              className="w-full backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-white/40"
            />
          </div>
          <div className="backdrop-blur-md bg-white/5 border border-white/20 rounded-xl p-3">
            <div className="text-white/60 text-sm">Queda de tensão:</div>
            <div className="text-2xl font-bold text-white">{voltageDrop.toFixed(2)}V</div>
          </div>
        </div>
      </div>

      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">🎯 Ângulo de Abertura</h3>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-white/70 text-sm">Distância (m)</label>
              <input
                type="number"
                value={beamCalc.distance}
                onChange={(e) => setBeamCalc({ ...beamCalc, distance: parseFloat(e.target.value) || 10 })}
                className="w-full backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-white/40"
              />
            </div>
            <div>
              <label className="text-white/70 text-sm">Ângulo (°)</label>
              <input
                type="number"
                value={beamCalc.angle}
                onChange={(e) => setBeamCalc({ ...beamCalc, angle: parseFloat(e.target.value) || 45 })}
                className="w-full backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-white/40"
              />
            </div>
          </div>
          <div className="backdrop-blur-md bg-white/5 border border-white/20 rounded-xl p-3">
            <div className="text-white/60 text-sm">Largura do feixe:</div>
            <div className="text-2xl font-bold text-white">{beamWidth.toFixed(2)}m</div>
          </div>
        </div>
      </div>

      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">♪ Tap Tempo</h3>
        <div className="space-y-3">
          <div className="text-center">
            <div className="text-4xl font-bold text-white mb-4">{tapTempo.toFixed(0)}</div>
            <div className="text-white/60 text-sm">BPM</div>
          </div>
          <button
            onClick={() => setTapTempo(prev => prev + 1)}
            className="w-full backdrop-blur-md bg-gradient-to-r from-blue-500/40 to-purple-500/40 border border-white/20 rounded-xl px-4 py-3 text-white font-bold hover:from-blue-500/60 hover:to-purple-500/60 transition text-lg"
          >
            TAP
          </button>
          <button
            onClick={() => setTapTempo(120)}
            className="w-full backdrop-blur-md bg-white/10 border border-white/20 rounded-xl px-4 py-2 text-white font-semibold hover:bg-white/20 transition"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}
