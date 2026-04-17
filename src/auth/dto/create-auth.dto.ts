export class CreateAuthDto {
  email!: string;
  password!: string;
  username?: string;
}

export class VerifyOtpDto {
  email!: string;
  otp!: string;
}
