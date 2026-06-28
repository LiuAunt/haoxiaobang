const { PrismaClient, UserRole } = require('@prisma/client')
const { hashSync } = require('bcryptjs')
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
const defaultPassword = hashSync('admin123', 10)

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

  const admin = await prisma.user.upsert({
    where: { openId: 'dev-admin-001' },
    update: {
      phone: '13800000001',
      nickname: '管理员',
      role: UserRole.Admin,
      passwordHash: defaultPassword,
    },
    create: {
      openId: 'dev-admin-001',
      phone: '13800000001',
      nickname: '管理员',
      role: UserRole.Admin,
      passwordHash: defaultPassword,
    },
  })

  const staff = await prisma.user.upsert({
    where: { openId: 'dev-staff-001' },
    update: {
      phone: '13800000002',
      nickname: '客服小王',
      role: UserRole.Staff,
      passwordHash: defaultPassword,
    },
    create: {
      openId: 'dev-staff-001',
      phone: '13800000002',
      nickname: '客服小王',
      role: UserRole.Staff,
      passwordHash: defaultPassword,
    },
  })

  console.log(JSON.stringify({
    ownerId: owner.id,
    gameId: game.id,
    tenantId: tenant.id,
    adminId: admin.id,
    staffId: staff.id,
  }))
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
