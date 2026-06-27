import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

function verificarAdmin(req: NextRequest) {
  const token = req.cookies.get('angoma-token')?.value
  if (!token) return null

  try {
    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET!) as {
      userId: string
      role: string
    }
    if (decoded.role !== 'ADMIN') return null
    return decoded
  } catch {
    return null
  }
}

export async function GET(req: NextRequest) {
  try {
    const admin = verificarAdmin(req)
    if (!admin) {
      return NextResponse.json({ error: 'Sem permissao' }, { status: 403 })
    }

    const [utilizadores, produtos] = await Promise.all([
      prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          username: true,
          fullName: true,
          whatsapp: true,
          role: true,
          isVerified: true,
          isBlocked: true,
          createdAt: true,
          _count: { select: { products: true } }
        }
      }),
      prisma.product.findMany({
        orderBy: [{ isBoosted: 'desc' }, { createdAt: 'desc' }],
        include: {
          images: true,
          category: true,
          user: {
            select: { username: true, fullName: true }
          }
        }
      })
    ])

    return NextResponse.json({ utilizadores, produtos })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao buscar dados' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = verificarAdmin(req)
    if (!admin) {
      return NextResponse.json({ error: 'Sem permissao' }, { status: 403 })
    }

    const { tipo, id, valor } = await req.json()

    if (tipo === 'bloquear') {
      await prisma.user.update({
        where: { id },
        data: { isBlocked: valor }
      })
      return NextResponse.json({ message: 'Utilizador actualizado' })
    }

    if (tipo === 'verificar') {
      await prisma.user.update({
        where: { id },
        data: { isVerified: valor }
      })
      return NextResponse.json({ message: 'Utilizador verificado' })
    }

    if (tipo === 'status-produto') {
      await prisma.product.update({
        where: { id },
        data: { status: valor }
      })
      return NextResponse.json({ message: 'Produto actualizado' })
    }

    if (tipo === 'boost-produto') {
      const produto = await prisma.product.findUnique({ where: { id } })
      if (!produto) {
        return NextResponse.json({ error: 'Produto nao encontrado' }, { status: 404 })
      }

      // Se já tem boost, remove. Se não tem, activa.
      const novoBoost = !produto.isBoosted

      await prisma.product.update({
        where: { id },
        data: {
          isBoosted: novoBoost,
          boostedAt: novoBoost ? new Date() : null
        }
      })

      return NextResponse.json({
        message: novoBoost ? 'Boost activado com sucesso' : 'Boost removido com sucesso'
      })
    }

    return NextResponse.json({ error: 'Tipo invalido' }, { status: 400 })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao actualizar' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = verificarAdmin(req)
    if (!admin) {
      return NextResponse.json({ error: 'Sem permissao' }, { status: 403 })
    }

    const { tipo, id } = await req.json()

    if (tipo === 'produto') {
      await prisma.favorito.deleteMany({ where: { productId: id } })
      await prisma.denuncia.deleteMany({ where: { productId: id } })
      await prisma.notificacao.deleteMany({ where: { productId: id } })
      await prisma.productImage.deleteMany({ where: { productId: id } })
      await prisma.product.delete({ where: { id } })
      return NextResponse.json({ message: 'Produto eliminado' })
    }

    return NextResponse.json({ error: 'Tipo invalido' }, { status: 400 })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao eliminar' }, { status: 500 })
  }
}