// 从 Yahoo Finance 重新下载 src/assets.json 里所有资产最近 15 年的日线，写入 public/data/prices.json。
// 任何一个资产缺数据就报错退出，不会覆盖旧文件。
import { readFileSync, writeFileSync } from 'node:fs';

const YEARS = 15;
const MAX_STALE_DAYS = 14;
const DAY = 86400;
const OUT = new URL('../public/data/prices.json', import.meta.url);

const assets = JSON.parse(readFileSync(new URL('../src/assets.json', import.meta.url), 'utf8'));
const old = JSON.parse(readFileSync(OUT, 'utf8'));

const now = Math.floor(Date.now() / 1000);
const isoDate = seconds => new Date(seconds * 1000).toISOString().slice(0, 10);
const today = isoDate(now);
const firstDay = isoDate(now - (YEARS * 365.25 + 10) * DAY);
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function fetchJson(url) {
  for (let attempt = 1; ; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (res.ok) return res.json();
    if (attempt === 5) throw new Error(`HTTP ${res.status}`);
    await sleep(attempt * 5000);
  }
}

async function download({ symbol, yahoo }) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(yahoo)}` +
    `?period1=${Date.parse(firstDay) / 1000}&period2=${now}&interval=1d`;
  const result = (await fetchJson(url)).chart.result[0];
  const closes = result.indicators.adjclose?.[0].adjclose ?? result.indicators.quote[0].close;
  // sv-SE 的日期格式就是 YYYY-MM-DD；用交易所当地时区，避免日期差一天
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone: result.meta.exchangeTimezoneName });

  const series = new Map();
  result.timestamp.forEach((time, i) => {
    const date = day.format(time * 1000);
    // 当天的价格还没收盘，不要；原油 2020-04-20 收盘价为负，没法买入，也跳过
    if (closes[i] > 0 && date < today) series.set(date, Number(closes[i].toPrecision(6)));
  });

  const dates = [...series.keys()].sort();
  if (!dates.length) throw new Error('没有数据');
  // 新增的资产没有旧数据可比，跳过这项检查
  const oldFirst = old.dates[old.prices[symbol]?.findIndex(price => price !== null)] ?? dates[0];
  const expectedFirst = oldFirst > firstDay ? oldFirst : firstDay;
  if (Date.parse(dates[0]) > Date.parse(expectedFirst) + MAX_STALE_DAYS * DAY * 1000) {
    throw new Error(`历史不完整：应从 ${expectedFirst} 开始，实际 ${dates[0]}`);
  }
  if (Date.parse(dates[dates.length - 1]) < (now - MAX_STALE_DAYS * DAY) * 1000) {
    throw new Error(`数据太旧：只到 ${dates[dates.length - 1]}`);
  }
  const years = (Date.parse(dates[dates.length - 1]) - Date.parse(dates[0])) / (365.25 * DAY * 1000);
  if (dates.length < years * 230) throw new Error(`缺失太多：${years.toFixed(1)} 年只有 ${dates.length} 天`);

  console.log(`${symbol}: ${dates.length} 天，${dates[0]} 至 ${dates[dates.length - 1]}`);
  return series;
}

const downloaded = {};
for (const asset of assets) {
  try {
    downloaded[asset.symbol] = await download(asset);
  } catch (error) {
    throw new Error(`${asset.symbol} (${asset.yahoo}) 下载失败，保留旧数据`, { cause: error });
  }
  await sleep(500);
}

const dates = [...new Set(Object.values(downloaded).flatMap(series => [...series.keys()]))].sort();
const prices = {};
for (const { symbol } of assets) {
  let last = null; // 休市日沿用上一个价格
  prices[symbol] = dates.map(date => (last = downloaded[symbol].get(date) ?? last));
}

writeFileSync(OUT, JSON.stringify({ dates, prices }));
console.log(`已写入 ${dates.length} 天，截至 ${dates[dates.length - 1]}`);
