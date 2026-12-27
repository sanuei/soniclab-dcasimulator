export enum AssetType {
  // Crypto
  BTC = 'BTC',
  ETH = 'ETH',
  SOL = 'SOL',
  BNB = 'BNB',
  XRP = 'XRP',
  ADA = 'ADA',
  DOGE = 'DOGE',
  
  // Indices
  SP500 = 'SP500',
  NASDAQ = 'NASDAQ',
  CSI300 = 'CSI300',
  HSI = 'HSI',
  NIKKEI = 'NIKKEI',
  
  // US Stocks (Tech Giants)
  AAPL = 'AAPL',
  MSFT = 'MSFT',
  GOOGL = 'GOOGL',
  AMZN = 'AMZN',
  META = 'META',
  NVDA = 'NVDA',
  TSLA = 'TSLA',
  NFLX = 'NFLX',
  AMD = 'AMD',
  INTC = 'INTC',
  V = 'V',
  JNJ = 'JNJ',
  PFE = 'PFE',
  PG = 'PG',

  // Commodities
  GOLD = 'GOLD',
  SILVER = 'SILVER',
  OIL = 'OIL',
}

export enum Frequency {
  WEEKLY = 'weekly',
  MONTHLY = 'monthly',
}

export enum Language {
  ZH_HANT = 'zh_Hant',
  ZH_HANS = 'zh_Hans',
  EN = 'en',
}

// public/data/prices.json，由 scripts/update-data.mjs 生成
export interface PriceData {
  dates: string[]; // YYYY-MM-DD，升序
  prices: Record<AssetType, (number | null)[]>; // 与 dates 一一对应，上市前为 null
}

export interface SimulationResult {
  asset: AssetType;
  startDate: string | null; // 第一次买入的日期
  totalInvested: number;
  totalValue: number;
  totalShares: number;
  roi: number; // Percentage
  cagr: number; // Percentage
  maxDrawdown: number; // Percentage
  history: {
    date: string;
    portfolioValue: number;
    invested: number;
  }[];
}
