import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Auction } from './auction.entity.js';
import { CreateAuctionDto } from './dto/create-auction.dto.js';
import {
  AuctionResponseDto,
  toAuctionResponse,
} from './dto/auction-response.dto.js';

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
//TODO: review this 
@Injectable()
export class AuctionsService {
  constructor(
    @InjectRepository(Auction)
    private readonly auctionsRepository: Repository<Auction>,
  ) {}

  async create(
    dto: CreateAuctionDto,
    sellerId: string,
  ): Promise<AuctionResponseDto> {
    const auction = this.auctionsRepository.create({
      title: dto.title,
      description: dto.description,
      startingPriceInCents: dto.startingPriceInCents,
      endsAt: dto.endsAt ?? new Date(Date.now() + THREE_DAYS_MS),
      seller: { id: sellerId },
    });
    const saved = await this.auctionsRepository.save(auction);

    const withSeller = await this.auctionsRepository.findOneOrFail({
      where: { id: saved.id },
      relations: { seller: true },
    });
    return toAuctionResponse(withSeller);
  }
}
