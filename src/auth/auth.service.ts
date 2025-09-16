import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthEntity, LoginDto, RegisterDto } from './schemas/auth.dto';
import { PrismaService } from 'src/prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
  ) {}

  async login (loginDto: LoginDto): Promise<AuthEntity> {
    const { email , password } = loginDto

    const user = await this.prisma.user.findUnique({ where: { email } });
    
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, user.passwordHash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials')
    }
    return this.generateTokens(user.id)
  }

  async register (registerDto: RegisterDto) {
    if (
      await this.prisma.user.findUnique({
        where: { email: registerDto.email },
      })
    ) {
      throw new BadRequestException('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    const user = await this.prisma.user.create({ 
        data: {
            email: registerDto.email,
            passwordHash: hashedPassword,
            name: registerDto.name,
            weight: registerDto.weight,
            height: registerDto.height
        },
    });
    return this.generateTokens(user.id);
  }


  private async generateTokens(userId: number): Promise<AuthEntity> {
    const accessToken  = this.jwtService.sign(
      { id: userId, type: 'access' },
      {
        secret: process.env.JWT_SECRET,
        expiresIn: '15min'
      }
    )

    const refreshToken = this.jwtService.sign(
      { id: userId, type: 'refresh' },
      {
        secret: process.env.JWT_REFRESH_SECRET,
        expiresIn: '7d'
      }
    )

    await this.prisma.refreshToken.create({
      data: {
        token: refreshToken,
        userId: userId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      }
    })

    return { accessToken, refreshToken };
  }
}
