import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  ParseUUIDPipe,
  Post,
  Query,
} from '@nestjs/common';
import { CreateAuctionDto } from './dto/create-auction.dto.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { JwtPayload } from '../auth/jwt-payload.js';
import { AuctionsService } from './auctions.service.js';
import { AuctionResponseDto } from './dto/auction-response.dto.js';
import { Public } from '../auth/public.decorator.js';
import { BidResponseDto } from './dto/bid-response.dto.js';
import { PlaceBidDto } from './dto/place-bid.dto.js';
import { AuctionsQueryDto } from './dto/auctions-query.dto.js';
import { UpdateAuctionDto } from './dto/update-auction.dto.js';

@Controller('auctions')
export class AuctionsController {
  constructor(private readonly auctionsService: AuctionsService) {}

  @Post()
  create(
    @Body() dto: CreateAuctionDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AuctionResponseDto> {
    return this.auctionsService.create(dto, user.sub);
  }

  @Public()
  @Get()
  findAll(@Query() query: AuctionsQueryDto): Promise<AuctionResponseDto[]> {
    return this.auctionsService.findAll(query);
  }

  @Public()
  @Get(':id')
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<AuctionResponseDto> {
    return this.auctionsService.findOne(id);
  }
  @Post(':id/bids')
  placeBid(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: PlaceBidDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<BidResponseDto> {
    return this.auctionsService.placeBid(id, dto, user.sub);
  }

  @Public()
  @Get(':id/bids')
  findBids(@Param('id', ParseUUIDPipe) id: string): Promise<BidResponseDto[]> {
    return this.auctionsService.findBids(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateAuctionDto,
    @CurrentUser() user: JwtPayload,
  ): Promise<AuctionResponseDto> {
    return this.auctionsService.update(id, dto, user.sub);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<void> {
    return this.auctionsService.remove(id, user.sub);
  }
}
