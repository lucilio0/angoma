'use client'
import { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'

export default function NotificacoesPage() {
  const [notificacoes, setNotificacoes] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/notificacoes')
      .then(res => {
        if (res.status === 401) {
          window.location.href = '/entrar'
          return null
        }
        return res.json()
      })
      .then(data => {
        if (data) {
          if (Array.isArray(data)) {
            setNotificacoes(data)
          }
        }
        setLoading(false)
      })
      .catch(() => {
        setLoading(false)
      })
  }, [])

  async function marcarComoLidas() {
    await fetch('/api/notificacoes', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    })
    setNotificacoes(notificacoes.map(n => ({ ...n, lida: true })))
  }

  async function eliminarNotificacao(id: string) {
    await fetch('/api/notificacoes', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    })
    setNotificacoes(notificacoes.filter(n => n.id !== id))
  }

  async function eliminarTodas() {
    if (!confirm('Eliminar todas as notificações?')) return
    await fetch('/api/notificacoes', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    })
    setNotificacoes([])
  }

  const naoLidas = notificacoes.filter(n => !n.lida).length

  if (loading) return (
    <main className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#1A1A2E' }}>
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-gray-400">A carregar...</p>
      </div>
    </main>
  )

  return (
    <main className="min-h-screen" style={{ backgroundColor: '#1A1A2E' }}>
      <Navbar voltar />
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Notificações</h1>
            <p className="text-gray-500 mt-1">
              {naoLidas > 0 ? `${naoLidas} não lida${naoLidas > 1 ? 's' : ''}` : 'Todas lidas'}
            </p>
          </div>
          {notificacoes.length > 0 && (
            <div className="flex gap-2">
              {naoLidas > 0 && (
                <button
                  onClick={marcarComoLidas}
                  className="px-4 py-2 rounded-xl text-sm text-white bg-blue-600/80 hover:bg-blue-600 transition-colors font-semibold">
                  Marcar todas como lidas
                </button>
              )}
              <button
                onClick={eliminarTodas}
                className="px-4 py-2 rounded-xl text-sm text-white bg-red-600/80 hover:bg-red-600 transition-colors font-semibold">
                Eliminar todas
              </button>
            </div>
          )}
        </div>

        {notificacoes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed border-gray-800 rounded-2xl">
            <div className="text-5xl mb-4">🔔</div>
            <p className="text-gray-400 text-lg font-semibold">Sem notificações</p>
            <p className="text-gray-600 text-sm mt-1">Quando alguém favoritar os teus produtos, receberás uma notificação aqui</p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {notificacoes.map((n: any) => (
              <div
                key={n.id}
                className={`bg-gray-900 rounded-2xl p-5 flex gap-4 items-center border transition-colors ${
                  n.lida ? 'border-gray-800' : 'border-orange-500/50'
                }`}
              >
                <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl flex-shrink-0 ${
                  n.lida ? 'bg-gray-800' : 'bg-orange-500/20'
                }`}>
                  ❤️
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white font-semibold">
                    {n.lida ? 'Alguém favoritou' : 'Novo favorito!'}
                  </p>
                  <p className="text-gray-400 text-sm mt-1">
                    O produto <span className="text-orange-400 font-semibold">{n.product?.title}</span> foi adicionado aos favoritos
                  </p>
                  <p className="text-gray-600 text-xs mt-2">
                    {new Date(n.createdAt).toLocaleDateString('pt-MZ', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                <div className="flex flex-col gap-2 flex-shrink-0">
                  {!n.lida && (
                    <button
                      onClick={() => {
                        setNotificacoes(notificacoes.map(notif =>
                          notif.id === n.id ? { ...notif, lida: true } : notif
                        ))
                        fetch('/api/notificacoes', {
                          method: 'PATCH',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ ids: [n.id] })
                        })
                      }}
                      className="px-4 py-2 rounded-xl text-xs text-white bg-blue-600/80 hover:bg-blue-600 transition-colors font-semibold">
                      Marcar como lida
                    </button>
                  )}
                  <button
                    onClick={() => eliminarNotificacao(n.id)}
                    className="px-4 py-2 rounded-xl text-xs text-white bg-red-600/80 hover:bg-red-600 transition-colors font-semibold">
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <footer className="text-center py-6 text-gray-600 text-xs border-t border-gray-800 mt-10">
        © 2026 AngoMa — Todos os direitos reservados a Lucílio Elias Emiliano
      </footer>
    </main>
  )
}