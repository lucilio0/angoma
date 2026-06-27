import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const url = new URL(req.url)
    const tipo = url.searchParams.get('tipo')

    if (tipo === 'relacionados') {
      const produto = await prisma.product.findUnique({
        where: { id },
        include: { category: true }
      })

      if (!produto) {
        return NextResponse.json([])
      }

      const relacionados = await prisma.product.findMany({
        where: {
          categoryId: produto.categoryId,
          id: { not: id },
          status: 'ACTIVE'
        },
        include: {
          images: true,
          category: true,
          user: {
            select: {
              id: true,
              username: true,
              fullName: true,
              isVerified: true
            }
          }
        },
        take: 4
      })

      return NextResponse.json(relacionados)
    }

    if (tipo === 'vendedor') {
      const produto = await prisma.product.findUnique({
        where: { id },
        select: { userId: true }
      })

      if (!produto) {
        return NextResponse.json([])
      }

      const outrosProdutos = await prisma.product.findMany({
        where: {
          userId: produto.userId,
          id: { not: id },
          status: 'ACTIVE'
        },
        include: {
          images: true,
          category: true,
          user: {
            select: {
              id: true,
              username: true,
              fullName: true,
              isVerified: true
            }
          }
        },
        take: 4
      })

      return NextResponse.json(outrosProdutos)
    }

    const produto = await prisma.product.findUnique({
      where: { id },
      include: {
        images: true,
        category: true,
        user: {
          select: {
            id: true,
            username: true,
            fullName: true,
            whatsapp: true,
            isVerified: true
          }
        }
      }
    })

    if (!produto) {
      return NextResponse.json({ error: 'Produto nao encontrado' }, { status: 404 })
    }

    await prisma.product.update({
      where: { id },
      data: { views: { increment: 1 } }
    })

    return NextResponse.json(produto)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao buscar produto' }, { status: 500 })
  }
}
