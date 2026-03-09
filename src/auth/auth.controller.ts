import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginVendorDto } from '../vendors/dto/login-vendor.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  async login(@Body() loginVendorDto: LoginVendorDto) {
    return this.authService.login(loginVendorDto);
  }
}