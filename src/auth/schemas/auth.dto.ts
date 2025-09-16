import { z } from 'zod';

export const loginSchema = z.object({
  email: z.email('Invalid Email'),
  password: z.string().min(6, 'The password must contain at least 6 characters')
})

export const registerSchema = z.object({
  email: z.email('Invalid Email'),
  password: z.string().min(6, 'The password must contain at least 6 characters'),
  name: z.string().optional(),
  weight: z.number().optional(),
  height: z.number().optional()
})

export class LoginDto {
  email: string;
  password: string;
}

export class RegisterDto {
  email: string;
  password: string
  name?: string
  weight?: number;
  height?: number;
}

export class AuthEntity {
  accessToken: string;
  refreshToken: string;
}