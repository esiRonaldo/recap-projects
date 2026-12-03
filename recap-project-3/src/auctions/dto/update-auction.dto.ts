import { IsNotEmpty, IsString, MaxLength, ValidateIf } from 'class-validator';

export class UpdateAuctionDto {
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  title?: string;

  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  description?: string;
}
