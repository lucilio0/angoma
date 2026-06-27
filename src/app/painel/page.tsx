'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'

export default function PainelPage() {
  const router = useRouter()
  const [produtos, setProdutos] = useState<any[]>([])
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('recent')

  useEffect(() => {
    fetch(`/api/meus-produtos?sort=${sortBy}`)
      .then(res => {
        if (res.status === 401) {
          window.location.href = '/entrar'
          return null
        }
        return res.json()
      })
      .then(data => {
        if (data) {
          if (data.error) setErro(data.error)
          else setProdutos(data)
        }
        setLoading(false)
      })
      .catch(() => {
        setErro('Erro ao carregar produtos')
        setLoading(false)
      })
  }, [sortBy])

  async function eliminar(id: string) {
    if (!confirm('Tens a certeza que queres eliminar este anuncio?')) return
    const res = await fetch('/api/meus-produtos', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id })
    })
    if (res.ok) setProdutos(produtos.filter(p => p.id !== id))
    else alert('Erro ao eliminar')
  }

  async function toggleStatus(id: string, currentStatus: string) {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    const action = newStatus === 'ACTIVE' ? 'ativar' : 'desativar'
    if (!confirm(`Tens a certeza que queres ${action} este anuncio?`)) return

    const res = await fetch('/api/meus-produtos', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status: newStatus })
    })
    if (res.ok) {
      setProdutos(produtos.map(p => p.id === id ? { ...p, status: newStatus } : p))
    } else {
      alert('Erro ao atualizar status')
    }
  }

  async function darBoost(id: string) {
    if (!confirm('Queres dar boost a este anúncio? Ele aparecerá em primeiro lugar nos resultados por 24 horas.\\n\\nSerás redirecionado para o WhatsApp para confirmar.')) return

    const produto = produtos.find(p => p.id === id)
    if (!produto) return

    const mensagem = encodeURIComponent(
      `Olá! Quero dar BOOST ao meu anúncio:\\n\\n` +
      `📦 Produto: ${produto.title}\\n` +
      `💰 Preço: ${produto.price.toLocaleString()} MT\\n` +
      `🆔 ID: ${id}\\n\\n` +
      `Por favor, confirme o boost para que apareça em primeiro lugar.`
    )

    window.open(`https://wa.me/?text=${mensagem}`, '_blank', 'noopener,noreferrer')
  }

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState({
    title: '', description: '', price: '', district: '', neighborhood: '', whatsapp: '', categoryId: ''
  })

  function startEdit(produto: any) {
    setEditingId(produto.id)
    setEditForm({
      title: produto.title,
      description: produto.description,
      price: produto.price.toString(),
      district: produto.district,
      neighborhood: produto.neighborhood,
      whatsapp: produto.whatsapp,
      categoryId: produto.categoryId
    })
  }

  function cancelEdit() {
    setEditingId(null)
    setEditForm({
      title: '', description: '', price: '', district: '', neighborhood: '', whatsapp: '', categoryId: ''
    })
  }

  async function saveEdit(id: string) {
    const res = await fetch('/api/meus-produtos', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, ...editForm })
    })
    if (res.ok) {
      const data = await res.json()
      setProdutos(produtos.map(p => p.id === id ? data : p))
      cancelEdit()
    } else {
      alert('Erro ao atualizar produto')
    }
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
      <Navbar voltar />
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Os meus anuncios</h1>
            <p className="text-gray-500 mt-1">{produtos.length} anuncios publicados</p>
          </div>
          <a href="/publicar"
            className="px-6 py-3 rounded-xl font-bold text-white transition-opacity hover:opacity-80"
            style={{ backgroundColor: '#FF6B00' }}>
            + Novo anuncio
          </a>
        </div>

        <div className="flex gap-3 mb-6">
          <button
            onClick={() => setSortBy('recent')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              sortBy === 'recent'
                ? 'text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
            style={sortBy === 'recent' ? { backgroundColor: '#FF6B00' } : {}}>
            Mais recente
          </button>
          <button
            onClick={() => setSortBy('views')}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              sortBy === 'views'
                ? 'text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}
            style={sortBy === 'views' ? { backgroundColor: '#FF6B00' } : {}}>
            Mais visto
          </button>
        </div>

        {erro && (
          <div className="bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl mb-6">
            {erro}
          </div>
        )}

        {produtos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed border-gray-800 rounded-2xl">
            <div className="text-5xl mb-4">📦</div>
            <p className="text-gray-400 text-lg font-semibold">Ainda nao tens anuncios</p>
            <p className="text-gray-600 text-sm mt-1 mb-6">Publica o teu primeiro produto agora</p>
            <a href="/publicar"
              className="px-6 py-3 rounded-xl font-bold text-white"
              style={{ backgroundColor: '#FF6B00' }}>
              Publicar agora
            </a>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {produtos.map((p: any) => (
              <div key={p.id} className="bg-gray-900 rounded-2xl p-5 flex gap-5 items-center hover:bg-gray-800 transition-colors">
                {p.images?.[0] ? (
                  <img src={p.images[0].url} alt={p.title} className="w-24 h-24 object-cover rounded-xl flex-shrink-0" />
                ) : (
                  <div className="w-24 h-24 bg-gray-800 rounded-xl flex-shrink-0 flex items-center justify-center">
                    <span className="text-gray-600 text-xs">Sem foto</span>
                  </div>
                )}

                {editingId === p.id ? (
                  <div className="flex-1 min-w-0 flex flex-col gap-3">
                    <input
                      type="text"
                      value={editForm.title}
                      onChange={e => setEditForm({ ...editForm, title: e.target.value })}
                      className="px-3 py-2 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 focus:border-orange-500 text-sm"
                    />
                    <textarea
                      value={editForm.description}
                      onChange={e => setEditForm({ ...editForm, description: e.target.value })}
                      rows={3}
                      className="px-3 py-2 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 focus:border-orange-500 resize-none text-sm"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        value={editForm.price}
                        onChange={e => setEditForm({ ...editForm, price: e.target.value })}
                        placeholder="Preço"
                        className="px-3 py-2 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 focus:border-orange-500 text-sm"
                      />
                      <input
                        type="text"
                        value={editForm.whatsapp}
                        onChange={e => setEditForm({ ...editForm, whatsapp: e.target.value })}
                        placeholder="WhatsApp"
                        className="px-3 py-2 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 focus:border-orange-500 text-sm"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={editForm.district}
                        onChange={e => setEditForm({ ...editForm, district: e.target.value })}
                        placeholder="Distrito"
                        className="px-3 py-2 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 focus:border-orange-500 text-sm"
                      />
                      <input
                        type="text"
                        value={editForm.neighborhood}
                        onChange={e => setEditForm({ ...editForm, neighborhood: e.target.value })}
                        placeholder="Bairro"
                        className="px-3 py-2 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 focus:border-orange-500 text-sm"
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => saveEdit(p.id)}
                        className="px-4 py-2 rounded-xl text-sm text-white font-semibold transition-opacity hover:opacity-80"
                        style={{ backgroundColor: '#FF6B00' }}>
                        Guardar
                      </button>
                      <button
                        onClick={cancelEdit}
                        className="px-4 py-2 rounded-xl text-sm text-white bg-gray-700 hover:bg-gray-600 transition-colors font-semibold">
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-bold text-lg truncate">{p.title}</p>
                      <p className="font-bold text-xl mt-1" style={{ color: '#FF6B00' }}>
                        {p.price.toLocaleString()} MT
                      </p>
                      <div className="flex items-center gap-3 mt-2">
                        <span className="text-gray-500 text-xs">{p.district}</span>
                        <span className="text-gray-700">•</span>
                        <span className="text-gray-500 text-xs">{p.category?.name}</span>
                        <span className="text-gray-700">•</span>
                        <span className="text-gray-500 text-xs">{p.views} visualizacoes</span>
                      </div>
                      <span className={`inline-block mt-2 text-xs px-3 py-1 rounded-full font-semibold ${p.status === 'ACTIVE' ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'}`}>
                        {p.status === 'ACTIVE' ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <a href={`/produto/${p.id}`}
                        className="px-5 py-2 rounded-xl text-sm text-white bg-gray-700 hover:bg-gray-600 transition-colors text-center font-semibold">
                        Ver
                      </a>
                      <button onClick={() => startEdit(p)}
                        className="px-5 py-2 rounded-xl text-sm text-white bg-blue-600/80 hover:bg-blue-600 transition-colors font-semibold">
                        Editar
                      </button>
                      <button onClick={() => toggleStatus(p.id, p.status)}
                        className={`px-5 py-2 rounded-xl text-sm text-white transition-colors font-semibold ${
                          p.status === 'ACTIVE'
                            ? 'bg-yellow-600/80 hover:bg-yellow-600'
                            : 'bg-green-600/80 hover:bg-green-600'
                        }`}>
                        {p.status === 'ACTIVE' ? 'Desativar' : 'Ativar'}
                      </button>
                      <button onClick={() => darBoost(p.id)}
                        className="px-5 py-2 rounded-xl text-sm text-white font-semibold transition-opacity hover:opacity-80"
                        style={{ backgroundColor: '#FF6B00' }}>
                        🚀 Dar Boost
                      </button>
                      <button onClick={() => eliminar(p.id)}
                        className="px-5 py-2 rounded-xl text-sm text-white bg-red-600/80 hover:bg-red-600 transition-colors font-semibold">
                        Eliminar
                      </button>
                    </div>
                  </>
                )}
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