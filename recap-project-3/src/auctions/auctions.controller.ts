import { Body, Controller, Post } from '@nestjs/common';
import { CreateAuctionDto } from './dto/create-auction.dto.js';

@Controller('auctions')
export class AuctionsController {
  @Post()
  create(@Body() dto: CreateAuctionDto) {
    return dto;
  }
}
