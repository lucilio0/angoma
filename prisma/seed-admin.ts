import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const utilizadores = await prisma.user.findMany({
    select: { id: true, username: true, role: true }
  })
  console.log('Utilizadores:')
  utilizadores.forEach(u => console.log(`${u.username} - ${u.role} - ID: ${u.id}`))
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())