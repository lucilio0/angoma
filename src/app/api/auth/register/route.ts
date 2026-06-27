import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(req: NextRequest) {
  try {
    const { username, fullName, whatsapp, password, role } = await req.json()

    // Validação
    if (!username || !fullName || !whatsapp || !password || !role) {
      return NextResponse.json(
        { error: 'Todos os campos são obrigatórios' },
        { status: 400 }
      )
    }

    // Verificar se username já existe
    const existingUser = await prisma.user.findUnique({
      where: { username }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'Este username já está em uso' },
        { status: 400 }
      )
    }

    // Encriptar senha
    const hashedPassword = await bcrypt.hash(password, 12)

    // Criar utilizador
    const user = await prisma.user.create({
      data: {
        username,
        fullName,
        whatsapp,
        password: hashedPassword,
        role
      }
    })

    return NextResponse.json(
      { message: 'Conta criada com sucesso!', userId: user.id },
      { status: 201 }
    )

  } catch (error) {
    return NextResponse.json(
      { error: 'Erro ao criar conta' },
      { status: 500 }
    )
  }
}