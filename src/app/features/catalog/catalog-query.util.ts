import { CatalogProduct } from '../../interfaces';

export function searchCatalog(products: readonly CatalogProduct[], query: string): CatalogProduct[] {
  const text = query.toLowerCase().trim();
  return products.filter((product) => `${product.name} ${product.description}`.toLowerCase().includes(text));
}
