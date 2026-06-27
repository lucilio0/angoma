import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('angoma-token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Nao autenticado' }, { status: 401 })
    }

    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET!) as {
      userId: string
      role: string
    }

    const searchParams = req.nextUrl.searchParams
    const sortBy = searchParams.get('sort') || 'recent'

    let orderBy: any = { createdAt: 'desc' }
    if (sortBy === 'views') {
      orderBy = { views: 'desc' }
    }

    const produtos = await prisma.product.findMany({
      where: { userId: decoded.userId },
      include: { images: true, category: true },
      orderBy
    })

    return NextResponse.json(produtos)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao buscar produtos' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const token = req.cookies.get('angoma-token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Nao autenticado' }, { status: 401 })
    }

    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET!) as {
      userId: string
    }

    const { id } = await req.json()

    const produto = await prisma.product.findUnique({ where: { id } })

    if (!produto || produto.userId !== decoded.userId) {
      return NextResponse.json({ error: 'Sem permissao' }, { status: 403 })
    }

    await prisma.productImage.deleteMany({ where: { productId: id } })
    await prisma.product.delete({ where: { id } })

    return NextResponse.json({ message: 'Produto eliminado' })
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao eliminar produto' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const token = req.cookies.get('angoma-token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Nao autenticado' }, { status: 401 })
    }

    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET!) as {
      userId: string
    }

    const { id, status, title, description, price, district, neighborhood, whatsapp, categoryId } = await req.json()

    const produto = await prisma.product.findUnique({ where: { id } })

    if (!produto || produto.userId !== decoded.userId) {
      return NextResponse.json({ error: 'Sem permissao' }, { status: 403 })
    }

    const updateData: any = {}
    if (status) updateData.status = status
    if (title) updateData.title = title
    if (description) updateData.description = description
    if (price) updateData.price = parseFloat(price)
    if (district) updateData.district = district
    if (neighborhood) updateData.neighborhood = neighborhood
    if (whatsapp) updateData.whatsapp = whatsapp
    if (categoryId) updateData.categoryId = categoryId

    const produtoAtualizado = await prisma.product.update({
      where: { id },
      data: updateData,
      include: { images: true, category: true }
    })

    return NextResponse.json(produtoAtualizado)
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao atualizar produto' }, { status: 500 })
  }
}
