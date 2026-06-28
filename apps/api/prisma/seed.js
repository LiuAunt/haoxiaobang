const { PrismaClient, UserRole } = require('@prisma/client')
const { existsSync, readFileSync } = require('node:fs')
const { join } = require('node:path')

const envPath = join(__dirname, '..', '.env')

if (!process.env.DATABASE_URL && existsSync(envPath)) {
  const databaseUrlLine = readFileSync(envPath, 'utf8')
    .split(/\r?\n/)
    .find((line) => line.startsWith('DATABASE_URL='))

  process.env.DATABASE_URL = databaseUrlLine?.split('=', 2)[1]?.trim().replace(/^"|"$/g, '')
}

const prisma = new PrismaClient()

async function main() {
  const owner = await prisma.user.upsert({
    where: { openId: 'dev-owner-001' },
    update: {
      nickname: '测试号主',
      role: UserRole.Owner,
    },
    create: {
      openId: 'dev-owner-001',
      nickname: '测试号主',
      role: UserRole.Owner,
    },
  })

  const game = await prisma.game.upsert({
    where: { code: 'arena-breakout' },
    update: {
      name: '暗区突围',
      isActive: true,
    },
    create: {
      code: 'arena-breakout',
      name: '暗区突围',
      isActive: true,
    },
  })

  const tenant = await prisma.user.upsert({
    where: { openId: 'dev-tenant-001' },
    update: {
      nickname: '测试租号者',
      role: UserRole.Tenant,
    },
    create: {
      openId: 'dev-tenant-001',
      nickname: '测试租号者',
      role: UserRole.Tenant,
    },
  })

  console.log(JSON.stringify({ ownerId: owner.id, gameId: game.id, tenantId: tenant.id }))
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
