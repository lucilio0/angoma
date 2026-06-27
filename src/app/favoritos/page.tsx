'use client'
import { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'

export default function FavoritosPage() {
  const [favoritos, setFavoritos] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/favoritos')
      .then(res => {
        if (res.status === 401) { window.location.href = '/entrar'; return null }
        return res.json()
      })
      .then(data => {
        if (data) setFavoritos(data)
        setLoading(false)
      })
  }, [])

  async function remover(productId: string) {
    await fetch('/api/favoritos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId })
    })
    setFavoritos(favoritos.filter(f => f.productId !== productId))
  }

  if (loading) return (
    <main className="min-h-screen" style={{ backgroundColor: '#1A1A2E' }}>
      <Navbar voltar />
      <div className="flex items-center justify-center py-20">
        <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    </main>
  )

  return (
    <main className="min-h-screen" style={{ backgroundColor: '#1A1A2E' }}>
      <Navbar voltar />

      <div className="max-w-4xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-white mb-2">Os meus favoritos</h1>
        <p className="text-gray-500 mb-8">{favoritos.length} produtos guardados</p>

        {favoritos.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 border-2 border-dashed border-gray-800 rounded-2xl">
            <div className="text-5xl mb-4">❤️</div>
            <p className="text-gray-400 text-lg font-semibold">Nenhum favorito ainda</p>
            <p className="text-gray-600 text-sm mt-1 mb-6">Guarda produtos que gostas</p>
            <a href="/" className="px-6 py-3 rounded-xl font-bold text-white" style={{ backgroundColor: '#FF6B00' }}>
              Ver anúncios
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {favoritos.map((f: any) => (
              <div key={f.id} className="bg-gray-900 rounded-2xl overflow-hidden relative group">
                <button onClick={() => remover(f.productId)}
                  className="absolute top-2 right-2 z-10 w-8 h-8 bg-red-500 rounded-full text-white text-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  ✕
                </button>
                <a href={`/produto/${f.productId}`}>
                  {f.product?.images?.[0] ? (
                    <img src={f.product.images[0].url} alt={f.product.title} className="w-full h-40 object-cover" />
                  ) : (
                    <div className="w-full h-40 bg-gray-800 flex items-center justify-center">
                      <span className="text-gray-600 text-sm">Sem imagem</span>
                    </div>
                  )}
                  <div className="p-4">
                    <p className="text-white font-semibold truncate">{f.product?.title}</p>
                    <p className="text-xs text-gray-500 mt-1">{f.product?.category?.name}</p>
                    <p className="font-bold mt-2" style={{ color: '#FF6B00' }}>
                      {f.product?.price?.toLocaleString()} MT
                    </p>
                    <p className="text-gray-600 text-xs mt-1">{f.product?.district}</p>
                  </div>
                </a>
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