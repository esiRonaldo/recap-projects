import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt-payload.js';
import { AuctionsService } from './auctions.service.js';
import { MyBidResponseDto } from './dto/my-bid-response.dto.js';

@Controller('me')
export class MyBidsController {
  constructor(private readonly auctionsService: AuctionsService) {}

  @Get('bids')
  findMyBids(@CurrentUser() user: JwtPayload): Promise<MyBidResponseDto[]> {
    return this.auctionsService.findMyBids(user.sub);
  }
}
