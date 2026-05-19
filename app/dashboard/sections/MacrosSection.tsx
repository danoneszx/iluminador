'use client';

export default function MacrosSection() {
  const macros = [
    { id: 1, name: 'Fade In All', code: 'FADE_IN_ALL', category: 'Basics' },
    { id: 2, name: 'Blackout', code: 'BLACKOUT', category: 'Basics' },
    { id: 3, name: 'Reset All', code: 'RESET_ALL', category: 'Control' },
  ];

  return (
    <div className="space-y-4">
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">📚 Biblioteca de Macros</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {macros.map((macro) => (
            <div
              key={macro.id}
              className="backdrop-blur-md bg-white/5 border border-white/15 rounded-xl p-3 hover:bg-white/10 transition cursor-pointer group"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-semibold text-white text-sm">{macro.name}</div>
                  <div className="text-xs text-white/60">{macro.category}</div>
                </div>
                <button
                  className="text-white/40 group-hover:text-white/80 transition text-xl"
                  title="Copiar código"
                >
                  📋
                </button>
              </div>
              <code className="text-xs text-white/50 block mt-2">{macro.code}</code>
            </div>
          ))}
        </div>
      </div>

      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">🤖 Gerador de Macros</h3>
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Nome da macro..."
            className="w-full backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-4 py-2 text-white placeholder-white/50 focus:outline-none focus:border-white/40"
          />
          <select className="w-full backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-white/40">
            <option value="">Selecione uma categoria...</option>
            <option value="lighting">Iluminação</option>
            <option value="effects">Efeitos</option>
            <option value="control">Controle</option>
          </select>
          <button className="w-full backdrop-blur-md bg-gradient-to-r from-blue-500/40 to-purple-500/40 border border-white/20 rounded-xl px-4 py-2 text-white font-semibold hover:from-blue-500/60 hover:to-purple-500/60 transition">
            Criar Macro
          </button>
        </div>
      </div>

      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">⚡ Comandos Rápidos</h3>
        <div className="grid grid-cols-2 gap-2">
          <button className="backdrop-blur-md bg-red-500/30 border border-red-400/50 rounded-lg px-3 py-2 text-white text-sm font-semibold hover:bg-red-500/50 transition">
            🚨 Pânico
          </button>
          <button className="backdrop-blur-md bg-green-500/30 border border-green-400/50 rounded-lg px-3 py-2 text-white text-sm font-semibold hover:bg-green-500/50 transition">
            ✓ Recuperar
          </button>
        </div>
      </div>
    </div>
  );
}
