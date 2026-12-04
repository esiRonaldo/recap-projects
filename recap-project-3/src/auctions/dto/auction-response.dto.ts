import { UserResponseDto } from '../../users/dto/user-response.dto.js';

export class AuctionResponseDto {
  id: string;
  title: string;
  description: string;
  startingPriceInCents: number;
  currentPriceInCents: number;
  bidCount: number;
  status: 'open' | 'closed';
  endsAt: Date;
  createdAt: Date;
  seller: UserResponseDto;
  winner: string | null;
}
