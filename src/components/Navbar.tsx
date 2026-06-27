'use client'
import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'

export default function Navbar({ voltar }: { voltar?: boolean }) {
  const pathname = usePathname()
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    fetch('/api/me')
      .then(res => res.json())
      .then(data => { if (!data.error) setUser(data) })
  }, [])

  async function sair() {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
    window.location.href = '/'
  }

  return (
    <nav style={{ backgroundColor: '#1A1A2E', borderBottom: '1px solid #2a2a3e', position: 'sticky', top: 0, zIndex: 50 }}>
      <div className="max-w-6xl mx-auto px-4 py-0 flex items-center justify-between gap-2">

        <div className="flex items-center gap-2">
          {voltar && (
            <button onClick={() => window.history.back()}
              className="px-3 py-2 rounded-lg text-sm font-bold text-white flex items-center gap-1"
              style={{ backgroundColor: '#FF6B00' }}>
              ← Voltar
            </button>
          )}
          <a href="/">
            <img src="/logo.png" alt="AngoMa" style={{ height: '100px', objectFit: 'contain' }} />
          </a>
        </div>

        {user ? (
          <div className="flex items-center gap-2 flex-wrap justify-end">

            {(user.role === 'SELLER' || user.role === 'ADMIN') && (
              <a href="/publicar"
                className="px-3 py-2 rounded-lg text-xs font-bold text-white"
                style={{ backgroundColor: '#FF6B00' }}>
                + Publicar
              </a>
            )}

            {(user.role === 'SELLER' || user.role === 'ADMIN') && (
              <a href="/painel"
                className="px-3 py-2 rounded-lg text-xs font-bold text-white"
                style={{ backgroundColor: '#3b3b5c' }}>
                📦 <span className="hidden md:inline">Painel</span>
              </a>
            )}

            {user.role === 'ADMIN' && (
              <a href="/admin"
                className="px-3 py-2 rounded-lg text-xs font-bold text-white"
                style={{ backgroundColor: '#7c3aed' }}>
                ⚙️ <span className="hidden md:inline">Admin</span>
              </a>
            )}

            <a href="/favoritos"
              className="px-3 py-2 rounded-lg text-xs font-bold text-white"
              style={{ backgroundColor: '#3b3b5c' }}>
              ❤️ <span className="hidden md:inline">Favoritos</span>
            </a>

            <div className="w-px h-6 bg-gray-700 mx-1 hidden md:block"></div>

            <a href="/perfil"
              className="px-3 py-2 rounded-lg text-xs font-bold text-white hidden md:block"
              style={{ backgroundColor: '#3b3b5c' }}>
              Olá, <strong>{user.fullName?.split(' ')[0]}</strong>
            </a>

            <button onClick={sair}
              className="px-3 py-2 rounded-lg text-xs font-bold text-white"
              style={{ backgroundColor: '#dc2626' }}>
              Sair
            </button>

          </div>
        ) : (
          <div className="flex items-center gap-2">
            {pathname !== '/entrar' && pathname !== '/registar' && (
              <a href="/entrar"
                className="px-4 py-2 rounded-lg font-bold text-white text-sm"
                style={{ backgroundColor: '#FF6B00' }}>
                Entrar
              </a>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}