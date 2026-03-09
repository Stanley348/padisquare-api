import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { VendorsService } from '../vendors/vendors.service';
import { LoginVendorDto } from '../vendors/dto/login-vendor.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private vendorsService: VendorsService,
    private jwtService: JwtService,
  ) {}

  async login(loginVendorDto: LoginVendorDto) {
    const vendor = await this.vendorsService.findByEmail(
      loginVendorDto.email,
    );

    const isPasswordValid = await bcrypt.compare(
      loginVendorDto.password,
      vendor.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const payload = {
      sub: vendor._id,
      email: vendor.email,
    };

    const token = await this.jwtService.signAsync(payload);

    return {
      status: 'success',
      message: 'Login successful',
      data: {
        token,
        vendor: {
          id: vendor._id,
          name: vendor.name,
          email: vendor.email,
        },
      },
    };
  }
}