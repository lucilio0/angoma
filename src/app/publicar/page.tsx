'use client'
import { useState, useEffect } from 'react'
import Navbar from '@/components/Navbar'

const distritos = [
  'Angónia', 'Cidade de Tete', 'Moatize', 'Tsangano',
  'Macanga', 'Cahora-Bassa', 'Chiúta', 'Mágoè',
  'Mutarara', 'Marávia', 'Zumbo'
]

export default function PublicarPage() {
  const [categorias, setCategorias] = useState([])
  const [form, setForm] = useState({
    title: '', description: '', price: '',
    district: '', neighborhood: '', whatsapp: '', categoryId: ''
  })
  const [images, setImages] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/categorias').then(res => res.json()).then(data => setCategorias(data))
  }, [])

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files) return
    if (images.length + files.length > 5) { setError('Máximo 5 imagens'); return }
    setUploading(true)
    const uploaded: string[] = []
    for (const file of Array.from(files)) {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('upload_preset', 'angoma')
      const res = await fetch(`https://api.cloudinary.com/v1_1/drudw73bh/image/upload`, { method: 'POST', body: formData })
      const data = await res.json()
      uploaded.push(data.secure_url)
    }
    setImages([...images, ...uploaded])
    setUploading(false)
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await fetch('/api/produtos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, images })
    })
    const data = await res.json()
    setLoading(false)
    if (!res.ok) setError(data.error)
    else window.location.href = '/'
  }

  return (
    <main className="min-h-screen" style={{ backgroundColor: '#1A1A2E' }}>
      <Navbar voltar />

      <div className="max-w-2xl mx-auto px-4 py-10">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">Publicar Anúncio</h1>
          <p className="text-gray-400 mt-2">Preenche os detalhes do teu produto</p>
        </div>

        <div className="bg-gray-900 p-6 md:p-8 rounded-2xl shadow-xl">
          {error && (
            <div className="bg-red-500/20 border border-red-500/50 text-red-400 px-4 py-3 rounded-xl mb-6 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="text-gray-400 text-sm mb-2 block">Título do anúncio</label>
              <input type="text" placeholder="Ex: iPhone 13 Pro Max 256GB"
                value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 focus:border-orange-500" />
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-2 block">Descrição</label>
              <textarea placeholder="Descreve o teu produto em detalhe..."
                value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                rows={4} className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 focus:border-orange-500 resize-none" />
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-2 block">Preço (MT)</label>
              <input type="number" placeholder="Ex: 5000"
                value={form.price} onChange={e => setForm({ ...form, price: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 focus:border-orange-500" />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-gray-400 text-sm mb-2 block">Categoria</label>
                <select value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 focus:border-orange-500">
                  <option value="">Selecciona</option>
                  {categorias.map((cat: any) => (
                    <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-gray-400 text-sm mb-2 block">Distrito</label>
                <select value={form.district} onChange={e => setForm({ ...form, district: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 focus:border-orange-500">
                  <option value="">Selecciona</option>
                  {distritos.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-2 block">Bairro/Localidade</label>
              <input type="text" placeholder="Ex: Ulongué"
                value={form.neighborhood} onChange={e => setForm({ ...form, neighborhood: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 focus:border-orange-500" />
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-2 block">WhatsApp</label>
              <input type="text" placeholder="Ex: 258841234567"
                value={form.whatsapp} onChange={e => setForm({ ...form, whatsapp: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white outline-none border border-gray-700 focus:border-orange-500" />
            </div>

            <div>
              <label className="text-gray-400 text-sm mb-2 block">Imagens (máx. 5)</label>
              <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-gray-700 rounded-xl cursor-pointer hover:border-orange-500 transition-colors bg-gray-800">
                <span className="text-gray-500 text-sm">📷 Clica para adicionar fotos</span>
                <span className="text-gray-600 text-xs mt-1">{images.length}/5 imagens</span>
                <input type="file" accept="image/*" multiple onChange={handleImageUpload} className="hidden" />
              </label>
              {uploading && <p className="text-orange-400 text-sm mt-2">A fazer upload...</p>}
              {images.length > 0 && (
                <div className="flex gap-2 mt-3 flex-wrap">
                  {images.map((url, i) => (
                    <div key={i} className="relative">
                      <img src={url} alt="" className="w-20 h-20 object-cover rounded-xl" />
                      <button type="button" onClick={() => setImages(images.filter((_, idx) => idx !== i))}
                        className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 rounded-full text-white text-xs flex items-center justify-center">
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button type="submit" disabled={loading || uploading}
              className="w-full py-4 rounded-xl font-bold text-white mt-2 transition-opacity hover:opacity-80 disabled:opacity-50 text-lg"
              style={{ backgroundColor: '#FF6B00' }}>
              {loading ? 'A publicar...' : 'Publicar Anúncio'}
            </button>
          </form>
        </div>
      </div>

      <footer className="text-center py-6 text-gray-600 text-xs border-t border-gray-800 mt-10">
        © 2026 AngoMa — Todos os direitos reservados a Lucílio Elias Emiliano
      </footer>
    </main>
  )
}