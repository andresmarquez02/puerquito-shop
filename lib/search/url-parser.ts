export type InputKind = 'keyword' | 'amazon_url' | 'amazon_foreign_url';

// Sólo aceptamos amazon.com (US). Otros marketplaces (amazon.es, .com.mx, .co.uk, etc.)
// se rechazan porque el ASIN puede no existir en el catálogo US o dar datos distintos.
const AMAZON_US_HOST = /(?:^|\/\/)(?:www\.)?amazon\.com\//i;
const AMAZON_FOREIGN_HOST = /(?:^|\/\/)(?:www\.)?amazon\.(?!com\/)[a-z.]+\//i;

export function detectInputType(raw: string): { type: InputKind; value: string } {
  const input = raw.trim();

  const isAmazonUrl = /amazon\.[a-z.]+\//i.test(input);
  if (isAmazonUrl) {
    if (AMAZON_FOREIGN_HOST.test(input) && !AMAZON_US_HOST.test(input)) {
      return { type: 'amazon_foreign_url', value: input };
    }
    const asinPatterns = [
      /\/dp\/([A-Z0-9]{10})/i,
      /\/gp\/product\/([A-Z0-9]{10})/i,
      /\/([A-Z0-9]{10})(?:[\/?]|$)/i,
    ];
    for (const p of asinPatterns) {
      const m = input.match(p);
      if (m) return { type: 'amazon_url', value: m[1] };
    }
  }

  return { type: 'keyword', value: input };
}
