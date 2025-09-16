import { Body, Controller, Post, UsePipes } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto, loginSchema, RegisterDto, registerSchema } from './schemas/auth.dto';
import { ZodValidationPipe } from 'src/zod-validation/zod-validation.pipe';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @UsePipes(new ZodValidationPipe(loginSchema))
  async login(@Body() body: LoginDto): Promise<any> {

    return this.authService.login(body);
  }

  @Post('register')
  @UsePipes(new ZodValidationPipe(registerSchema))
  async register(@Body() body: RegisterDto): Promise<any> {
    return this.authService.register(body);
  }
}
