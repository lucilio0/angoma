import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const categorias = [
    { name: 'Electrónica', slug: 'electronica', icon: '📱' },
    { name: 'Veículos', slug: 'veiculos', icon: '🚗' },
    { name: 'Imóveis', slug: 'imoveis', icon: '🏠' },
    { name: 'Moda', slug: 'moda', icon: '👗' },
    { name: 'Agricultura', slug: 'agricultura', icon: '🌱' },
    { name: 'Serviços', slug: 'servicos', icon: '🔧' },
    { name: 'Móveis', slug: 'moveis', icon: '🪑' },
    { name: 'Animais', slug: 'animais', icon: '🐄' },
    { name: 'Alimentação', slug: 'alimentacao', icon: '🍎' },
    { name: 'Outros', slug: 'outros', icon: '📦' },
  ]

  for (const categoria of categorias) {
    await prisma.category.upsert({
      where: { slug: categoria.slug },
      update: {},
      create: categoria
    })
  }

  console.log('✅ Categorias criadas com sucesso!')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())