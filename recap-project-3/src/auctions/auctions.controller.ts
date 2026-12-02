import { Body, Controller, Post } from '@nestjs/common';
import { CreateAuctionDto } from './dto/create-auction.dto.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt-payload.js';

@Controller('auctions')
export class AuctionsController {
  @Post()
  create(@Body() dto: CreateAuctionDto, @CurrentUser() user: JwtPayload) {
    return { dto, user };
  }
}
