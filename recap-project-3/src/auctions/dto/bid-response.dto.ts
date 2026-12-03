import { UserResponseDto } from '../../users/dto/user-response.dto.js';

export class BidResponseDto {
  id: string;
  amountInCents: number;
  createdAt: Date;
  bidder: UserResponseDto;
}
