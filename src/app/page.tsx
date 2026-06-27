'use client'
import { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'

export default function Home() {
  const [produtos, setProdutos] = useState<any[]>([])
  const [categorias, setCategorias] = useState<any[]>([])
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>('')
  const [pesquisa, setPesquisa] = useState('')
  const [erro, setErro] = useState('')
  const [slideAtual, setSlideAtual] = useState(0)
  const [produtoDenuncia, setProdutoDenuncia] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/produtos')
      .then(res => {
        if (!res.ok) throw new Error('Erro ' + res.status)
        return res.json()
      })
      .then(data => { if (Array.isArray(data)) setProdutos(data) })
      .catch(e => setErro(e.message))

    fetch('/api/categorias')
      .then(res => res.ok ? res.json() : [])
      .then(data => setCategorias(Array.isArray(data) ? data : []))
      .catch(() => setCategorias([]))
  }, [])

  useEffect(() => {
    const boosted = produtos.filter(p => p.isBoosted && p.images?.length > 0)
    if (boosted.length === 0) return
    const timer = setInterval(() => {
      setSlideAtual(prev => (prev + 1) % boosted.length)
    }, 4000)
    return () => clearInterval(timer)
  }, [produtos])

  const produtosDestaque = produtos.filter(p => p.isBoosted && p.images?.length > 0)

  const filtrados = produtos.filter((p: any) => {
    const matchPesquisa = p.title.toLowerCase().includes(pesquisa.toLowerCase())
    const matchCategoria = !categoriaAtiva || p.categoryId === categoriaAtiva
    return matchPesquisa && matchCategoria
  })

  return (
    <main className="min-h-screen" style={{ backgroundColor: '#1A1A2E' }}>
      <Navbar />

      {/* Hero */}
      <div className="relative" style={{ background: 'linear-gradient(180deg, #1A1A2E 0%, #16213e 100%)' }}>
        <div className="px-4 pt-12 pb-8 text-center">
          <h1 className="text-3xl md:text-5xl font-black text-white mb-2">
            <span style={{ color: '#FF6B00' }}>AngoMa</span>
          </h1>
          <p className="text-lg md:text-2xl font-semibold text-white mb-1">Vocês pedem e nós entregamos</p>
          <p className="text-gray-400 mb-8">Bem-vindo à era digital de Tete</p>

          <div className="flex w-full max-w-2xl mx-auto gap-2 bg-gray-900 p-2 rounded-2xl shadow-lg">
            <input
              type="text"
              placeholder="O que procuras?"
              value={pesquisa}
              onChange={e => setPesquisa(e.target.value)}
              className="flex-1 px-4 py-3 rounded-xl text-white outline-none bg-gray-800 placeholder-gray-500 text-sm"
            />
            <button className="px-6 py-3 rounded-xl font-semibold text-white text-sm"
              style={{ backgroundColor: '#FF6B00' }}>
              Pesquisar
            </button>
          </div>
        </div>

        {/* Slideshow — apenas anúncios com boost */}
        {produtosDestaque.length > 0 && (
          <div className="max-w-6xl mx-auto px-4 pb-12">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs font-bold px-3 py-1 rounded-full text-white"
                style={{ backgroundColor: '#FF6B00' }}>
                🚀 Em Destaque
              </span>
            </div>
            <div className="relative rounded-2xl overflow-hidden shadow-2xl" style={{ height: '400px' }}>
              {produtosDestaque.map((produto, index) => (
                <div
                  key={produto.id}
                  className={`absolute inset-0 transition-opacity duration-1000 ${index === slideAtual ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
                  <img src={produto.images[0].url} alt={produto.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent"></div>
                  <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                    <span className="inline-block text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full mb-3"
                      style={{ backgroundColor: '#FF6B0020', color: '#FF6B00' }}>
                      {produto.category?.name}
                    </span>
                    <h3 className="text-xl md:text-3xl font-bold text-white mb-2">{produto.title}</h3>
                    <p className="text-2xl md:text-3xl font-bold" style={{ color: '#FF6B00' }}>
                      {produto.price.toLocaleString()} MT
                    </p>
                    <a href={`/produto/${produto.id}`}
                      className="inline-block mt-4 px-6 py-3 rounded-xl font-semibold text-white transition-opacity hover:opacity-90"
                      style={{ backgroundColor: '#FF6B00' }}>
                      Ver detalhes
                    </a>
                  </div>
                </div>
              ))}
              <div className="absolute bottom-4 right-4 flex gap-2">
                {produtosDestaque.map((_, index) => (
                  <button key={index} onClick={() => setSlideAtual(index)}
                    className={`w-2 h-2 rounded-full transition-all ${index === slideAtual ? 'bg-orange-500 w-8' : 'bg-white/50'}`} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Filtros por Categoria */}
      {categorias.length > 0 && (
        <div className="px-4 max-w-6xl mx-auto mb-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            <button onClick={() => setCategoriaAtiva('')}
              className={`px-4 py-2 rounded-xl font-semibold text-sm whitespace-nowrap transition-all ${!categoriaAtiva ? 'text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
              style={!categoriaAtiva ? { backgroundColor: '#FF6B00' } : {}}>
              Todos
            </button>
            {categorias.map((cat: any) => (
              <button key={cat.id} onClick={() => setCategoriaAtiva(cat.id)}
                className={`px-4 py-2 rounded-xl font-semibold text-sm whitespace-nowrap transition-all ${categoriaAtiva === cat.id ? 'text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                style={categoriaAtiva === cat.id ? { backgroundColor: '#FF6B00' } : {}}>
                {cat.icon && <span className="mr-1">{cat.icon}</span>}
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Produtos */}
      <div className="px-4 pb-20 max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white text-lg font-semibold">
            {categoriaAtiva && categorias.find(c => c.id === categoriaAtiva)
              ? categorias.find(c => c.id === categoriaAtiva)?.name
              : pesquisa ? `Resultados para "${pesquisa}"` : 'Todos os anúncios'}
          </h2>
          <span className="text-gray-500 text-sm">{filtrados.length} anúncios</span>
        </div>

        {erro && (
          <div className="bg-red-500/20 border border-red-500 text-red-400 px-4 py-3 rounded-lg mb-4 text-sm">
            Erro: {erro}
          </div>
        )}

        {filtrados.length === 0 && !erro ? (
          <div className="flex flex-col items-center justify-center py-20 border border-dashed border-gray-700 rounded-2xl">
            <p className="text-gray-500">Nenhum anúncio encontrado</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
            {filtrados.map((p: any) => (
              <div key={p.id} className="relative group">
                <a href={`/produto/${p.id}`}
                  className="bg-gray-900 rounded-2xl overflow-hidden hover:scale-105 transition-transform hover:shadow-xl block">
                  {p.isBoosted && (
                    <div className="absolute top-2 left-2 z-10 text-xs font-bold px-2 py-0.5 rounded-full text-white"
                      style={{ backgroundColor: '#FF6B00' }}>
                      🚀 Destaque
                    </div>
                  )}
                  {p.images?.[0] ? (
                    <img src={p.images[0].url} alt={p.title} className="w-full h-36 md:h-44 object-cover" />
                  ) : (
                    <div className="w-full h-36 md:h-44 bg-gray-800 flex items-center justify-center">
                      <span className="text-gray-600 text-sm">Sem imagem</span>
                    </div>
                  )}
                  <div className="p-3">
                    <p className="text-white font-semibold text-sm truncate">{p.title}</p>
                    <p className="text-xs text-gray-500 mt-1">{p.category?.name}</p>
                    <p className="font-bold mt-1 text-base" style={{ color: '#FF6B00' }}>
                      {p.price.toLocaleString()} MT
                    </p>
                    <div className="flex items-center justify-between mt-1">
                      <p className="text-gray-500 text-xs">{p.district}</p>
                      <p className="text-gray-600 text-xs">{p.views} 👁️</p>
                    </div>
                  </div>
                </a>
                <button
                  onClick={(e) => { e.preventDefault(); setProdutoDenuncia(p.id) }}
                  className="absolute top-2 right-2 bg-black/70 hover:bg-red-600 text-white text-xs px-2 py-1 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  title="Denunciar anúncio">
                  ⚠️
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Denúncia */}
      {produtoDenuncia && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl p-6 max-w-md w-full border border-gray-800">
            <h3 className="text-xl font-bold text-white mb-4">Denunciar anúncio</h3>
            <p className="text-gray-400 text-sm mb-4">Esta denúncia será enviada para a administração.</p>
            <textarea placeholder="Descreva o motivo da denúncia..." rows={4}
              className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 resize-none text-sm mb-4"
              id="motivoDenunciaHome" />
            <div className="flex gap-3">
              <button
                onClick={async () => {
                  const motivo = (document.getElementById('motivoDenunciaHome') as HTMLTextAreaElement)?.value || ''
                  if (!motivo.trim()) return
                  const res = await fetch('/api/denuncias', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ productId: produtoDenuncia, motivo })
                  })
                  if (res.status === 401) { window.location.href = '/entrar'; return }
                  const data = await res.json()
                  if (!data.error) {
                    setProdutoDenuncia(null)
                    alert('Denúncia enviada! Obrigado por ajudar a manter a comunidade segura.')
                  } else {
                    alert(data.error || 'Erro ao enviar denúncia')
                  }
                }}
                className="flex-1 py-3 rounded-xl font-bold text-white transition-opacity hover:opacity-80"
                style={{ backgroundColor: '#FF6B00' }}>
                Enviar denúncia
              </button>
              <button onClick={() => setProdutoDenuncia(null)}
                className="px-6 py-3 rounded-xl font-bold text-gray-400 bg-gray-800 hover:bg-gray-700 transition-colors">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="border-t border-gray-800 bg-[#161B29] mt-16">
        <div className="max-w-6xl mx-auto px-4 py-10">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <h3 className="text-2xl font-black mb-2" style={{ color: '#FF6B00' }}>AngoMa</h3>
              <p className="text-gray-400 text-sm leading-6">Marketplace criado para conectar compradores e vendedores da Província de Tete, com foco inicial no distrito de Angónia.</p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Links Úteis</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="/avisos" className="text-gray-400 hover:text-white transition">Avisos e Regras</a></li>
                <li><a href="/" className="text-gray-400 hover:text-white transition">Página Inicial</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-3">Suporte</h4>
              <a href="https://wa.me/258844718388" target="_blank" rel="noopener noreferrer"
                className="inline-block px-5 py-3 rounded-xl font-semibold text-white transition hover:opacity-90"
                style={{ backgroundColor: '#25D366' }}>
                💬 Falar com o Administrador
              </a>
              <p className="text-gray-400 text-sm mt-4">📞 Chamadas:</p>
              <a href="tel:+258878504353" className="text-white font-semibold hover:underline">+258 87 850 4353</a>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-6 text-center">
            <p className="text-gray-500 text-sm">© 2026 <span style={{ color: '#FF6B00' }}>AngoMa</span>. Todos os direitos reservados.</p>
            <p className="text-gray-600 text-xs mt-2">Desenvolvido por <span className="font-semibold">Lucílio Elias Emiliano</span></p>
          </div>
        </div>
      </footer>
    </main>
  )
}