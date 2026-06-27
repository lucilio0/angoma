import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get('angoma-token')?.value
    if (!token) return NextResponse.json(null)

    const decoded = jwt.verify(token, process.env.NEXTAUTH_SECRET!) as {
      userId: string
      role: string
    }

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, fullName: true, role: true, username: true }
    })

    return NextResponse.json(user)
  } catch {
    return NextResponse.json(null)
  }
}