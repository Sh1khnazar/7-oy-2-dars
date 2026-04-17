import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import * as bcrypt from 'bcrypt';
import { CreateAuthDto, VerifyOtpDto } from './dto/create-auth.dto';
import { UpdateAuthDto } from './dto/update-auth.dto';
import { User } from './entities/auth.entity';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User)
    private userModel: typeof User,
  ) {}

  async register(createAuthDto: CreateAuthDto) {
    const candidate = await this.userModel.findOne({
      where: { email: createAuthDto.email },
    });
    if (candidate) {
      throw new ConflictException('Bu email allaqachon ro‘yxatdan o‘tgan');
    }

    const hashedPassword = await bcrypt.hash(createAuthDto.password, 10);
    const generatedOtp = Math.floor(1000 + Math.random() * 9000).toString();

    const user = await this.userModel.create({
      ...createAuthDto,
      password: hashedPassword,
      otp: generatedOtp,
      isActive: false,
    } as unknown as User);

    console.log(`--- OTP for ${user.email}: ${generatedOtp} ---`);

    return {
      message: 'Ro‘yxatdan o‘tish boshlandi. OTP kod yuborildi.',
      email: user.email,
    };
  }

  async verifyOtp(verifyOtpDto: VerifyOtpDto) {
    const user = await this.userModel.findOne({
      where: { email: verifyOtpDto.email, otp: verifyOtpDto.otp },
    });

    if (!user) {
      throw new BadRequestException(
        'Kod noto‘g‘ri yoki foydalanuvchi topilmadi',
      );
    }
    user.isActive = true;
    user.otp = null;
    await user.save();

    return { message: 'Profil faollashtirildi', userId: user.id };
  }

  async findAll(): Promise<User[]> {
    return this.userModel.findAll({ include: { all: true } });
  }

  async findOne(id: number): Promise<User> {
    const user = await this.userModel.findByPk(id, { include: { all: true } });
    if (!user) {
      throw new NotFoundException('Foydalanuvchi topilmadi');
    }
    return user;
  }

  async update(id: number, updateAuthDto: UpdateAuthDto) {
    const user = await this.findOne(id);

    if (updateAuthDto.password) {
      updateAuthDto.password = await bcrypt.hash(updateAuthDto.password, 10);
    }

    return user.update(updateAuthDto);
  }

  async remove(id: number) {
    const user = await this.findOne(id);
    await user.destroy();
    return { message: 'Foydalanuvchi muvaffaqiyatli o‘chirildi' };
  }
}
