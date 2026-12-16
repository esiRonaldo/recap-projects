export class MyBidResponseDto {
  auctionId: string;
  title: string;
  myHighestBidInCents: number;
  currentPriceInCents: number;
  endsAt: Date;
  status: 'leading' | 'outbid' | 'won' | 'lost';
}
