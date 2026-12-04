import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Auction } from './auction.entity.js';
import { AuctionsController } from './auctions.controller.js';
import { AuctionsService } from './auctions.service.js';
import { Bid } from './bid.entity.js';
import { MyBidsController } from './my-bids.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([Auction, Bid])],
  controllers: [AuctionsController, MyBidsController],
  providers: [AuctionsService],
})
export class AuctionsModule {}
