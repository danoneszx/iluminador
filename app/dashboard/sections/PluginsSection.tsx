'use client';

import { useState } from 'react';

export default function PluginsSection() {
  const [search, setSearch] = useState('');

  const plugins = [
    { id: 1, name: 'DMX Logger', version: '2.1.0', author: 'Community', downloads: '1.2K', rating: 4.8 },
    { id: 2, name: 'Macro Recorder', version: '1.5.3', author: 'Official', downloads: '3.5K', rating: 4.9 },
    { id: 3, name: 'Color Picker', version: '1.0.0', author: 'Community', downloads: '800', rating: 4.7 },
    { id: 4, name: 'Timecode Sync', version: '2.0.1', author: 'Official', downloads: '2.1K', rating: 4.6 },
  ];

  const resources = [
    { category: 'PWA Offline', description: 'Use o site sem internet', icon: '📱' },
    { category: 'Shortcuts', description: 'Mapa de atalhos do teclado', icon: '⌨️' },
    { category: 'Easter Eggs', description: 'Comandos secretos', icon: '🥚' },
    { category: 'Sound Feedback', description: 'Click de teclado mecânico', icon: '🔊' },
  ];

  const filtered = plugins.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.author.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">🟢 Repositório de Plugins LUA</h3>
        <div className="mb-4">
          <input
            type="text"
            placeholder="Buscar plugins..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-4 py-2 text-white placeholder-white/50 focus:outline-none focus:border-white/40"
          />
        </div>
        <div className="space-y-2">
          {filtered.map((plugin) => (
            <div key={plugin.id} className="backdrop-blur-md bg-white/5 border border-white/20 rounded-xl p-3 hover:bg-white/10 transition">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="font-semibold text-white">{plugin.name}</div>
                  <div className="text-xs text-white/60">{plugin.author}</div>
                </div>
                <button className="backdrop-blur-md bg-blue-500/40 border border-blue-400/50 rounded-lg px-3 py-1 text-white text-sm font-semibold hover:bg-blue-500/60 transition">
                  Install
                </button>
              </div>
              <div className="flex gap-4 mt-2 text-xs text-white/60">
                <span>v{plugin.version}</span>
                <span>⭐ {plugin.rating}</span>
                <span>📥 {plugin.downloads}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">🔧 Tradutor de Sintaxe</h3>
        <div className="space-y-3">
          <textarea
            placeholder="Escreva em linguagem humana..."
            rows={4}
            className="w-full backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-4 py-2 text-white placeholder-white/50 focus:outline-none focus:border-white/40 resize-none"
          />
          <button className="w-full backdrop-blur-md bg-gradient-to-r from-blue-500/40 to-purple-500/40 border border-white/20 rounded-xl px-4 py-2 text-white font-semibold hover:from-blue-500/60 hover:to-purple-500/60 transition">
            Traduzir para MA2
          </button>
          <div className="backdrop-blur-md bg-white/5 border border-white/20 rounded-xl p-3">
            <code className="text-white/70 text-sm font-mono">AT 1 FULL\n AT 2 50 TIME 2\n...</code>
          </div>
        </div>
      </div>

      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">🎁 Recursos Avançados</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {resources.map((resource, idx) => (
            <button
              key={idx}
              className="backdrop-blur-md bg-white/5 border border-white/20 rounded-xl p-3 hover:bg-white/10 transition text-left"
            >
              <div className="text-2xl mb-2">{resource.icon}</div>
              <div className="font-semibold text-white text-sm">{resource.category}</div>
              <div className="text-xs text-white/60">{resource.description}</div>
            </button>
          ))}
        </div>
      </div>

      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">📲 Console Log Simulado</h3>
        <div className="backdrop-blur-md bg-black/40 border border-white/20 rounded-xl p-3 font-mono text-xs text-green-400 h-32 overflow-auto">
          <div>&gt; Sistema iniciado</div>
          <div>&gt; Conectado ao hardware</div>
          <div>&gt; DMX enviando dados...</div>
          <div className="text-white/60">&gt; Aguardando entrada...</div>
        </div>
      </div>
    </div>
  );
}
