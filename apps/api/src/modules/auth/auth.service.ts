import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { UserRole } from '@prisma/client'
import { compare, hash } from 'bcryptjs'
import { PrismaService } from '../../common/prisma/prisma.service'
import type { LoginBody, WechatLoginBody } from './auth.dto'

type WechatSession = {
  openid: string
  session_key: string
  errcode?: number
  errmsg?: string
}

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

  async wechatLogin(body: WechatLoginBody) {
    const session = await this.exchangeCode(body.code)

    if (!session.openid) {
      throw new BadRequestException('微信登录失败，请重试')
    }

    const user = await this.prisma.user.upsert({
      where: { openId: session.openid },
      update: {},
      create: {
        openId: session.openid,
        role: UserRole.Tenant,
        nickname: `用户${session.openid.slice(-6)}`,
      },
    })

    const payload = { sub: user.id, role: user.role }

    return {
      accessToken: this.jwtService.sign(payload),
      isNewUser: user.createdAt.getTime() === user.updatedAt.getTime(),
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

  private async exchangeCode(code: string): Promise<WechatSession> {
    const appId = process.env.WECHAT_APP_ID
    const appSecret = process.env.WECHAT_APP_SECRET

    if (!appId || !appSecret) {
      throw new BadRequestException('微信小程序配置缺失')
    }

    const url = `https://api.weixin.qq.com/sns/jscode2session?appid=${appId}&secret=${appSecret}&js_code=${code}&grant_type=authorization_code`

    const response = await fetch(url)
    const data = (await response.json()) as WechatSession

    if (data.errcode) {
      throw new BadRequestException(`微信登录失败: ${data.errmsg || '未知错误'}`)
    }

    return data
  }
}
