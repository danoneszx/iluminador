'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type AdminResponse = {
  ok: true;
  user: { id: string; email: string; isAdmin: boolean };
};

type Log = {
  id: string;
  userId: string | null;
  action: string;
  ip: string | null;
  deviceId: string | null;
  createdAt: string;
  meta: string | null;
};

type PlanCode = {
  code: string;
  planKey: string;
  days: number;
  isActive: boolean;
  createdAt: string;
  redeemCount: number;
};

const PLANS = ['FREE', 'Plano Iluminador'];
const ITEMS_PER_PAGE = 10;

export default function AdminPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [tab, setTab] = useState<'codes' | 'logs'>('codes');

  // Codes state
  const [codes, setCodes] = useState<PlanCode[]>([]);
  const [codesLoading, setCodesLoading] = useState(false);
  const [codesPage, setCodesPage] = useState(1);

  // Logs state
  const [logs, setLogs] = useState<Log[]>([]);
  const [logsLoading, setLogsLoading] = useState(false);
  const [logsPage, setLogsPage] = useState(1);

  // Create code form
  const [createForm, setCreateForm] = useState({
    planKey: 'Plano Iluminador',
    days: '30',
    quantity: '1',
  });
  const [createLoading, setCreateLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch('/api/me', { credentials: 'include' });
        const data = (await res.json()) as { ok?: boolean; user?: { isAdmin: boolean } };
        if (!data.ok || !data.user?.isAdmin) {
          router.replace('/');
          return;
        }
        setIsAdmin(true);
        await loadCodes();
      } catch (err) {
        setError('Falha ao verificar autenticação');
        router.replace('/');
      } finally {
        setLoading(false);
      }
    })();
  }, [router]);

  // Efeito para recarregar códigos quando página muda
  useEffect(() => {
    if (isAdmin && tab === 'codes') {
      void loadCodes();
    }
  }, [codesPage]);

  // Efeito para recarregar logs quando página muda
  useEffect(() => {
    if (isAdmin && tab === 'logs') {
      void loadLogs();
    }
  }, [logsPage]);

  async function loadCodes() {
    setCodesLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/codes?limit=${ITEMS_PER_PAGE}&page=${codesPage}`, {
        credentials: 'include',
      });
      const data = (await res.json()) as { ok?: boolean; codes?: PlanCode[]; error?: string };
      if (data.ok && data.codes) {
        setCodes(data.codes);
      } else {
        setError(data.error || 'Erro ao carregar códigos');
      }
    } catch (err) {
      setError('Erro ao carregar códigos');
      console.error('Load codes error:', err);
    } finally {
      setCodesLoading(false);
    }
  }

  async function loadLogs() {
    setLogsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/logs?limit=${ITEMS_PER_PAGE}&page=${logsPage}`, {
        credentials: 'include',
      });
      const data = (await res.json()) as { ok?: boolean; logs?: Log[]; error?: string };
      if (data.ok && data.logs) {
        setLogs(data.logs);
      } else {
        setError(data.error || 'Erro ao carregar logs');
      }
    } catch (err) {
      setError('Erro ao carregar logs');
      console.error('Load logs error:', err);
    } finally {
      setLogsLoading(false);
    }
  }

  async function handleCreateCodes() {
    setCreateLoading(true);
    setError(null);
    setSuccessMessage(null);

    const days = parseInt(createForm.days);
    const quantity = parseInt(createForm.quantity);

    if (!days || days < 1 || !quantity || quantity < 1) {
      setError('Dias e quantidade devem ser maiores que 0');
      setCreateLoading(false);
      return;
    }

    try {
      const res = await fetch('/api/admin/codes', {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          planKey: createForm.planKey,
          days,
          quantity,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; createdCount?: number; error?: string };
      
      if (data.ok && data.createdCount) {
        setSuccessMessage(`✅ ${data.createdCount} código(s) criado(s)`);
        setCreateForm({ planKey: 'Plano Iluminador', days: '30', quantity: '1' });
        setCodesPage(1);
        await loadCodes();
      } else {
        setError(data.error || 'Erro ao criar códigos');
      }
    } catch (err) {
      setError('Erro ao criar códigos');
      console.error('Create codes error:', err);
    } finally {
      setCreateLoading(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 text-black dark:bg-black dark:text-zinc-50">
        <div className="mx-auto max-w-3xl p-6">Carregando...</div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-zinc-50 text-black dark:bg-black dark:text-zinc-50">
        <div className="mx-auto max-w-3xl p-6">Acesso negado</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 text-black dark:bg-black dark:text-zinc-50">
      <div className="mx-auto max-w-6xl p-6">
        <header className="mb-6">
          <h1 className="text-4xl font-black">Admin Panel</h1>
          <p className="mt-1 text-zinc-700 dark:text-zinc-300">Gerenciar Iluminador</p>
        </header>

        {/* Mensagens de erro e sucesso */}
        {error && (
          <div className="mb-6 rounded-lg bg-red-100 px-4 py-3 text-red-800 dark:bg-red-900 dark:text-red-200">
            ❌ {error}
          </div>
        )}
        {successMessage && (
          <div className="mb-6 rounded-lg bg-green-100 px-4 py-3 text-green-800 dark:bg-green-900 dark:text-green-200">
            {successMessage}
          </div>
        )}

        {/* Tabs */}
        <div className="mb-6 flex gap-4 border-b border-black dark:border-zinc-50">
          <button
            onClick={() => {
              setTab('codes');
              setCodesPage(1);
              loadCodes();
            }}
            className={`px-4 py-2 font-bold transition ${
              tab === 'codes'
                ? 'border-b-2 border-black dark:border-zinc-50'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-zinc-50'
            }`}
          >
            Códigos de Plano
          </button>
          <button
            onClick={() => {
              setTab('logs');
              setLogsPage(1);
              loadLogs();
            }}
            className={`px-4 py-2 font-bold transition ${
              tab === 'logs'
                ? 'border-b-2 border-black dark:border-zinc-50'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-zinc-50'
            }`}
          >
            Logs de Auditoria
          </button>
        </div>

        {/* Codes Tab */}
        {tab === 'codes' && (
          <div className="grid gap-6 md:grid-cols-2">
            {/* Create Codes Section */}
            <section className="rounded-xl border-2 border-black bg-white p-4 dark:border-zinc-50 dark:bg-black">
              <h2 className="text-xl font-black">Criar Códigos</h2>

              <div className="mt-4 space-y-3">
                <div>
                  <label className="mb-1 block text-sm font-bold">Plano</label>
                  <select
                    className="w-full rounded-lg border-2 border-black bg-white px-3 py-2 dark:border-zinc-50 dark:bg-black"
                    value={createForm.planKey}
                    onChange={(e) => setCreateForm({ ...createForm, planKey: e.target.value })}
                  >
                    {PLANS.map(plan => (
                      <option key={plan} value={plan}>{plan}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-bold">Dias (1-3650)</label>
                  <input
                    type="number"
                    className="w-full rounded-lg border-2 border-black bg-white px-3 py-2 dark:border-zinc-50 dark:bg-black"
                    value={createForm.days}
                    onChange={(e) => setCreateForm({ ...createForm, days: e.target.value })}
                    min="1"
                    max="3650"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-bold">Quantidade (1-1000)</label>
                  <input
                    type="number"
                    className="w-full rounded-lg border-2 border-black bg-white px-3 py-2 dark:border-zinc-50 dark:bg-black"
                    value={createForm.quantity}
                    onChange={(e) => setCreateForm({ ...createForm, quantity: e.target.value })}
                    min="1"
                    max="1000"
                  />
                </div>

                <button
                  onClick={handleCreateCodes}
                  disabled={createLoading}
                  className="w-full rounded-lg bg-black px-4 py-2 font-black text-white transition hover:translate-y-[-1px] disabled:opacity-60 dark:bg-zinc-50 dark:text-black"
                >
                  {createLoading ? 'Criando...' : 'Criar Códigos'}
                </button>
              </div>
            </section>

            {/* Codes List */}
            <section className="rounded-xl border-2 border-black bg-white p-4 dark:border-zinc-50 dark:bg-black">
              <h2 className="text-xl font-black">Códigos ({codes.length} no total)</h2>

              <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
                {codesLoading ? (
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">Carregando...</p>
                ) : codes.length === 0 ? (
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">Nenhum código criado ainda</p>
                ) : (
                  codes.map((code) => (
                    <div key={code.code} className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-mono text-xs font-bold select-all">{code.code}</div>
                        <span className={`text-xs px-2 py-1 rounded ${code.isActive ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'}`}>
                          {code.isActive ? 'Ativo' : 'Inativo'}
                        </span>
                      </div>
                      <div className="text-xs text-zinc-600 dark:text-zinc-400">
                        {code.planKey} • {code.days}d • {code.redeemCount} resgate(s)
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Pagination */}
              {codes.length > 0 && (
                <div className="mt-4 flex gap-2 justify-center">
                  <button
                    onClick={() => setCodesPage(Math.max(1, codesPage - 1))}
                    disabled={codesPage === 1}
                    className="px-3 py-1 text-sm rounded border border-black dark:border-zinc-50 disabled:opacity-50"
                  >
                    ← Anterior
                  </button>
                  <span className="px-3 py-1 text-sm">Página {codesPage}</span>
                  <button
                    onClick={() => setCodesPage(codesPage + 1)}
                    disabled={codes.length < ITEMS_PER_PAGE}
                    className="px-3 py-1 text-sm rounded border border-black dark:border-zinc-50 disabled:opacity-50"
                  >
                    Próxima →
                  </button>
                </div>
              )}
            </section>
          </div>
        )}

        {/* Logs Tab */}
        {tab === 'logs' && (
          <section className="rounded-xl border-2 border-black bg-white p-4 dark:border-zinc-50 dark:bg-black">
            <h2 className="text-xl font-black">Logs de Auditoria ({logs.length})</h2>

            <div className="mt-4 space-y-2 max-h-96 overflow-y-auto">
              {logsLoading ? (
                <p className="text-sm text-zinc-600 dark:text-zinc-400">Carregando...</p>
              ) : logs.length === 0 ? (
                <p className="text-sm text-zinc-600 dark:text-zinc-400">Nenhum log registrado</p>
              ) : (
                logs.map((log) => (
                  <div key={log.id} className="rounded-lg border border-zinc-200 bg-zinc-50 p-3 dark:border-zinc-800 dark:bg-zinc-950">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                        {log.action}
                      </span>
                      <span className="text-xs text-zinc-500">
                        {new Date(log.createdAt).toLocaleString('pt-BR')}
                      </span>
                    </div>
                    <div className="text-xs text-zinc-600 dark:text-zinc-400 flex gap-2">
                      {log.userId && <span>User: {log.userId.slice(0, 8)}</span>}
                      {log.ip && <span>IP: {log.ip}</span>}
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Pagination */}
            {logs.length > 0 && (
              <div className="mt-4 flex gap-2 justify-center">
                <button
                  onClick={() => setLogsPage(Math.max(1, logsPage - 1))}
                  disabled={logsPage === 1}
                  className="px-3 py-1 text-sm rounded border border-black dark:border-zinc-50 disabled:opacity-50"
                >
                  ← Anterior
                </button>
                <span className="px-3 py-1 text-sm">Página {logsPage}</span>
                <button
                  onClick={() => setLogsPage(logsPage + 1)}
                  disabled={logs.length < ITEMS_PER_PAGE}
                  className="px-3 py-1 text-sm rounded border border-black dark:border-zinc-50 disabled:opacity-50"
                >
                  Próxima →
                </button>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
