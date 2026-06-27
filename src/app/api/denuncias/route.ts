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

export async function POST(req: NextRequest) {
  try {
    const user = getUserFromToken(req)
    if (!user) {
      return NextResponse.json({ error: 'Nao autorizado' }, { status: 401 })
    }

    const { productId, motivo } = await req.json()

    if (!productId || !motivo) {
      return NextResponse.json({ error: 'Dados incompletos' }, { status: 400 })
    }

    const denuncia = await prisma.denuncia.create({
      data: {
        productId,
        userId: user.userId,
        motivo
      }
    })

    const produto = await prisma.product.findUnique({
      where: { id: productId },
      include: { user: true }
    })

    const mensagem = encodeURIComponent(`Nova denúncia de anúncio:\n\nProduto: ${produto?.title}\nMotivo: ${motivo}\nDenunciado por: ${user.userId}`)
    const whatsappUrl = `https://wa.me/258844718388?text=${mensagem}`

    return NextResponse.json({ success: true, denuncia, whatsappUrl })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao criar denuncia' }, { status: 500 })
  }
}
