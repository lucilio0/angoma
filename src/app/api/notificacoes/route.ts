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

export async function GET(req: NextRequest) {
  const user = getUserFromToken(req)
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const notificacoes = await prisma.notificacao.findMany({
    where: { userId: user.userId },
    include: {
      product: {
        include: {
          images: true,
          category: true,
          user: {
            select: { fullName: true, username: true }
          }
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  })

  return NextResponse.json(notificacoes)
}

export async function PATCH(req: NextRequest) {
  const user = getUserFromToken(req)
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const { ids } = await req.json()

  if (ids && Array.isArray(ids)) {
    await prisma.notificacao.updateMany({
      where: {
        id: { in: ids },
        userId: user.userId
      },
      data: { lida: true }
    })
  } else {
    await prisma.notificacao.updateMany({
      where: { userId: user.userId },
      data: { lida: true }
    })
  }

  return NextResponse.json({ message: 'Notificações marcadas como lidas' })
}

export async function DELETE(req: NextRequest) {
  const user = getUserFromToken(req)
  if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const { id } = await req.json()

  if (id) {
    await prisma.notificacao.deleteMany({
      where: {
        id,
        userId: user.userId
      }
    })
  } else {
    await prisma.notificacao.deleteMany({
      where: { userId: user.userId }
    })
  }

  return NextResponse.json({ message: 'Notificações eliminadas' })
}