import type { Repository } from 'typeorm';
import { AuctionsService } from './auctions.service.js';
import type { Auction } from './auction.entity.js';
import type { Bid } from './bid.entity.js';

const HOUR = 60 * 60 * 1000;
const ME = 'me';

function bid(
  auctionId: string,
  amountInCents: number,
  endsInMs: number,
  leaderId: string,
): Bid {
  return {
    amountInCents,
    auction: {
      id: auctionId,
      title: auctionId,
      currentPriceInCents: 9000,
      endsAt: new Date(Date.now() + endsInMs),
      leadingBidder: { id: leaderId },
    },
  } as unknown as Bid;
}

// The repository returns bids sorted by amount, highest first, like the real query.
function serviceWith(bids: Bid[]): AuctionsService {
  const bidsRepository = { find: async () => bids };
  return new AuctionsService(
    {} as Repository<Auction>,
    bidsRepository as unknown as Repository<Bid>,
  );
}

describe('AuctionsService.findMyBids', () => {
  it('keeps only the highest bid per auction', async () => {
    const service = serviceWith([
      bid('c64', 5000, HOUR, ME),
      bid('c64', 3000, HOUR, ME),
    ]);

    const result = await service.findMyBids(ME);

    expect(result).toHaveLength(1);
    expect(result[0].myHighestBidInCents).toBe(5000);
  });

  it('derives the status from the leader and the end', async () => {
    const service = serviceWith([
      bid('leading', 4000, HOUR, ME),
      bid('outbid', 3000, HOUR, 'someone-else'),
      bid('won', 2000, -HOUR, ME),
      bid('lost', 1000, -HOUR, 'someone-else'),
    ]);

    const result = await service.findMyBids(ME);

    expect(result.map((entry) => [entry.auctionId, entry.status])).toEqual([
      ['leading', 'leading'],
      ['outbid', 'outbid'],
      ['won', 'won'],
      ['lost', 'lost'],
    ]);
  });

  it('lists open auctions first, ending soonest first, then ended ones, most recent first', async () => {
    const service = serviceWith([
      bid('ended-long-ago', 5000, -2 * HOUR, ME),
      bid('ends-later', 4000, 2 * HOUR, ME),
      bid('ended-recently', 3000, -HOUR, ME),
      bid('ends-soon', 2000, HOUR, ME),
    ]);

    const result = await service.findMyBids(ME);

    expect(result.map((entry) => entry.auctionId)).toEqual([
      'ends-soon',
      'ends-later',
      'ended-recently',
      'ended-long-ago',
    ]);
  });
});
