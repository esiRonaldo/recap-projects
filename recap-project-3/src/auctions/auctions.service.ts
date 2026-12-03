import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Auction } from './auction.entity.js';
import { CreateAuctionDto } from './dto/create-auction.dto.js';
import { AuctionResponseDto } from './dto/auction-response.dto.js';
import { Bid } from './bid.entity.js';
import { BidResponseDto } from './dto/bid-response.dto.js';
import { PlaceBidDto } from './dto/place-bid.dto.js';

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
//TODO: review this
@Injectable()
export class AuctionsService {
  constructor(
    @InjectRepository(Auction)
    private readonly auctionsRepository: Repository<Auction>,
    @InjectRepository(Bid)
    private readonly bidsRepository: Repository<Bid>,
  ) {}

  async create(
    dto: CreateAuctionDto,
    sellerId: string,
  ): Promise<AuctionResponseDto> {
    const auction = this.auctionsRepository.create({
      title: dto.title,
      description: dto.description,
      startingPriceInCents: dto.startingPriceInCents,
      currentPriceInCents: dto.startingPriceInCents,
      endsAt: dto.endsAt ?? new Date(Date.now() + THREE_DAYS_MS),
      seller: { id: sellerId },
    });

    const saved = await this.auctionsRepository.save(auction);

    const withSeller = await this.auctionsRepository.findOneOrFail({
      where: { id: saved.id },
      relations: { seller: true },
    });
    return {
      id: withSeller.id,
      title: withSeller.title,
      description: withSeller.description,
      startingPriceInCents: withSeller.startingPriceInCents,
      endsAt: withSeller.endsAt,
      createdAt: withSeller.createdAt,
      seller: {
        id: withSeller.seller.id,
        username: withSeller.seller.username,
      },
    };
  }
  //TODO: later make a function for DTO
  async findAll(): Promise<AuctionResponseDto[]> {
    const auctions = await this.auctionsRepository.find({
      relations: { seller: true },
    });
    return auctions.map((auction) => ({
      id: auction.id,
      title: auction.title,
      description: auction.description,
      startingPriceInCents: auction.startingPriceInCents,
      endsAt: auction.endsAt,
      createdAt: auction.createdAt,
      seller: { id: auction.seller.id, username: auction.seller.username },
    }));
  }

  async findOne(id: string): Promise<AuctionResponseDto> {
    const auction = await this.auctionsRepository.findOne({
      where: { id },
      relations: { seller: true },
    });
    if (!auction) throw new NotFoundException('Auction not found');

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

  async placeBid(
    auctionId: string,
    dto: PlaceBidDto,
    bidderId: string,
  ): Promise<BidResponseDto> {
    const bid = this.bidsRepository.create({
      amountInCents: dto.amountInCents,
      auction: { id: auctionId },
      bidder: { id: bidderId },
    });

    const saved = await this.bidsRepository.save(bid);

    const withBidder = await this.bidsRepository.findOneOrFail({
      where: { id: saved.id },
      relations: { bidder: true },
    });

    return {
      id: withBidder.id,
      amountInCents: withBidder.amountInCents,
      createdAt: withBidder.createdAt,
      bidder: {
        id: withBidder.bidder.id,
        username: withBidder.bidder.username,
      },
    };
  }
}
