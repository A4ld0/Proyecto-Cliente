import { CatalogProduct } from '../../interfaces';

export function searchCatalog(products: readonly CatalogProduct[], query: string): CatalogProduct[] {
  const normalize = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const words = normalize(query).split(/\s+/).filter(Boolean);
  return products.filter((product) => {
    const text = normalize([product.name, product.description, product.category, ...product.tags].join(' '));
    return words.every((word) => text.includes(word));
  });
}
