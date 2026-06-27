'use client'
import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'

export default function Navbar({ voltar }: { voltar?: boolean }) {
  const pathname = usePathname()
  const [user, setUser] = useState<any>(null)
  const [notificacoesNaoLidas, setNotificacoesNaoLidas] = useState(0)

  useEffect(() => {
    fetch('/api/me')
      .then(res => res.json())
      .then(data => { if (!data.error) setUser(data) })
  }, [])

  useEffect(() => {
    if (!user) return
    fetch('/api/notificacoes')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          const naoLidas = data.filter((n: any) => !n.lida).length
          setNotificacoesNaoLidas(naoLidas)
        }
      })
      .catch(() => {})
  }, [user])

  async function sair() {
    await fetch('/api/auth/logout', { method: 'POST' })
    setUser(null)
    window.location.href = '/'
  }

  return (
    <nav style={{ backgroundColor: '#1A1A2E', borderBottom: '1px solid #2a2a3e', position: 'sticky', top: 0, zIndex: 50 }}>
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2">

        {/* Esquerda — logo */}
        <div className="flex items-center gap-2">
          {voltar && (
            <button onClick={() => window.history.back()}
              className="px-3 py-2 rounded-lg text-sm font-bold text-white flex items-center gap-1"
              style={{ backgroundColor: '#FF6B00' }}>
              &larr; Voltar
            </button>
          )}
          <a href="/" className="flex items-center">
            <span className="text-xl font-black" style={{ color: '#FF6B00' }}>Ango</span>
            <span className="text-xl font-black text-white">Ma</span>
            <span style={{ color: '#22c55e', fontSize: '18px', marginLeft: '2px' }}>&#128722;</span>
          </a>
        </div>

        {/* Direita */}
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
                &#128230; <span className="hidden md:inline">Painel</span>
              </a>
            )}

            {user.role === 'ADMIN' && (
              <a href="/admin"
                className="px-3 py-2 rounded-lg text-xs font-bold text-white"
                style={{ backgroundColor: '#7c3aed' }}>
                &#9881; <span className="hidden md:inline">Admin</span>
              </a>
            )}

            <a href="/favoritos"
              className="px-3 py-2 rounded-lg text-xs font-bold text-white"
              style={{ backgroundColor: '#3b3b5c' }}>
              &#10084; <span className="hidden md:inline">Favoritos</span>
            </a>

            <a href="/notificacoes"
              className="px-3 py-2 rounded-lg text-xs font-bold text-white relative"
              style={{ backgroundColor: '#3b3b5c' }}>
              &#128276;
              {notificacoesNaoLidas > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                  {notificacoesNaoLidas > 9 ? '9+' : notificacoesNaoLidas}
                </span>
              )}
            </a>

            {/* Separador */}
            <div className="w-px h-6 bg-gray-700 mx-1 hidden md:block"></div>

            {/* Avisos — destacado */}
            <a href="/avisos"
              className="px-3 py-2 rounded-lg text-xs font-bold hidden md:block"
              style={{ backgroundColor: '#854d0e', color: '#fbbf24', border: '1px solid #a16207' }}>
              &#9888; Avisos
            </a>

            {/* Ola user */}
            <a href="/perfil"
              className="px-3 py-2 rounded-lg text-xs font-bold text-white hidden md:block"
              style={{ backgroundColor: '#3b3b5c' }}>
              Ola, <strong>{user.fullName?.split(' ')[0]}</strong>
            </a>

            {/* Sair */}
            <button onClick={sair}
              className="px-3 py-2 rounded-lg text-xs font-bold text-white"
              style={{ backgroundColor: '#dc2626' }}>
              Sair
            </button>

          </div>
        ) : (
          <div className="flex items-center gap-2">
            <a href="/avisos"
              className="px-3 py-2 rounded-lg text-xs font-bold hidden md:block"
              style={{ backgroundColor: '#854d0e', color: '#fbbf24', border: '1px solid #a16207' }}>
              &#9888; Avisos
            </a>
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