'use client'
import { useState } from 'react'
import Navbar from '@/components/Navbar'

export default function LoginPage() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) setError(data.error)
    else window.location.href = '/'
  }

  return (
    <main className="min-h-screen" style={{ backgroundColor: '#1A1A2E' }}>
      <Navbar voltar />
      <div className="flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold" style={{ color: '#FF6B00' }}>AngoMa</h1>
            <p className="text-gray-400 mt-2">Entra na tua conta</p>
          </div>
          <div className="bg-gray-900 p-8 rounded-2xl shadow-xl">
            {error && (
              <div className="bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl mb-6 text-sm">
                {error}
              </div>
            )}
            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div>
                <label className="text-gray-400 text-sm mb-2 block">Username</label>
                <input type="text" placeholder="O teu username"
                  value={form.username} onChange={e => setForm({ ...form, username: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 focus:border-orange-500 transition-colors" />
              </div>
              <div>
                <label className="text-gray-400 text-sm mb-2 block">Senha</label>
                <input type="password" placeholder="A tua senha"
                  value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 focus:border-orange-500 transition-colors" />
              </div>
              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-xl font-bold text-white mt-2 transition-opacity hover:opacity-80 disabled:opacity-50"
                style={{ backgroundColor: '#FF6B00' }}>
                {loading ? 'A entrar...' : 'Entrar'}
              </button>
            </form>
            <p className="text-gray-500 text-sm text-center mt-6">
              Não tens conta?{' '}
              <a href="/registar" style={{ color: '#FF6B00' }} className="font-semibold hover:opacity-80">
                Registar
              </a>
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}