import { NextResponse } from 'next/server'

export async function POST() {
  const response = NextResponse.json({ message: 'Logout efectuado' })
  response.cookies.set('angoma-token', '', { maxAge: 0 })
  return response
}