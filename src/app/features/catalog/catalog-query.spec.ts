import { product } from '../../../testing/fixtures';
import { CatalogProduct } from '../../interfaces';
import { searchCatalog } from './catalog-query.util';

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
