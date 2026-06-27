import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

export async function POST(req: NextRequest) {
  try {
    const { username, password } = await req.json()

    // Validação
    if (!username || !password) {
      return NextResponse.json(
        { error: 'Username e senha são obrigatórios' },
        { status: 400 }
      )
    }

    // Procurar utilizador
    const user = await prisma.user.findUnique({
      where: { username }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'Username ou senha incorrectos' },
        { status: 401 }
      )
    }

    // Verificar se está bloqueado
    if (user.isBlocked) {
      return NextResponse.json(
        { error: 'Conta bloqueada. Contacte o administrador.' },
        { status: 403 }
      )
    }

    // Verificar senha
    const passwordMatch = await bcrypt.compare(password, user.password)

    if (!passwordMatch) {
      return NextResponse.json(
        { error: 'Username ou senha incorrectos' },
        { status: 401 }
      )
    }

    // Criar token JWT
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.NEXTAUTH_SECRET!,
      { expiresIn: '7d' }
    )

    const response = NextResponse.json({
      message: 'Login efectuado com sucesso!',
      user: {
        id: user.id,
        username: user.username,
        fullName: user.fullName,
        role: user.role
      }
    })

    // Guardar token em cookie
    response.cookies.set('angoma-token', token, {
      httpOnly: true,
      maxAge: 60 * 60 * 24 * 7 // 7 dias
    })

    return response

  } catch (error) {
    return NextResponse.json(
      { error: 'Erro ao fazer login' },
      { status: 500 }
    )
  }
}