'use client'
import { useState, useEffect } from 'react'

export default function AdminPage() {
  const [dados, setDados] = useState<any>(null)
  const [aba, setAba] = useState<'utilizadores' | 'produtos'>('utilizadores')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/admin')
      .then(res => {
        if (res.status === 403) { window.location.href = '/'; return null }
        return res.json()
      })
      .then(data => {
        if (data) setDados(data)
        setLoading(false)
      })
  }, [])

  async function recarregar() {
    const res = await fetch('/api/admin')
    const data = await res.json()
    setDados(data)
  }

  async function acaoUtilizador(id: string, tipo: string, valor: boolean) {
    await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tipo, id, valor })
    })
    await recarregar()
  }

  async function eliminarProduto(id: string) {
    if (!confirm('Eliminar este produto?')) return
    await fetch('/api/admin', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tipo: 'produto', id })
    })
    await recarregar()
  }

  async function alterarStatusProduto(id: string, status: string) {
    await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tipo: 'status-produto', id, valor: status })
    })
    await recarregar()
  }

  async function darBoostProduto(id: string, jaTemBoost: boolean) {
    const mensagem = jaTemBoost
      ? 'Remover boost deste anúncio? Vai sair do slideshow da página inicial.'
      : 'Dar boost a este anúncio? Vai aparecer no slideshow da página inicial.'

    if (!confirm(mensagem)) return

    await fetch('/api/admin', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tipo: 'boost-produto', id })
    })
    await recarregar()
  }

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
      <div className="max-w-6xl mx-auto px-4 py-10">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">Painel de Administracao</h1>
          <p className="text-gray-500 mt-1">Gere todos os utilizadores e anuncios</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-gray-900 rounded-2xl p-6 text-center border border-gray-800">
            <p className="text-4xl font-bold text-white">{dados?.utilizadores?.length || 0}</p>
            <p className="text-gray-500 text-sm mt-1">Utilizadores</p>
          </div>
          <div className="bg-gray-900 rounded-2xl p-6 text-center border border-gray-800">
            <p className="text-4xl font-bold text-white">{dados?.produtos?.length || 0}</p>
            <p className="text-gray-500 text-sm mt-1">Produtos</p>
          </div>
          <div className="bg-gray-900 rounded-2xl p-6 text-center border border-gray-800">
            <p className="text-4xl font-bold" style={{ color: '#FF6B00' }}>
              {dados?.produtos?.filter((p: any) => p.isBoosted).length || 0}
            </p>
            <p className="text-gray-500 text-sm mt-1">Em Destaque</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 bg-gray-900 p-1 rounded-xl w-fit">
          <button
            onClick={() => setAba('utilizadores')}
            className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${aba === 'utilizadores' ? 'text-white' : 'text-gray-400 hover:text-white'}`}
            style={aba === 'utilizadores' ? { backgroundColor: '#FF6B00' } : {}}>
            Utilizadores ({dados?.utilizadores?.length || 0})
          </button>
          <button
            onClick={() => setAba('produtos')}
            className={`px-6 py-2 rounded-lg text-sm font-semibold transition-all ${aba === 'produtos' ? 'text-white' : 'text-gray-400 hover:text-white'}`}
            style={aba === 'produtos' ? { backgroundColor: '#FF6B00' } : {}}>
            Produtos ({dados?.produtos?.length || 0})
          </button>
        </div>

        {/* Utilizadores */}
        {aba === 'utilizadores' && (
          <div className="flex flex-col gap-3">
            {dados?.utilizadores?.map((u: any) => (
              <div key={u.id} className="bg-gray-900 rounded-2xl p-5 flex items-center gap-4 border border-gray-800 hover:border-gray-700 transition-colors">
                <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-white text-xl flex-shrink-0"
                  style={{ backgroundColor: '#FF6B00' }}>
                  {u.fullName?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-white font-bold">{u.fullName}</p>
                    {u.isVerified && (
                      <span className="text-xs bg-green-900/50 text-green-400 px-2 py-0.5 rounded-full font-semibold">Verificado</span>
                    )}
                    {u.isBlocked && (
                      <span className="text-xs bg-red-900/50 text-red-400 px-2 py-0.5 rounded-full font-semibold">Bloqueado</span>
                    )}
                  </div>
                  <p className="text-gray-500 text-xs mt-1">@{u.username} • {u.role} • {u._count.products} anuncios</p>
                  <p className="text-gray-600 text-xs">{u.whatsapp}</p>
                </div>
                <div className="flex gap-2 flex-wrap justify-end">
                  <button
                    onClick={() => acaoUtilizador(u.id, 'verificar', !u.isVerified)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold text-white transition-colors ${u.isVerified ? 'bg-gray-700 hover:bg-gray-600' : 'bg-green-600 hover:bg-green-500'}`}>
                    {u.isVerified ? 'Remover verificacao' : 'Verificar'}
                  </button>
                  <button
                    onClick={() => acaoUtilizador(u.id, 'bloquear', !u.isBlocked)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold text-white transition-colors ${u.isBlocked ? 'bg-gray-700 hover:bg-gray-600' : 'bg-red-600 hover:bg-red-500'}`}>
                    {u.isBlocked ? 'Desbloquear' : 'Bloquear'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Produtos */}
        {aba === 'produtos' && (
          <div className="flex flex-col gap-3">
            {dados?.produtos?.map((p: any) => (
              <div key={p.id}
                className="bg-gray-900 rounded-2xl p-5 flex gap-4 items-center border transition-colors"
                style={{ borderColor: p.isBoosted ? '#FF6B00' : '#1f2937' }}>
                {p.images?.[0] ? (
                  <img src={p.images[0].url} alt={p.title} className="w-20 h-20 object-cover rounded-xl flex-shrink-0" />
                ) : (
                  <div className="w-20 h-20 bg-gray-800 rounded-xl flex-shrink-0 flex items-center justify-center">
                    <span className="text-gray-600 text-xs">Sem foto</span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-white font-bold truncate">{p.title}</p>
                    {p.isBoosted && (
                      <span className="text-xs font-bold px-2 py-0.5 rounded-full text-white flex-shrink-0"
                        style={{ backgroundColor: '#FF6B00' }}>
                        🚀 Destaque
                      </span>
                    )}
                  </div>
                  <p className="text-gray-500 text-xs mt-1">por {p.user?.fullName} • {p.category?.name}</p>
                  <p className="font-bold mt-1" style={{ color: '#FF6B00' }}>{p.price.toLocaleString()} MT</p>
                  <span className={`inline-block mt-1 text-xs px-3 py-0.5 rounded-full font-semibold ${p.status === 'ACTIVE' ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>
                    {p.status === 'ACTIVE' ? 'Activo' : 'Inactivo'}
                  </span>
                </div>
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <button
                    onClick={() => darBoostProduto(p.id, p.isBoosted)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white transition-opacity hover:opacity-80"
                    style={{ backgroundColor: p.isBoosted ? '#16a34a' : '#FF6B00' }}>
                    {p.isBoosted ? '✅ Remover Boost' : '🚀 Dar Boost'}
                  </button>
                  <button
                    onClick={() => alterarStatusProduto(p.id, p.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE')}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold text-white transition-colors ${p.status === 'ACTIVE' ? 'bg-yellow-600 hover:bg-yellow-500' : 'bg-green-600 hover:bg-green-500'}`}>
                    {p.status === 'ACTIVE' ? 'Desactivar' : 'Activar'}
                  </button>
                  <button
                    onClick={() => eliminarProduto(p.id)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-red-600 hover:bg-red-500 transition-colors">
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <footer className="text-center py-6 text-gray-600 text-sm border-t border-gray-800 mt-10">
        © 2026 AngoMa — Todos os direitos reservados a Lucílio Elias Emiliano
      </footer>
    </main>
  )
}