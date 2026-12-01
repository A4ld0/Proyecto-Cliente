import { product } from '../../../testing/fixtures';
import { CatalogProduct } from '../../interfaces';
import { searchCatalog, sortCatalog } from './catalog-query.util';

const products: CatalogProduct[] = [
  { ...product, id: 'sensor', name: 'Soporte de sensor', description: 'Pieza de oficina', category: 'Diseño', tags: ['Regalo útil'], price_from: 120 },
  { ...product, id: 'mesa', name: 'Organizador', description: 'Mesa para libros', category: 'Hogar', tags: ['Escritorio'], price_from: 80 }
];

describe('Búsqueda de catálogo', () => {
  it.each([
    ['', ['sensor', 'mesa']],
    ['SOPORTE', ['sensor']],
    ['oficina', ['sensor']],
    ['sin coincidencias', []]
  ])('busca %s por nombre o descripción', (query, ids) => {
    expect(searchCatalog(products, query as string).map((row) => row.id)).toEqual(ids);
  });

  it.each([
    ['  soporte    OFICINA  ', ['sensor']],
    ['diseno regalo', ['sensor']],
    ['UTIL', ['sensor']],
    ['mesa hogar', ['mesa']],
    ['soporte hogar', []],
    ['   ', ['sensor', 'mesa']]
  ])('normaliza y combina todas las palabras de %s', (query, ids) => {
    expect(searchCatalog(products, query as string).map((row) => row.id)).toEqual(ids);
  });
});

describe('Orden del catálogo', () => {
  it.each([
    ['original', ['sensor', 'mesa']],
    ['price-asc', ['mesa', 'sensor']],
    ['price-desc', ['sensor', 'mesa']],
    ['name', ['mesa', 'sensor']]
  ] as const)('ordena por %s', (order, ids) => {
    expect(sortCatalog(products, order).map((row) => row.id)).toEqual(ids);
  });

  it('conserva el arreglo recibido y el orden de los empates', () => {
    const tied = { ...products[1], id: 'empate' };
    const source = Object.freeze([products[0], products[1], tied]);
    for (const order of ['original', 'price-asc', 'price-desc', 'name'] as const) {
      const result = sortCatalog(source, order);
      expect(result).not.toBe(source);
      expect(result.filter((row) => row.price_from === 80).map((row) => row.id)).toEqual(['mesa', 'empate']);
      expect(source.map((row) => row.id)).toEqual(['sensor', 'mesa', 'empate']);
    }
  });

  it.each(['original', 'price-asc', 'price-desc', 'name'] as const)('acepta catálogo vacío con %s', (order) => {
    expect(sortCatalog([], order)).toEqual([]);
  });
});
