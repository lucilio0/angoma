'use client'
import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Navbar from '@/components/Navbar'

export default function ProdutoPage() {
  const { id } = useParams()
  const [produto, setProduto] = useState<any>(null)
  const [erro, setErro] = useState('')
  const [imgAtiva, setImgAtiva] = useState(0)
  const [favoritado, setFavoritado] = useState(false)
  const [avaliacoes, setAvaliacoes] = useState<any[]>([])
  const [media, setMedia] = useState(0)
  const [novaAvaliacao, setNovaAvaliacao] = useState({ estrelas: 0, comentario: '' })
  const [enviandoAvaliacao, setEnviandoAvaliacao] = useState(false)
  const [produtosRelacionados, setProdutosRelacionados] = useState<any[]>([])
  const [produtosVendedor, setProdutosVendedor] = useState<any[]>([])
  const [mostrarModalDenuncia, setMostrarModalDenuncia] = useState(false)
  const [motivoDenuncia, setMotivoDenuncia] = useState('')
  const [enviandoDenuncia, setEnviandoDenuncia] = useState(false)
  const [mostrarFullscreen, setMostrarFullscreen] = useState(false)
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    fetch(`/api/produtos/${id}`)
      .then(res => res.json())
      .then(data => {
        if (data.error) setErro(data.error)
        else {
          setProduto(data)
          fetch(`/api/avaliacoes?vendedorId=${data.userId}`)
            .then(r => r.json())
            .then(av => {
              setAvaliacoes(av.avaliacoes || [])
              setMedia(av.media || 0)
            })
          fetch(`/api/produtos/${id}?tipo=relacionados`)
            .then(r => r.json())
            .then(data => setProdutosRelacionados(Array.isArray(data) ? data : []))
            .catch(() => setProdutosRelacionados([]))
          fetch(`/api/produtos/${id}?tipo=vendedor`)
            .then(r => r.json())
            .then(data => setProdutosVendedor(Array.isArray(data) ? data : []))
            .catch(() => setProdutosVendedor([]))
        }
      })
      .catch(() => setErro('Erro ao carregar produto'))
  }, [id])

  async function toggleFavorito() {
    const res = await fetch('/api/favoritos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: id })
    })
    if (res.status === 401) { window.location.href = '/entrar'; return }
    const data = await res.json()
    setFavoritado(data.favoritado)
  }

  async function enviarAvaliacao() {
    if (novaAvaliacao.estrelas === 0) return
    setEnviandoAvaliacao(true)
    const res = await fetch('/api/avaliacoes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ vendedorId: produto.userId, ...novaAvaliacao })
    })
    if (res.status === 401) { window.location.href = '/entrar'; return }
    const data = await res.json()
    setEnviandoAvaliacao(false)
    if (!data.error) {
      fetch(`/api/avaliacoes?vendedorId=${produto.userId}`)
        .then(r => r.json())
        .then(av => {
          setAvaliacoes(av.avaliacoes || [])
          setMedia(av.media || 0)
        })
      setNovaAvaliacao({ estrelas: 0, comentario: '' })
    }
  }

  async function enviarDenuncia() {
    if (!motivoDenuncia.trim()) return
    setEnviandoDenuncia(true)
    const res = await fetch('/api/denuncias', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId: id, motivo: motivoDenuncia })
    })
    if (res.status === 401) { window.location.href = '/entrar'; return }
    const data = await res.json()
    setEnviandoDenuncia(false)
    if (!data.error) {
      setMostrarModalDenuncia(false)
      setMotivoDenuncia('')
      if (data.whatsappUrl) {
        window.open(data.whatsappUrl, '_blank', 'noopener,noreferrer')
      }
      alert('Denúncia enviada com sucesso. Obrigado por ajudar a manter a comunidade segura.')
    } else {
      alert(data.error || 'Erro ao enviar denúncia')
    }
  }

  function copiarLink() {
    navigator.clipboard.writeText(window.location.href)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  function partilharWhatsApp() {
    const msg = encodeURIComponent(`Olá, veja este produto no AngoMa: ${produto.title} - ${window.location.href}`)
    window.open(`https://wa.me/?text=${msg}`, '_blank', 'noopener,noreferrer')
  }

  if (erro) return (
    <main className="min-h-screen" style={{ backgroundColor: '#1A1A2E' }}>
      <Navbar voltar />
      <div className="flex items-center justify-center py-20">
        <p className="text-red-400">{erro}</p>
      </div>
    </main>
  )

  if (!produto) return (
    <main className="min-h-screen" style={{ backgroundColor: '#1A1A2E' }}>
      <Navbar voltar />
      <div className="max-w-5xl mx-auto px-4 py-8">
        {/* Breadcrumb Skeleton */}
        <div className="flex items-center gap-2 text-sm mb-6">
          <div className="h-4 w-16 bg-gray-800 rounded animate-pulse"></div>
          <div className="h-4 w-4 bg-gray-800 rounded animate-pulse"></div>
          <div className="h-4 w-24 bg-gray-800 rounded animate-pulse"></div>
          <div className="h-4 w-4 bg-gray-800 rounded animate-pulse"></div>
          <div className="h-4 w-32 bg-gray-800 rounded animate-pulse"></div>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Image Skeleton */}
          <div>
            <div className="relative rounded-2xl overflow-hidden bg-gray-900" style={{ height: '500px' }}>
              <div className="w-full h-full bg-gray-800 animate-pulse"></div>
            </div>
            <div className="flex gap-3 mt-4">
              {[1,2,3,4].map(i => (
                <div key={i} className="w-20 h-20 rounded-xl bg-gray-800 animate-pulse"></div>
              ))}
            </div>
          </div>

          {/* Details Skeleton */}
          <div className="flex flex-col gap-4">
            <div>
              <div className="h-6 w-24 bg-gray-800 rounded-full animate-pulse mb-3"></div>
              <div className="h-8 w-3/4 bg-gray-800 rounded animate-pulse mb-3"></div>
              <div className="h-10 w-1/3 bg-gray-800 rounded animate-pulse"></div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-900 rounded-xl p-3">
                <div className="h-3 w-16 bg-gray-800 rounded animate-pulse mb-2"></div>
                <div className="h-5 w-24 bg-gray-800 rounded animate-pulse"></div>
              </div>
              <div className="bg-gray-900 rounded-xl p-3">
                <div className="h-3 w-16 bg-gray-800 rounded animate-pulse mb-2"></div>
                <div className="h-5 w-24 bg-gray-800 rounded animate-pulse"></div>
              </div>
            </div>

            <div className="bg-gray-900 rounded-xl p-4">
              <div className="h-3 w-20 bg-gray-800 rounded animate-pulse mb-3"></div>
              <div className="space-y-2">
                <div className="h-4 w-full bg-gray-800 rounded animate-pulse"></div>
                <div className="h-4 w-full bg-gray-800 rounded animate-pulse"></div>
                <div className="h-4 w-2/3 bg-gray-800 rounded animate-pulse"></div>
              </div>
            </div>

            <div className="bg-gray-900 rounded-xl p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gray-800 animate-pulse"></div>
                <div className="flex-1">
                  <div className="h-5 w-32 bg-gray-800 rounded animate-pulse mb-2"></div>
                  <div className="h-3 w-24 bg-gray-800 rounded animate-pulse"></div>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="flex-1 h-14 bg-gray-800 rounded-2xl animate-pulse"></div>
              <div className="w-14 h-14 bg-gray-800 rounded-2xl animate-pulse"></div>
              <div className="w-20 h-14 bg-gray-800 rounded-2xl animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )

  const whatsappMsg = encodeURIComponent(
    `Olá! Vi o seu anúncio no AngoMa e estou interessado:\n\n` +
    `📦 Produto: ${produto.title}\n` +
    `💰 Preço: ${produto.price.toLocaleString()} MT\n\n` +
    `Poderia dar mais informações?`
  )
  const whatsappUrl = `https://wa.me/${produto.whatsapp}?text=${whatsappMsg}`

  return (
    <main className="min-h-screen" style={{ backgroundColor: '#1A1A2E' }}>
      <Navbar voltar />

      <div className="max-w-5xl mx-auto px-4 py-8">

        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <a href="/" className="hover:text-orange-400">Início</a>
          <span>/</span>
          <span className="text-gray-400">{produto.category?.name}</span>
          <span>/</span>
          <span className="text-white truncate max-w-xs">{produto.title}</span>
        </div>

        <div className="grid md:grid-cols-2 gap-8">

          {/* Imagens */}
          <div>
            {produto.images?.length > 0 ? (
              <div>
                <div 
                  className="relative rounded-2xl overflow-hidden bg-gray-900 cursor-pointer" 
                  style={{ height: '500px' }}
                  onClick={() => setMostrarFullscreen(true)}
                >
                  <img
                    src={produto.images[imgAtiva].url}
                    alt={produto.title}
                    className="w-full h-full object-contain"
                    loading="eager"
                  />
                  <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-lg font-semibold">
                    {imgAtiva + 1}/{produto.images.length}
                  </div>
                  <div className="absolute bottom-3 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-sm text-white text-xs px-3 py-1.5 rounded-lg">
                    🔍 Clique para ampliar
                  </div>
                </div>
                {produto.images.length > 1 && (
                  <div className="flex gap-3 mt-4 overflow-x-auto pb-2">
                    {produto.images.map((img: any, i: number) => (
                      <button
                        key={i}
                        onClick={() => setImgAtiva(i)}
                        className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                          imgAtiva === i
                            ? 'border-orange-500 scale-105 shadow-lg'
                            : 'border-transparent opacity-60 hover:opacity-100'
                        }`}
                      >
                        <img src={img.url} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="w-full bg-gray-900 rounded-2xl flex items-center justify-center" style={{ height: '500px' }}>
                <div className="text-center">
                  <svg className="w-16 h-16 mx-auto text-gray-600 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span className="text-gray-500 text-sm">Sem imagem disponível</span>
                </div>
              </div>
            )}
          </div>

          {/* Detalhes */}
          <div className="flex flex-col gap-4">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full"
                style={{ backgroundColor: '#FF6B0020', color: '#FF6B00' }}>
                {produto.category?.name}
              </span>
              <h1 className="text-2xl md:text-3xl font-bold text-white mt-3">{produto.title}</h1>
              <p className="text-3xl md:text-4xl font-bold mt-2" style={{ color: '#FF6B00' }}>
                {produto.price.toLocaleString()} <span className="text-xl">MT</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-900 rounded-xl p-3">
                <p className="text-gray-500 text-xs mb-1">Distrito</p>
                <p className="text-white font-semibold text-sm">{produto.district}</p>
              </div>
              <div className="bg-gray-900 rounded-xl p-3">
                <p className="text-gray-500 text-xs mb-1">Bairro</p>
                <p className="text-white font-semibold text-sm">{produto.neighborhood}</p>
              </div>
            </div>

            <div className="bg-gray-900 rounded-xl p-4">
              <p className="text-gray-500 text-xs mb-2">Descrição</p>
              <p className="text-gray-300 text-sm leading-relaxed whitespace-pre-wrap">{produto.description}</p>
            </div>

            {/* Vendedor */}
            <div className="bg-gray-900 rounded-xl p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-lg flex-shrink-0"
                style={{ backgroundColor: '#FF6B00' }}>
                {produto.user?.fullName?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1">
                <p className="text-white font-semibold">{produto.user?.fullName}</p>
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-gray-500 text-xs">@{produto.user?.username}</p>
                  {produto.user?.isVerified && (
                    <span className="text-xs text-green-400 font-semibold">✓ Verificado</span>
                  )}
                </div>
                {media > 0 && (
                  <div className="flex items-center gap-1 mt-1">
                    {[1,2,3,4,5].map(s => (
                      <span key={s} className={s <= Math.round(media) ? 'text-yellow-400 text-sm' : 'text-gray-600 text-sm'}>★</span>
                    ))}
                    <span className="text-gray-400 text-xs ml-1">{media} ({avaliacoes.length})</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer"
                className="w-full py-4 rounded-2xl font-bold text-white text-center transition-opacity hover:opacity-90 text-lg"
                style={{ backgroundColor: '#25D366' }}>
                💬 Contactar via WhatsApp
              </a>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <button onClick={copiarLink}
                  className="py-3 rounded-xl font-semibold text-sm transition-all bg-gray-800 text-gray-300 hover:text-white hover:bg-gray-700"
                  title="Copiar link">
                  {copiado ? '✓ Copiado!' : '🔗 Copiar link'}
                </button>
                <button onClick={partilharWhatsApp}
                  className="py-3 rounded-xl font-semibold text-sm transition-all bg-gray-800 text-gray-300 hover:text-white hover:bg-gray-700"
                  title="Partilhar no WhatsApp">
                  📤 Partilhar
                </button>
                <button onClick={toggleFavorito}
                  className={`py-3 rounded-xl font-semibold text-sm transition-all ${favoritado ? 'bg-red-500 text-white' : 'bg-gray-800 text-gray-300 hover:text-red-400 hover:bg-gray-700'}`}
                  title={favoritado ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}>
                  {favoritado ? '❤️ Favorito' : '🤍 Favoritar'}
                </button>
                <button onClick={() => setMostrarModalDenuncia(true)}
                  className="py-3 rounded-xl font-semibold text-sm transition-all bg-gray-800 text-gray-300 hover:text-red-400 hover:bg-gray-700"
                  title="Denunciar anúncio">
                  ⚠️ Denunciar
                </button>
              </div>
            </div>
            <p className="text-gray-600 text-xs text-center">
              {favoritado ? 'Adicionado aos favoritos' : 'Clica no coração para guardar nos favoritos'}
            </p>
          </div>
        </div>

        {/* Produtos Relacionados */}
        {produtosRelacionados.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-bold text-white mb-4">Produtos relacionados</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {produtosRelacionados.map((p: any) => (
                <a key={p.id} href={`/produto/${p.id}`}
                  className="bg-gray-900 rounded-2xl overflow-hidden hover:scale-105 transition-transform hover:shadow-xl">
                  {p.images?.[0] ? (
                    <img src={p.images[0].url} alt={p.title} className="w-full h-36 object-cover" />
                  ) : (
                    <div className="w-full h-36 bg-gray-800 flex items-center justify-center">
                      <span className="text-gray-600 text-sm">Sem imagem</span>
                    </div>
                  )}
                  <div className="p-3">
                    <p className="text-white font-semibold text-sm truncate">{p.title}</p>
                    <p className="font-bold mt-1 text-sm" style={{ color: '#FF6B00' }}>
                      {p.price.toLocaleString()} MT
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Avaliar vendedor */}
      <div className="max-w-5xl mx-auto px-4 mt-12">
        <h2 className="text-xl font-bold text-white mb-4">Avaliar vendedor</h2>

        <div className="bg-gray-900 rounded-2xl p-6 mb-4">
          <p className="text-gray-400 text-sm mb-3">A tua avaliação</p>
          <div className="flex gap-2 mb-4">
            {[1,2,3,4,5].map(s => (
              <button key={s} onClick={() => setNovaAvaliacao({ ...novaAvaliacao, estrelas: s })}
                className={`text-3xl transition-transform hover:scale-110 ${s <= novaAvaliacao.estrelas ? 'text-yellow-400' : 'text-gray-600'}`}>
                ★
              </button>
            ))}
          </div>
          <textarea
            placeholder="Comentário opcional..."
            value={novaAvaliacao.comentario}
            onChange={e => setNovaAvaliacao({ ...novaAvaliacao, comentario: e.target.value })}
            rows={3}
            className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 resize-none text-sm"
          />
          <button onClick={enviarAvaliacao} disabled={novaAvaliacao.estrelas === 0 || enviandoAvaliacao}
            className="mt-3 px-6 py-3 rounded-xl font-bold text-white disabled:opacity-50 transition-opacity hover:opacity-80"
            style={{ backgroundColor: '#FF6B00' }}>
            {enviandoAvaliacao ? 'A enviar...' : 'Enviar avaliação'}
          </button>
        </div>

        {avaliacoes.length > 0 && (
          <div className="flex flex-col gap-3">
            {avaliacoes.map((av: any) => (
              <div key={av.id} className="bg-gray-900 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                    style={{ backgroundColor: '#FF6B00' }}>
                    {av.user?.fullName?.[0]?.toUpperCase()}
                  </div>
                  <p className="text-white text-sm font-semibold">{av.user?.fullName}</p>
                  <div className="flex ml-auto">
                    {[1,2,3,4,5].map(s => (
                      <span key={s} className={s <= av.estrelas ? 'text-yellow-400 text-sm' : 'text-gray-600 text-sm'}>★</span>
                    ))}
                  </div>
                </div>
                {av.comentario && <p className="text-gray-400 text-sm">{av.comentario}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Outros produtos do vendedor */}
      {produtosVendedor.length > 0 && (
        <div className="max-w-5xl mx-auto px-4 mt-12">
          <h2 className="text-xl font-bold text-white mb-4">Outros produtos de {produto.user?.fullName}</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {produtosVendedor.map((p: any) => (
              <a key={p.id} href={`/produto/${p.id}`}
                className="bg-gray-900 rounded-2xl overflow-hidden hover:scale-105 transition-transform hover:shadow-xl">
                {p.images?.[0] ? (
                  <img src={p.images[0].url} alt={p.title} className="w-full h-36 object-cover" />
                ) : (
                  <div className="w-full h-36 bg-gray-800 flex items-center justify-center">
                    <span className="text-gray-600 text-sm">Sem imagem</span>
                  </div>
                )}
                <div className="p-3">
                  <p className="text-white font-semibold text-sm truncate">{p.title}</p>
                  <p className="font-bold mt-1 text-sm" style={{ color: '#FF6B00' }}>
                    {p.price.toLocaleString()} MT
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Modal Fullscreen */}
      {mostrarFullscreen && produto.images?.length > 0 && (
        <div 
          className="fixed inset-0 bg-black/95 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setMostrarFullscreen(false)}
        >
          <button
            onClick={() => setMostrarFullscreen(false)}
            className="absolute top-4 right-4 text-white text-4xl hover:text-orange-500 transition-colors z-10"
          >
            ×
          </button>
          
          {produto.images.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setImgAtiva(imgAtiva === 0 ? produto.images.length - 1 : imgAtiva - 1)
                }}
                className="absolute left-4 text-white text-5xl hover:text-orange-500 transition-colors"
              >
                ‹
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  setImgAtiva(imgAtiva === produto.images.length - 1 ? 0 : imgAtiva + 1)
                }}
                className="absolute right-4 text-white text-5xl hover:text-orange-500 transition-colors"
              >
                ›
              </button>
            </>
          )}

          <div 
            className="max-w-6xl max-h-[90vh] w-full h-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={produto.images[imgAtiva].url}
              alt={produto.title}
              className="max-w-full max-h-full object-contain"
            />
          </div>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/70 backdrop-blur-sm text-white text-sm px-4 py-2 rounded-lg">
            {imgAtiva + 1}/{produto.images.length}
          </div>
        </div>
      )}

      {/* Modal de Denúncia */}
      {mostrarModalDenuncia && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl p-6 max-w-md w-full border border-gray-800">
            <h3 className="text-xl font-bold text-white mb-4">Denunciar anúncio</h3>
            <p className="text-gray-400 text-sm mb-4">
              Esta denúncia será enviada para a administração. Por favor, indique o motivo da denúncia.
            </p>
            <textarea
              placeholder="Descreva o motivo da denúncia..."
              value={motivoDenuncia}
              onChange={e => setMotivoDenuncia(e.target.value)}
              rows={4}
              className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 resize-none text-sm mb-4"
            />
            <div className="flex gap-3">
              <button onClick={enviarDenuncia} disabled={!motivoDenuncia.trim() || enviandoDenuncia}
                className="flex-1 py-3 rounded-xl font-bold text-white disabled:opacity-50 transition-opacity hover:opacity-80"
                style={{ backgroundColor: '#FF6B00' }}>
                {enviandoDenuncia ? 'A enviar...' : 'Enviar denúncia'}
              </button>
              <button onClick={() => setMostrarModalDenuncia(false)}
                className="px-6 py-3 rounded-xl font-bold text-gray-400 bg-gray-800 hover:bg-gray-700 transition-colors">
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="text-center py-6 text-gray-600 text-xs border-t border-gray-800 mt-10">
        © 2026 AngoMa — Todos os direitos reservados a Lucílio Elias Emiliano
      </footer>
    </main>
  )
}
