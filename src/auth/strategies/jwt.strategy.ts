import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { VendorsService } from '../../vendors/vendors.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy){
  constructor(private configService: ConfigService, private vendorsService: VendorsService,){
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET') as string,
    });
  }

  async validate(payload: any){
    const vendor = await this.vendorsService.findById(payload.sub);

    if(!vendor){
      throw new UnauthorizedException('Vendor no longer exists');
    }

    return vendor;
  }
}