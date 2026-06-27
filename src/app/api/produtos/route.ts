import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import jwt from 'jsonwebtoken'

// Buscar todos os produtos
export async function GET(req: NextRequest) {
  try {
    const produtos = await prisma.product.findMany({
      where: { status: 'ACTIVE' },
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
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json(produtos)
  } catch (error) {
    return NextResponse.json(
      { error: 'Erro ao buscar produtos' },
      { status: 500 }
    )
  }
}

// Criar produto
export async function POST(req: NextRequest) {
  try {
    // Verificar token
    const token = req.cookies.get('angoma-token')?.value
    if (!token) {
      return NextResponse.json(
        { error: 'Não autenticado' },
        { status: 401 }
      )
    }

    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET!) as {
      userId: string
      role: string
    }

    if (decoded.role !== 'SELLER' && decoded.role !== 'ADMIN') {
      return NextResponse.json(
        { error: 'Apenas vendedores podem publicar anúncios' },
        { status: 403 }
      )
    }

    const { title, description, price, district, neighborhood, whatsapp, categoryId, images } = await req.json()

    if (!title || !description || !price || !district || !neighborhood || !whatsapp || !categoryId) {
      return NextResponse.json(
        { error: 'Todos os campos são obrigatórios' },
        { status: 400 }
      )
    }

    const produto = await prisma.product.create({
      data: {
        title,
        description,
        price: parseFloat(price),
        district,
        neighborhood,
        whatsapp,
        categoryId,
        userId: decoded.userId,
        images: {
          create: images?.map((url: string) => ({ url })) || []
        }
      },
      include: { images: true }
    })

    return NextResponse.json(produto, { status: 201 })
  } catch (error) {
    return NextResponse.json(
      { error: 'Erro ao criar produto' },
      { status: 500 }
    )
  }
}