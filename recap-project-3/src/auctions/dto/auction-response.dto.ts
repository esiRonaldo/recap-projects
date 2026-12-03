import { UserResponseDto } from '../../users/dto/user-response.dto.js';

export class AuctionResponseDto {
  id: string;
  title: string;
  description: string;
  startingPriceInCents: number;
  endsAt: Date;
  createdAt: Date;
  seller: UserResponseDto;
}
