import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  FindOptionsWhere,
  LessThanOrEqual,
  MoreThan,
  Repository,
} from 'typeorm';
import { Auction } from './auction.entity.js';
import { CreateAuctionDto } from './dto/create-auction.dto.js';
import { AuctionResponseDto } from './dto/auction-response.dto.js';
import { Bid } from './bid.entity.js';
import { BidResponseDto } from './dto/bid-response.dto.js';
import { PlaceBidDto } from './dto/place-bid.dto.js';
import { AuctionsQueryDto } from './dto/auctions-query.dto.js';
import { UpdateAuctionDto } from './dto/update-auction.dto.js';
import { MyBidResponseDto } from './dto/my-bid-response.dto.js';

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
    return this.toAuctionResponse(withSeller);
  }

  async findAll(query: AuctionsQueryDto): Promise<AuctionResponseDto[]> {
    const now = new Date();
    const closed = query.status === 'closed';

    const where: FindOptionsWhere<Auction> = {
      endsAt: closed ? LessThanOrEqual(now) : MoreThan(now),
    };
    if (query.maxPriceInCents !== undefined) {
      where.currentPriceInCents = LessThanOrEqual(query.maxPriceInCents);
    }

    const auctions = await this.auctionsRepository.find({
      where,
      relations: { seller: true, leadingBidder: true },
      order: { endsAt: closed ? 'DESC' : 'ASC' },
    });
    return auctions.map((auction) => this.toAuctionResponse(auction));
  }

  async findOne(id: string): Promise<AuctionResponseDto> {
    const auction = await this.auctionsRepository.findOne({
      where: { id },
      relations: { seller: true, leadingBidder: true },
    });
    if (!auction) throw new NotFoundException('Auction not found');

    return this.toAuctionResponse(auction);
  }

  async update(
    id: string,
    dto: UpdateAuctionDto,
    userId: string,
  ): Promise<AuctionResponseDto> {
    const auction = await this.findEditable(id, userId);
    this.auctionsRepository.merge(auction, dto);
    const saved = await this.auctionsRepository.save(auction);
    return this.toAuctionResponse(saved);
  }

  async remove(id: string, userId: string): Promise<void> {
    const auction = await this.findEditable(id, userId);
    await this.auctionsRepository.remove(auction);
  }

  async placeBid(
    auctionId: string,
    dto: PlaceBidDto,
    bidderId: string,
  ): Promise<BidResponseDto> {
    const saved = await this.bidsRepository.manager.transaction(
      async (manager) => {
        const auction = await manager.findOne(Auction, {
          where: { id: auctionId },
          relations: { seller: true },
        });
        if (!auction) {
          throw new NotFoundException('Auction not found');
        }
        if (auction.seller.id === bidderId) {
          throw new ForbiddenException('You cannot bid on your own auction');
        }
        const result = await manager
          .createQueryBuilder()
          .update(Auction)
          .set({
            currentPriceInCents: dto.amountInCents,
            bidCount: () => 'bidCount + 1',
            leadingBidder: { id: bidderId },
          })
          .where('id = :auctionId', { auctionId })
          .andWhere('endsAt > :now', { now: new Date() })
          .andWhere(
            '((bidCount = 0 AND currentPriceInCents <= :amountInCents) OR currentPriceInCents < :amountInCents)',
            { amountInCents: dto.amountInCents },
          )
          .execute();
        if (result.affected === 0) {
          throw new ConflictException(
            'Your bid is too low or the auction has ended',
          );
        }

        const bid = manager.create(Bid, {
          amountInCents: dto.amountInCents,
          auction: { id: auctionId },
          bidder: { id: bidderId },
        });
        return manager.save(bid);
      },
    );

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

  async findBids(auctionId: string): Promise<BidResponseDto[]> {
    const exists = await this.auctionsRepository.existsBy({ id: auctionId });
    if (!exists) throw new NotFoundException('Auction not found');

    const bids = await this.bidsRepository.find({
      where: { auction: { id: auctionId } },
      relations: { bidder: true },
      order: { amountInCents: 'DESC' },
    });
    return bids.map((bid) => ({
      id: bid.id,
      amountInCents: bid.amountInCents,
      createdAt: bid.createdAt,
      bidder: { id: bid.bidder.id, username: bid.bidder.username },
    }));
  }

  async findMyBids(userId: string): Promise<MyBidResponseDto[]> {
    const bids = await this.bidsRepository.find({
      where: { bidder: { id: userId } },
      relations: { auction: { leadingBidder: true } },
      order: { amountInCents: 'DESC' },
    });

    const highestPerAuction = new Map<string, Bid>();
    for (const bid of bids) {
      if (!highestPerAuction.has(bid.auction.id)) {
        highestPerAuction.set(bid.auction.id, bid);
      }
    }

    const result: MyBidResponseDto[] = [];
    for (const bid of highestPerAuction.values()) {
      const open = bid.auction.endsAt.getTime() > Date.now();
      const leading = bid.auction.leadingBidder?.id === userId;

      let status: MyBidResponseDto['status'];
      if (open) {
        status = leading ? 'leading' : 'outbid';
      } else {
        status = leading ? 'won' : 'lost';
      }

      result.push({
        auctionId: bid.auction.id,
        title: bid.auction.title,
        myHighestBidInCents: bid.amountInCents,
        currentPriceInCents: bid.auction.currentPriceInCents,
        endsAt: bid.auction.endsAt,
        status,
      });
    }

    result.sort((a, b) => {
      const aOpen = a.status === 'leading' || a.status === 'outbid';
      const bOpen = b.status === 'leading' || b.status === 'outbid';
      if (aOpen !== bOpen) {
        return aOpen ? -1 : 1;
      }
      return aOpen
        ? a.endsAt.getTime() - b.endsAt.getTime()
        : b.endsAt.getTime() - a.endsAt.getTime();
    });
    return result;
  }

  private async findEditable(id: string, userId: string): Promise<Auction> {
    const auction = await this.auctionsRepository.findOne({
      where: { id },
      relations: { seller: true },
    });
    if (!auction) throw new NotFoundException('Auction not found');
    if (auction.seller.id !== userId) {
      throw new ForbiddenException('Only the seller can manage this auction');
    }
    if (auction.bidCount > 0) {
      throw new ConflictException('This auction already has bids');
    }
    return auction;
  }

  private toAuctionResponse(auction: Auction): AuctionResponseDto {
    const status = auction.endsAt.getTime() > Date.now() ? 'open' : 'closed';
    return {
      id: auction.id,
      title: auction.title,
      description: auction.description,
      startingPriceInCents: auction.startingPriceInCents,
      currentPriceInCents: auction.currentPriceInCents,
      bidCount: auction.bidCount,
      status,
      endsAt: auction.endsAt,
      createdAt: auction.createdAt,
      seller: { id: auction.seller.id, username: auction.seller.username },
      winner:
        status === 'closed' ? (auction.leadingBidder?.username ?? null) : null,
    };
  }
}
