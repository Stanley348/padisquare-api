import { IsString, IsEmail, IsNotEmpty, MinLength } from 'class-validator';


export class CreateVendorDto{
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;

}