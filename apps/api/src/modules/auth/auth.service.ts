import { Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { compare, hash } from 'bcryptjs'
import { PrismaService } from '../../common/prisma/prisma.service'
import type { LoginBody } from './auth.dto'

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login(body: LoginBody) {
    const user = await this.prisma.user.findFirst({
      where: { phone: body.phone, role: { in: ['Staff', 'Admin'] } },
    })

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('手机号或密码错误')
    }

    const valid = await compare(body.password, user.passwordHash)

    if (!valid) {
      throw new UnauthorizedException('手机号或密码错误')
    }

    const payload = { sub: user.id, phone: user.phone, role: user.role }

    return {
      accessToken: this.jwtService.sign(payload),
    }
  }

  async getProfile(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } })

    if (!user) {
      throw new UnauthorizedException('用户不存在')
    }

    return {
      id: user.id,
      phone: user.phone,
      nickname: user.nickname,
      role: user.role,
    }
  }

  async setPassword(userId: number, password: string) {
    const passwordHash = await hash(password, 10)

    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    })
  }
}
