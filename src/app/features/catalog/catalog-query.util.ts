import { CatalogProduct } from '../../interfaces';

export type CatalogOrder = 'original' | 'price-asc' | 'price-desc' | 'name';

export function searchCatalog(products: readonly CatalogProduct[], query: string): CatalogProduct[] {
  const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return products.filter((product) => {
    const text = normalize([product.name, product.description, product.category, ...product.tags].join(' '));
    return words.every((word) => text.includes(word));
  });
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
