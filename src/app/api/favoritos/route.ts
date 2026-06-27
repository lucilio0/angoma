import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

function getUserFromToken(req: NextRequest) {
  const token = req.cookies.get('angoma-token')?.value
  if (!token) return null
  try {
    return jwt.verify(token, process.env.NEXTAUTH_SECRET!) as { userId: string, role: string }
  } catch {
    return null
  }
}

// Listar favoritos do utilizador
export async function GET(req: NextRequest) {
  const user = getUserFromToken(req)
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const favoritos = await prisma.favorito.findMany({
    where: { userId: user.userId },
    include: {
      product: {
        include: {
          images: true,
          category: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  return NextResponse.json(favoritos)
}

// Adicionar ou remover favorito
export async function POST(req: NextRequest) {
  const user = getUserFromToken(req)
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const { productId } = await req.json()

  const existente = await prisma.favorito.findUnique({
    where: { userId_productId: { userId: user.userId, productId } }
  })

  if (existente) {
    await prisma.favorito.delete({ where: { id: existente.id } })
    return NextResponse.json({ favoritado: false })
  } else {
    const favorito = await prisma.favorito.create({ 
      data: { userId: user.userId, productId } 
    })
    
    const produto = await prisma.product.findUnique({
      where: { id: productId },
      include: { user: true }
    })
    
    if (produto && produto.userId !== user.userId) {
      await prisma.notificacao.create({
        data: {
          userId: produto.userId,
          productId: productId,
          tipo: 'FAVORITO'
        }
      })
    }
    
    return NextResponse.json({ favoritado: true })
  }
}