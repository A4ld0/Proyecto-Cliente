import { CatalogProduct } from '../../interfaces';

export type CatalogOrder = 'original' | 'price-asc' | 'price-desc' | 'name';

function normalizeCatalogText(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

export function searchCatalog(products: readonly CatalogProduct[], query: string): CatalogProduct[] {
  const words = normalizeCatalogText(query).split(/\s+/).filter(Boolean);
  return products.filter((product) => {
    const text = normalizeCatalogText([product.name, product.description, product.category, ...product.tags].join(' '));
    return words.every((word) => text.includes(word));
  });
}

export function catalogSuggestions(products: readonly CatalogProduct[], query: string): string[] {
  if (!query.trim()) return [];
  const seen = new Set<string>();
  return searchCatalog(products, query).filter((product) => {
    const key = normalizeCatalogText(product.name);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 5).map((product) => product.name);
}

export function sortCatalog(products: readonly CatalogProduct[], order: CatalogOrder): CatalogProduct[] {
  const result = [...products];
  switch (order) {
    case 'price-asc': return result.sort((a, b) => a.price_from - b.price_from);
    case 'price-desc': return result.sort((a, b) => b.price_from - a.price_from);
    case 'name': return result.sort((a, b) => a.name.localeCompare(b.name, 'es', { sensitivity: 'base', numeric: true }));
    default: return result;
  }
}

export function paginateCatalog(products: readonly CatalogProduct[], requestedPage: number) {
  const pageSize = 6;
  const pageCount = Math.max(1, Math.ceil(products.length / pageSize));
  const requested = Number.isFinite(requestedPage) ? Math.trunc(requestedPage) : 1;
  const page = Math.min(pageCount, Math.max(1, requested));
  return {
    items: products.slice((page - 1) * pageSize, page * pageSize),
    page,
    pageCount,
    total: products.length
  };
}
