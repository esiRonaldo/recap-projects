export class MyBidResponseDto {
  auctionId: string;
  title: string;
  myHighestBidInCents: number;
  status: 'leading' | 'outbid' | 'won' | 'lost';
}
