import { signal } from '@angular/core';
import { of } from 'rxjs';
import { mount, product } from '../../../testing/fixtures';
import { AuthService, CatalogService } from '../../core/services';
import { CatalogProduct } from '../../interfaces';
import { CatalogPageComponent } from './pages/catalog-page/catalog-page.component';

const products: CatalogProduct[] = Array.from({ length: 10 }, (_, index) => ({
  ...product,
  id: `row-${index + 1}`,
  name: `Soporte ${index + 1}`,
  description: 'Útil para oficina',
  price_from: (index + 1) * 10,
  materials: [index === 8 ? 'Resina' : 'PLA'],
  colors: [index === 9 ? 'Blanco' : 'Negro']
}));

async function open() {
  const fixture = await mount(CatalogPageComponent, [
    { provide: AuthService, useValue: { isAuthenticated: signal(false) } },
    { provide: CatalogService, useValue: { list: () => of(products) } }
  ]);
  return { fixture, page: fixture.componentInstance };
}

describe('Flujo de búsqueda del catálogo', () => {
  it('conserva el orden original y presenta seis productos en la primera página', async () => {
    const { page } = await open();
    expect(page.resultPage()).toMatchObject({ page: 1, pageCount: 2, total: 10 });
    expect(page.resultPage().items.map((row) => row.id)).toEqual(['row-1', 'row-2', 'row-3', 'row-4', 'row-5', 'row-6']);
    expect(page.activeFilterCount()).toBe(0);
  });

  it('combina búsqueda normalizada, orden y filtros antes de paginar', async () => {
    const { page } = await open();
    page.updateSearch('  SOPORTE   util  ');
    page.updateSort('price-desc');
    page.updateMaterial('PLA');
    page.updateColor('Negro');
    page.updateMaxPrice('70');
    expect(page.filteredProducts().map((row) => row.id)).toEqual(['row-7', 'row-6', 'row-5', 'row-4', 'row-3', 'row-2', 'row-1']);
    expect(page.activeFilterCount()).toBe(5);
    expect(page.resultPage()).toMatchObject({ page: 1, pageCount: 2, total: 7 });
    page.goToPage(2);
    expect(page.resultPage().items.map((row) => row.id)).toEqual(['row-1']);
    expect(page.products()).toEqual(products);
  });

  it('representa una búsqueda sin coincidencias sin páginas inexistentes', async () => {
    const { page } = await open();
    page.updateSearch('inexistente');
    page.goToPage(99);
    expect(page.resultPage()).toEqual({ items: [], page: 1, pageCount: 1, total: 0 });
    expect(page.activeFilterCount()).toBe(1);
    page.updateSearch('   ');
    page.updateSort('original');
    expect(page.activeFilterCount()).toBe(0);
  });

  const changes: [string, (page: CatalogPageComponent) => void][] = [
    ['texto', (page) => page.updateSearch('soporte')],
    ['orden', (page) => page.updateSort('price-asc')],
    ['material', (page) => page.updateMaterial('PLA')],
    ['color', (page) => page.updateColor('Negro')],
    ['precio', (page) => page.updateMaxPrice('90')],
    ['quitar precio', (page) => page.clearPriceFilter()]
  ];

  it.each(changes)('vuelve a la primera página al cambiar %s', async (_name, change) => {
    const { page } = await open();
    page.updateMaxPrice('100');
    page.goToPage(2);
    expect(page.resultPage().page).toBe(2);
    change(page);
    expect(page.currentPage()).toBe(1);
    expect(page.resultPage().page).toBe(1);
  });
});
