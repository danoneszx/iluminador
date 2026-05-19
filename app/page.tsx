/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import Console3DLayout from '@/app/components/Console3DLayout';

export default function Home() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Verificação simples de login (mock para este fluxo)
  async function handleAuth() {
    setBusy(true);
    setError(null);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, deviceId: 'default' }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Falha na autenticação');
      router.push('/dashboard');
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Console3DLayout active={false} intensity={0.2}>
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-white/10 bg-black/50 p-8 backdrop-blur">
          <h1 className="mb-6 text-2xl font-black">{mode === 'login' ? 'Entrar' : 'Criar Conta'}</h1>
          <input className="mb-4 w-full rounded-lg bg-white/10 p-3 outline-none" placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
          <input type="password" className="mb-6 w-full rounded-lg bg-white/10 p-3 outline-none" placeholder="Senha" onChange={(e) => setPassword(e.target.value)} />
          <button className="w-full rounded-lg bg-white py-3 font-black text-black" onClick={() => void handleAuth()} disabled={busy}>
            {busy ? 'Carregando...' : mode === 'login' ? 'Entrar' : 'Registrar'}
          </button>
          <button className="mt-4 w-full text-sm opacity-60" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>
            {mode === 'login' ? 'Criar conta' : 'Já tenho conta'}
          </button>
          {error && <p className="mt-4 text-red-500">{error}</p>}
        </div>
      </div>
    </Console3DLayout>
  );
}
