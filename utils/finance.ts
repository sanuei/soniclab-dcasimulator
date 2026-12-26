import { AssetType, PriceData, SimulationResult, Frequency } from '../types';

// 周一为一周的开始；1970-01-01 是周四，所以偏移 3 天
const weekOf = (date: string) => Math.floor((Date.parse(date) / 86400000 + 3) / 7);

const yearsBefore = (date: string, years: number) =>
  `${Number(date.slice(0, 4)) - years}${date.slice(4)}`;

export const calculateDCA = (
  data: PriceData,
  asset: AssetType,
  investmentAmount: number,
  years: number,
  frequency: Frequency
): SimulationResult => {
  const windowStart = yearsBefore(data.dates[data.dates.length - 1], years);
  const from = data.dates.findIndex(date => date >= windowStart);
  const prices = data.prices[asset];

  let price: number | null = null;
  let startDate: string | null = null;
  let totalShares = 0;
  let totalInvested = 0;
  let maxPortfolioValue = 0;
  let maxDrawdown = 0;
  let lastPeriod: string | number | null = null;

  const history = data.dates.slice(from).map((date, i) => {
    // 休市日沿用上一个价格；还没上市就不买
    price = prices[from + i] ?? price;
    if (price !== null) {
      // 每个新的周或月，在第一个有价格的日子买入
      const period = frequency === Frequency.WEEKLY ? weekOf(date) : date.slice(0, 7);
      if (period !== lastPeriod) {
        lastPeriod = period;
        startDate ??= date;
        totalShares += investmentAmount / price;
        totalInvested += investmentAmount;
      }
    }

    const portfolioValue = price === null ? 0 : totalShares * price;
    maxPortfolioValue = Math.max(maxPortfolioValue, portfolioValue);
    if (maxPortfolioValue > 0) {
      maxDrawdown = Math.max(maxDrawdown, (maxPortfolioValue - portfolioValue) / maxPortfolioValue);
    }

    return { date, portfolioValue, invested: totalInvested };
  });

  const totalValue = history[history.length - 1].portfolioValue;
  const gain = totalInvested > 0 ? totalValue / totalInvested : 1;

  return {
    asset,
    startDate,
    totalInvested,
    totalValue,
    totalShares,
    roi: (gain - 1) * 100,
    cagr: (Math.pow(gain, 1 / years) - 1) * 100,
    maxDrawdown: maxDrawdown * 100,
    history,
  };
};
