'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardSidebar from './DashboardSidebar';
import MacrosSection from './sections/MacrosSection';
import CalculatorsSection from './sections/CalculatorsSection';
import DesignSection from './sections/DesignSection';
import DocumentationSection from './sections/DocumentationSection';
import PluginsSection from './sections/PluginsSection';

type AuthMeResponse = {
  ok: true;
  user: { id: string; email: string; deviceId: string; isAdmin: boolean };
  plan: { planKey: string; endsAt: string | Date } | null;
};

type PlanStatusResponse = {
  ok: true;
  user: { id: string; email: string };
  plan: { planKey: string; status: string; endsAt: string | Date | null };
};

type ApiError = { ok: false; error: string };

type Tab = 'macros' | 'calculators' | 'design' | 'documentation' | 'plugins' | 'plan' | 'admin';

const tabsBase: Array<{ id: Tab; label: string; icon: string }> = [
  { id: 'macros', label: 'Macros', icon: '🧩' },
  { id: 'calculators', label: 'Cálculos', icon: '🧮' },
  { id: 'design', label: 'Design', icon: '🎨' },
  { id: 'documentation', label: 'Documentação', icon: '📚' },
  { id: 'plugins', label: 'Plugins', icon: '🟢' },
  { id: 'plan', label: 'Plano', icon: '🎁' },
];

export default function DashboardPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('macros');
  const [menuOpen, setMenuOpen] = useState(false);

  const [redeemBusy, setRedeemBusy] = useState(false);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [me, setMe] = useState<AuthMeResponse | null>(null);
  const [plan, setPlan] = useState<PlanStatusResponse | null>(null);

  const tabs = me?.user?.isAdmin ? [...tabsBase, { id: 'admin' as Tab, label: 'Admin', icon: '🔐' }] : tabsBase;

  async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
    const res = await fetch(url, { credentials: 'include', ...init });
    if (!res.ok) return ({ ok: false, error: `${res.status} ${res.statusText}` } as unknown) as T;
    return (await res.json().catch(() => null)) as T;
  }

  const refreshStatus = useCallback(async () => {
    setMessage(null);
    setError(null);

    const [meRes, planRes] = await Promise.allSettled([
      fetchJson<AuthMeResponse | ApiError>('/api/me', { method: 'GET' }),
      fetchJson<PlanStatusResponse | ApiError>('/api/plans/status', { method: 'GET' }),
    ]);

    if (meRes.status === 'fulfilled') {
      const v = meRes.value;
      if (v && 'ok' in v && v.ok === true) setMe(v as AuthMeResponse);
      else setMe(null);
    }

    if (planRes.status === 'fulfilled') {
      const v = planRes.value;
      if (v && 'ok' in v && v.ok === true) setPlan(v as PlanStatusResponse);
      else setPlan(null);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      try {
        await refreshStatus();
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [refreshStatus]);

  useEffect(() => {
    if (!loading && me === null) router.replace('/');
  }, [loading, me, router]);

  async function handleRedeem() {
    setRedeemBusy(true);
    setMessage(null);
    setError(null);

    try {
      if (!code.trim()) throw new Error('invalid_code');

      type RedeemResponse = { ok: true; plan?: { planKey: string } } | { ok: false; error: string };

      const data = await fetchJson<RedeemResponse>('/api/plans/redeem', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ code: code.trim() }),
      });

      if (!data || data.ok !== true) throw new Error(data && 'error' in data ? data.error : 'redeem_failed');

      setMessage(`Plano ativado: ${data.plan?.planKey || ''}`.trim());
      await refreshStatus();
      setCode('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'unknown_error');
    } finally {
      setRedeemBusy(false);
    }
  }

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    router.replace('/');
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a1118] via-[#0d1b2a] to-[#0f2438] flex items-center justify-center">
        <div className="text-white text-xl">Carregando...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a1118] via-[#0d1b2a] to-[#0f2438] text-white p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-black text-white">💡 Iluminador Pro</h1>
              <p className="text-white/60 text-sm">Sistema profissional de iluminação e automação</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden md:block text-right">
                <div className="text-white font-semibold">{me?.user?.email}</div>
                <div className="text-white/60 text-xs">Plano: {plan?.plan?.planKey || 'FREE'}</div>
              </div>
              <button
                onClick={handleLogout}
                className="backdrop-blur-md bg-red-500/30 border border-red-400/50 rounded-xl px-4 py-2 text-white font-semibold hover:bg-red-500/50 transition"
              >
                Sair
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="md:col-span-1">
            <DashboardSidebar
              mobile={menuOpen}
              items={tabs}
              activeTab={tab}
              onSelect={setTab}
              onCloseMobile={() => setMenuOpen(false)}
              panelBg="bg-white/10"
              panelBorder="border-white/20"
            />
          </div>

          {/* Content */}
          <div className="md:col-span-3 space-y-6">
            {/* Alerts */}
            {message && (
              <div className="backdrop-blur-xl bg-green-500/20 border border-green-400/50 rounded-2xl p-4 text-white">
                ✓ {message}
              </div>
            )}
            {error && (
              <div className="backdrop-blur-xl bg-red-500/20 border border-red-400/50 rounded-2xl p-4 text-white">
                ✗ {error}
              </div>
            )}

            {/* Tab Content */}
            {tab === 'macros' && <MacrosSection />}
            {tab === 'calculators' && <CalculatorsSection />}
            {tab === 'design' && <DesignSection />}
            {tab === 'documentation' && <DocumentationSection />}
            {tab === 'plugins' && <PluginsSection />}

            {/* Plan Tab */}
            {tab === 'plan' && (
              <div className="space-y-4">
                <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
                  <h3 className="text-lg font-bold text-white mb-4">🎁 Resgatar Código</h3>
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      placeholder="Cole o código aqui..."
                      className="w-full backdrop-blur-md bg-white/5 border border-white/20 rounded-xl px-4 py-2 text-white placeholder-white/50 focus:outline-none focus:border-white/40"
                    />
                    <button
                      onClick={handleRedeem}
                      disabled={redeemBusy}
                      className="w-full backdrop-blur-md bg-gradient-to-r from-green-500/40 to-blue-500/40 border border-white/20 rounded-xl px-4 py-3 text-white font-bold hover:from-green-500/60 hover:to-blue-500/60 transition disabled:opacity-50"
                    >
                      {redeemBusy ? 'Processando...' : 'Resgatar'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Admin Tab */}
            {tab === 'admin' && me?.user?.isAdmin && (
              <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6">
                <h3 className="text-lg font-bold text-white mb-4">🔐 Painel Admin</h3>
                <p className="text-white/60">Funcionalidades de administração em breve...</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu Button */}
      {!menuOpen && (
        <button
          onClick={() => setMenuOpen(true)}
          className="fixed bottom-6 right-6 md:hidden backdrop-blur-md bg-gradient-to-r from-blue-500/40 to-purple-500/40 border border-white/20 rounded-full w-14 h-14 flex items-center justify-center text-2xl hover:from-blue-500/60 hover:to-purple-500/60 transition"
        >
          ☰
        </button>
      )}
    </div>
  );
}
