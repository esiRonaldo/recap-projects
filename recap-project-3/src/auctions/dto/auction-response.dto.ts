import { UserResponseDto } from '../../users/dto/user-response.dto.js';
import { Auction } from '../auction.entity.js';

export class AuctionResponseDto {
  id: string;
  title: string;
  description: string;
  startingPriceInCents: number;
  endsAt: Date;
  createdAt: Date;
  seller: UserResponseDto;
}

export function toAuctionResponse(auction: Auction): AuctionResponseDto {
  return {
    id: auction.id,
    title: auction.title,
    description: auction.description,
    startingPriceInCents: auction.startingPriceInCents,
    endsAt: auction.endsAt,
    createdAt: auction.createdAt,
    seller: { id: auction.seller.id, username: auction.seller.username },
  };
}
