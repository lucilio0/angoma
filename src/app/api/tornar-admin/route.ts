import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const username = req.nextUrl.searchParams.get('username')
  
  if (!username) {
    return NextResponse.json({ error: 'Falta o username' })
  }

  await prisma.user.update({
    where: { username },
    data: { role: 'ADMIN' }
  })

  return NextResponse.json({ message: `${username} agora é ADMIN!` })
}