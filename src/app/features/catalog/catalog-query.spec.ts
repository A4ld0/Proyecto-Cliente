import { product } from '../../../testing/fixtures';
import { CatalogProduct } from '../../interfaces';
import { catalogSuggestions, paginateCatalog, searchCatalog, sortCatalog } from './catalog-query.util';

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

describe('Páginas del catálogo', () => {
  const rows = Array.from({ length: 14 }, (_, index) => ({ ...product, id: String(index + 1) }));

  it.each([
    [1, ['1', '2', '3', '4', '5', '6']],
    [2, ['7', '8', '9', '10', '11', '12']],
    [3, ['13', '14']],
    [99, ['13', '14']],
    [0, ['1', '2', '3', '4', '5', '6']],
    [-2, ['1', '2', '3', '4', '5', '6']],
    [2.8, ['7', '8', '9', '10', '11', '12']],
    [Number.NaN, ['1', '2', '3', '4', '5', '6']],
    [Number.POSITIVE_INFINITY, ['1', '2', '3', '4', '5', '6']]
  ])('limita la página solicitada %s', (page, ids) => {
    const result = paginateCatalog(rows, page as number);
    expect(result.items.map((row) => row.id)).toEqual(ids);
    expect(result.total).toBe(14);
    expect(result.pageCount).toBe(3);
    expect(result.page).toBeGreaterThanOrEqual(1);
    expect(result.page).toBeLessThanOrEqual(3);
  });

  it('maneja catálogo vacío y límite exacto sin modificar el origen', () => {
    expect(paginateCatalog([], 5)).toEqual({ items: [], page: 1, pageCount: 1, total: 0 });
    const source = Object.freeze(rows.slice(0, 6));
    expect(paginateCatalog(source, 2)).toEqual({ items: source, page: 1, pageCount: 1, total: 6 });
    expect(source).toHaveLength(6);
  });
});

describe('Sugerencias de catálogo', () => {
  it.each([
    ['', []], ['   ', []], ['diseno', ['Soporte de sensor']],
    ['UTIL', ['Soporte de sensor']], ['organizador', ['Organizador']], ['ausente', []]
  ])('sugiere nombres al buscar %s', (query, names) => {
    expect(catalogSuggestions(products, query as string)).toEqual(names);
  });

  it('limita a cinco nombres y elimina duplicados con distintas tildes o mayúsculas', () => {
    const rows = Array.from({ length: 8 }, (_, index) => ({ ...product, name: `Modelo ${index + 1}` }));
    const source = Object.freeze([rows[0], { ...rows[0], name: 'MÓDELO 1' }, ...rows.slice(1)]);
    expect(catalogSuggestions(source, 'modelo')).toEqual(['Modelo 1', 'Modelo 2', 'Modelo 3', 'Modelo 4', 'Modelo 5']);
    expect(source).toHaveLength(9);
  });
});
