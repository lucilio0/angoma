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

// Buscar avaliações de um vendedor
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const vendedorId = searchParams.get('vendedorId')

  if (!vendedorId) {
    return NextResponse.json({ error: 'vendedorId obrigatório' }, { status: 400 })
  }

  const avaliacoes = await prisma.avaliacao.findMany({
    where: { vendedorId },
    include: {
      user: {
        select: { username: true, fullName: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  const media = avaliacoes.length > 0
    ? avaliacoes.reduce((acc, a) => acc + a.estrelas, 0) / avaliacoes.length
    : 0

  return NextResponse.json({ avaliacoes, media: Math.round(media * 10) / 10, total: avaliacoes.length })
}

// Criar avaliação
export async function POST(req: NextRequest) {
  const user = getUserFromToken(req)
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const { vendedorId, estrelas, comentario } = await req.json()

  if (!vendedorId || !estrelas) {
    return NextResponse.json({ error: 'Campos obrigatórios em falta' }, { status: 400 })
  }

  if (user.userId === vendedorId) {
    return NextResponse.json({ error: 'Não podes avaliar-te a ti mesmo' }, { status: 400 })
  }

  if (estrelas < 1 || estrelas > 5) {
    return NextResponse.json({ error: 'Estrelas devem ser entre 1 e 5' }, { status: 400 })
  }

  const avaliacao = await prisma.avaliacao.upsert({
    where: { userId_vendedorId: { userId: user.userId, vendedorId } },
    update: { estrelas, comentario },
    create: { userId: user.userId, vendedorId, estrelas, comentario }
  })

  return NextResponse.json(avaliacao, { status: 201 })
}