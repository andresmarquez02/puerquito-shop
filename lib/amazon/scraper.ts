import * as cheerio from 'cheerio';
import type { NormalizedProduct } from '@/types/db';

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:128.0) Gecko/20100101 Firefox/128.0',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:128.0) Gecko/20100101 Firefox/128.0',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.6 Safari/605.1.15',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36 Edg/130.0.0.0',
];

function buildHeaders(): Record<string, string> {
  const ua = USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)];
  return {
    'User-Agent': ua,
    'Accept-Language': 'en-US,en;q=0.9',
    Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Accept-Encoding': 'gzip, deflate, br',
    'Cache-Control': 'no-cache',
    Pragma: 'no-cache',
    'Sec-Fetch-Dest': 'document',
    'Sec-Fetch-Mode': 'navigate',
    'Sec-Fetch-Site': 'none',
    'Sec-Fetch-User': '?1',
    'Upgrade-Insecure-Requests': '1',
    // Pin session al marketplace US (idioma en-US, moneda USD, delivery a ZIP US).
    // Sin esto, Amazon puede redirigir/localizar según IP (ej. desde Venezuela a amazon.com.mx).
    Cookie: 'i18n-prefs=USD; lc-main=en_US; sp-cdn="L5Z9:US"; session-id=000-0000000-0000000',
  };
}

export class AmazonScrapeError extends Error {
  constructor(message: string, public status?: number) { super(message); }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchAmazon(url: string, maxAttempts = 3): Promise<string> {
  let lastStatus: number | undefined;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const res = await fetch(url, { headers: buildHeaders(), cache: 'no-store' });
    if (res.ok) {
      const html = await res.text();
      if (html.includes('api-services-support@amazon.com') || html.includes('Robot Check')) {
        if (attempt < maxAttempts) {
          await sleep(800 * attempt + Math.random() * 600);
          continue;
        }
        throw new AmazonScrapeError('Amazon bloqueó el scraping (CAPTCHA)');
      }
      return html;
    }
    lastStatus = res.status;
    // 503/429/5xx: reintentar con backoff. 404/410: abortar inmediato.
    if (res.status === 404 || res.status === 410) {
      throw new AmazonScrapeError(`Amazon respondió ${res.status}`, res.status);
    }
    if (attempt < maxAttempts) {
      await sleep(1000 * attempt + Math.random() * 800);
    }
  }
  throw new AmazonScrapeError(`Amazon respondió ${lastStatus} tras ${maxAttempts} intentos`, lastStatus);
}

export async function scrapeAmazonProduct(asin: string): Promise<NormalizedProduct> {
  const url = `https://www.amazon.com/dp/${asin}`;
  const html = await fetchAmazon(url);
  const $ = cheerio.load(html);

  const title = $('#productTitle').text().trim();
  const priceText =
    $('.a-price .a-offscreen').first().text() ||
    $('#priceblock_ourprice').text() ||
    $('#priceblock_dealprice').text();
  const price = parseFloat(priceText.replace(/[^0-9.]/g, '')) || 0;

  const images = new Set<string>();
  ['#landingImage', '#imgBlkFront'].forEach((sel) => {
    const src = $(sel).attr('data-old-hires') || $(sel).attr('src');
    if (src) images.add(src);
  });

  if (!title || price <= 0) throw new AmazonScrapeError('No se pudo extraer título/precio');

  return {
    id: `amazon_${asin}`,
    source: 'amazon',
    title,
    price_usd: price,
    images: Array.from(images),
    url,
    description: $('#feature-bullets ul').text().trim() || null,
    rating: parseFloat($('#acrPopover').attr('title') ?? '') || null,
    weight_g: null,
  };
}

export async function searchAmazonProducts(query: string, page = 1): Promise<NormalizedProduct[]> {
  const url = `https://www.amazon.com/s?k=${encodeURIComponent(query)}&page=${page}`;
  const html = await fetchAmazon(url);
  const $ = cheerio.load(html);
  const products: NormalizedProduct[] = [];

  $('[data-component-type="s-search-result"]').each((_, el) => {
    const asin = $(el).attr('data-asin');
    if (!asin) return;
    const title = $(el).find('h2 span').first().text().trim();
    const priceWhole = $(el).find('.a-price-whole').first().text().replace(',', '');
    const priceFraction = $(el).find('.a-price-fraction').first().text();
    const price = parseFloat(`${priceWhole}.${priceFraction}`) || 0;
    const image = $(el).find('.s-image').attr('src') || '';
    if (!title || price <= 0) return;
    products.push({
      id: `amazon_${asin}`,
      source: 'amazon',
      title,
      price_usd: price,
      images: [image].filter(Boolean),
      url: `https://www.amazon.com/dp/${asin}`,
      rating: parseFloat($(el).find('.a-icon-alt').first().text()) || null,
    });
  });

  return products;
}
