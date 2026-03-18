import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../schemas/user.schema';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_ACCESS_SECRET || 'emp_mgmt_access_secret_key_2024',
    });
  }

  async validate(payload: any) {
    const user = await this.userModel.findById(payload.sub).select('-password -refreshToken');
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return { userId: user._id, email: user.email, role: user.role, employeeId: user.employeeId };
  }
}
