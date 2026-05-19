'use client';

import { useState } from 'react';

export default function DocumentationSection() {
  const [showChecklist, setShowChecklist] = useState(true);

  const checklist = [
    { id: 1, task: 'Verificar DMX 512 em todos os universos', checked: false },
    { id: 2, task: 'Testar cabos de força', checked: false },
    { id: 3, task: 'Calibrar sensores de movimento', checked: false },
    { id: 4, task: 'Fazer backup dos showfiles', checked: false },
    { id: 5, task: 'Testar sistema de som', checked: false },
  ];

  const errorCodes = [
    { code: 'ERR_DMX_LOSS', meaning: 'Perda de sinal DMX', solution: 'Verificar conectores e terminadores' },
    { code: 'ERR_TIMEOUT', meaning: 'Comando timeout', solution: 'Reiniciar hardware' },
    { code: 'ERR_MEM_LOW', meaning: 'Memória baixa', solution: 'Liberar memória ou reiniciar' },
    { code: 'ERR_LOAD_FAIL', meaning: 'Falha ao carregar showfile', solution: 'Verificar integridade do arquivo' },
  ];

  return (
    <div className="space-y-4">
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">✅ Checklist de Montagem</h3>
        <div className="space-y-2">
          {checklist.map((item) => (
            <label key={item.id} className="flex items-center gap-3 cursor-pointer backdrop-blur-md bg-white/5 border border-white/20 rounded-xl p-3 hover:bg-white/10 transition">
              <input type="checkbox" defaultChecked={item.checked} className="w-5 h-5 rounded" />
              <span className="text-white flex-1">{item.task}</span>
            </label>
          ))}
        </div>
      </div>

      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">📋 Gerador de Rider Técnico</h3>
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Nome do evento..."
            className="w-full backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-4 py-2 text-white placeholder-white/50 focus:outline-none focus:border-white/40"
          />
          <textarea
            placeholder="Equipamentos necessários..."
            rows={4}
            className="w-full backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-4 py-2 text-white placeholder-white/50 focus:outline-none focus:border-white/40 resize-none"
          />
          <button className="w-full backdrop-blur-md bg-gradient-to-r from-blue-500/40 to-purple-500/40 border border-white/20 rounded-xl px-4 py-2 text-white font-semibold hover:from-blue-500/60 hover:to-purple-500/60 transition">
            Gerar PDF
          </button>
        </div>
      </div>

      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">📖 Dicionário de Erros</h3>
        <div className="space-y-2">
          {errorCodes.map((error, idx) => (
            <div key={idx} className="backdrop-blur-md bg-white/5 border border-white/20 rounded-xl p-3">
              <div className="font-mono text-red-400 text-sm font-bold">{error.code}</div>
              <div className="text-white text-sm mt-1">{error.meaning}</div>
              <div className="text-white/60 text-xs mt-1">💡 {error.solution}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
        <h3 className="text-lg font-bold text-white mb-4">📔 Diário de Bordo</h3>
        <div className="space-y-3">
          <input
            type="text"
            placeholder="Título do evento..."
            className="w-full backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-4 py-2 text-white placeholder-white/50 focus:outline-none focus:border-white/40"
          />
          <textarea
            placeholder="Anotações da apresentação..."
            rows={4}
            className="w-full backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-4 py-2 text-white placeholder-white/50 focus:outline-none focus:border-white/40 resize-none"
          />
          <button className="w-full backdrop-blur-md bg-gradient-to-r from-green-500/40 to-blue-500/40 border border-white/20 rounded-xl px-4 py-2 text-white font-semibold hover:from-green-500/60 hover:to-blue-500/60 transition">
            Salvar Entrada
          </button>
        </div>
      </div>
    </div>
  );
}
