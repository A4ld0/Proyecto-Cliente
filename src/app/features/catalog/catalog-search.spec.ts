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
  category: index === 8 ? 'Especiales' : 'Hogar',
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

  it('ofrece controles etiquetados que buscan, ordenan y recorren las páginas', async () => {
    const { fixture } = await open();
    const element: HTMLElement = fixture.nativeElement;
    const search = element.querySelector<HTMLInputElement>('input[type="search"]');
    expect(search).not.toBeNull();
    expect(search!.labels![0].textContent).toContain('Buscar productos');
    search!.value = '  OFICINA  ';
    search!.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const order = element.querySelector<HTMLSelectElement>('#catalog-order')!;
    expect(order.labels![0].textContent).toContain('Ordenar por');
    order.value = 'price-desc';
    order.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(element.querySelectorAll('.product-card')).toHaveLength(6);
    expect(element.querySelector('.product-card h2')!.textContent).toContain('Soporte 10');

    const nav = element.querySelector('nav[aria-label="Paginación del catálogo"]')!;
    const previous = nav.querySelector<HTMLButtonElement>('[aria-label="Página anterior"]')!;
    const next = nav.querySelector<HTMLButtonElement>('[aria-label="Página siguiente"]')!;
    expect(previous.disabled).toBe(true);
    expect(next.disabled).toBe(false);
    expect(nav.textContent).toContain('Página 1 de 2');
    next.click();
    fixture.detectChanges();
    expect(nav.textContent).toContain('Página 2 de 2');
    expect(element.querySelectorAll('.product-card')).toHaveLength(4);
    expect(element.querySelector('.product-card h2')!.textContent).toContain('Soporte 4');
    expect(previous.disabled).toBe(false);
    expect(next.disabled).toBe(true);
    previous.click();
    fixture.detectChanges();
    expect(nav.textContent).toContain('Página 1 de 2');
  });

  it('anuncia el contador y muestra el estado vacío al buscar un texto ausente', async () => {
    const { fixture } = await open();
    const element: HTMLElement = fixture.nativeElement;
    const search = element.querySelector<HTMLInputElement>('input[type="search"]');
    expect(search).not.toBeNull();
    search!.value = 'texto sin coincidencias';
    search!.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(element.querySelector('.results-bar [aria-live="polite"]')!.textContent).toContain('0 resultados');
    expect(element.querySelectorAll('.product-card')).toHaveLength(0);
    expect(element.querySelector('.empty-catalog')!.textContent).toContain('No hay productos con esos filtros');
    expect(element.querySelector('nav[aria-label="Paginación del catálogo"]')).toBeNull();
  });

  it('restablece búsqueda, orden, página y todos los filtros', async () => {
    const { page } = await open();
    page.updateSearch('soporte');
    page.updateSort('price-desc');
    page.updateMaterial('PLA');
    page.updateColor('Negro');
    page.updateMaxPrice('100');
    page.goToPage(2);
    expect(page.resultPage().page).toBe(2);
    page.clearFilters();
    expect(page.searchQuery()).toBe('');
    expect(page.sortOrder()).toBe('original');
    expect(page.selectedMaterial()).toBe('Todos');
    expect(page.selectedColor()).toBe('Todos');
    expect(page.isPriceFilterEnabled()).toBe(false);
    expect(page.maxPrice()).toBeNull();
    expect(page.currentPage()).toBe(1);
    expect(page.activeFilterCount()).toBe(0);
    expect(page.resultPage()).toMatchObject({ page: 1, pageCount: 2, total: 10 });
    expect(page.resultPage().items[0].id).toBe('row-1');
  });

  it('recupera los productos y limpia los controles desde el estado vacío', async () => {
    const { fixture, page } = await open();
    page.updateSort('name');
    page.updateSearch('inexistente');
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    element.querySelector<HTMLButtonElement>('.empty-catalog button')!.click();
    fixture.detectChanges();
    expect(element.querySelectorAll('.product-card')).toHaveLength(6);
    expect(element.querySelector<HTMLInputElement>('input[type="search"]')!.value).toBe('');
    expect(element.querySelector<HTMLSelectElement>('#catalog-order')!.value).toBe('original');
    expect(element.querySelector('.clear-button')).toBeNull();
  });

  it('combina categoría y rango inclusivo de precios y reinicia la página', async () => {
    const { page } = await open();
    expect(page.categoryOptions()).toEqual(['Todas', 'Especiales', 'Hogar']);
    page.goToPage(2);
    page.updateCategory('Hogar');
    expect(page.currentPage()).toBe(1);
    expect(page.activeFilterCount()).toBe(1);
    page.updateSearch('util oficina');
    page.updateSort('price-desc');
    page.updateMaxPrice('70');
    page.updateMinPrice('30');
    expect(page.filteredProducts().map((row) => row.id)).toEqual(['row-7', 'row-6', 'row-5', 'row-4', 'row-3']);
    page.updateCategory('Especiales');
    expect(page.resultPage().total).toBe(0);
    page.clearFilters();
    expect(page.selectedCategory()).toBe('Todas');
    expect(page.minPrice()).toBeNull();
    expect(page.activeFilterCount()).toBe(0);
    expect(page.resultPage().total).toBe(10);
  });

  it.each([['-10', 0], ['abc', null], ['Infinity', null], ['20', 20], ['200', 100]])(
    'limita el precio mínimo %s a %s', async (input, expected) => {
      const { page } = await open();
      page.updateMaxPrice('100');
      page.goToPage(2);
      page.updateMinPrice(input as string);
      expect(page.minPrice()).toBe(expected);
      expect(page.currentPage()).toBe(1);
    }
  );

  it('ajusta el mínimo cuando baja el máximo y restablece ambos límites', async () => {
    const { page } = await open();
    page.updateMinPrice('80');
    page.updateMaxPrice('40');
    expect(page.minPrice()).toBe(40);
    expect(page.filteredProducts().map((row) => row.id)).toEqual(['row-4']);
    page.clearPriceFilter();
    expect(page.minPrice()).toBeNull();
    expect(page.maxPrice()).toBeNull();
    expect(page.filteredProducts()).toHaveLength(10);
  });

  it('conecta los controles etiquetados de categoría y precio mínimo', async () => {
    const { fixture } = await open();
    const element: HTMLElement = fixture.nativeElement;
    const category = element.querySelector<HTMLSelectElement>('#catalog-category');
    expect(category).not.toBeNull();
    expect(category!.labels![0].textContent).toContain('Categoría');
    category!.value = 'Especiales';
    category!.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(element.querySelectorAll('.product-card')).toHaveLength(1);
    const min = element.querySelector<HTMLInputElement>('#catalog-min-price')!;
    expect(min.labels![0].textContent).toContain('Precio mínimo');
    min.value = '100';
    min.dispatchEvent(new Event('change'));
    fixture.detectChanges();
    expect(element.querySelectorAll('.product-card')).toHaveLength(0);
  });

  it('sugiere únicamente productos que cumplen los filtros vigentes', async () => {
    const { page } = await open();
    expect(page.searchSuggestions()).toEqual([]);
    page.updateSearch('soporte');
    expect(page.searchSuggestions()).toEqual(['Soporte 1', 'Soporte 2', 'Soporte 3', 'Soporte 4', 'Soporte 5']);
    page.updateCategory('Especiales');
    expect(page.searchSuggestions()).toEqual(['Soporte 9']);
    page.updateMinPrice('100');
    expect(page.searchSuggestions()).toEqual([]);
    page.clearFilters();
    expect(page.searchSuggestions()).toEqual([]);
  });

  it('mantiene los productos de más de 300 pesos al aplicar solo el mínimo', async () => {
    const { page } = await open();
    page.products.set([...products, { ...product, id: 'expensive', price_from: 350 }]);

    page.updateMinPrice('100');

    expect(page.filteredProducts().map((row) => row.id)).toEqual(['row-10', 'expensive']);
  });

  it('permite quitar un límite de precio sin cambiar el otro', async () => {
    const { page } = await open();
    page.updateMinPrice('30');
    page.updateMaxPrice('75.50');
    expect(page.filteredProducts().map((row) => row.id)).toEqual(['row-3', 'row-4', 'row-5', 'row-6', 'row-7']);

    page.updateMinPrice('');
    expect(page.minPrice()).toBeNull();
    expect(page.maxPrice()).toBe(75.5);
    expect(page.filteredProducts()).toHaveLength(7);

    page.updateMinPrice('30');
    page.updateMaxPrice('');
    expect(page.minPrice()).toBe(30);
    expect(page.maxPrice()).toBeNull();
    expect(page.filteredProducts()).toHaveLength(8);
  });

  it('permite elegir una sugerencia visible que coincide por descripción', async () => {
    const { fixture, page } = await open();
    page.updateSearch('oficina');
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const suggestion = [...element.querySelectorAll<HTMLButtonElement>('button')]
      .find((button) => button.textContent?.trim() === 'Soporte 3');
    expect(suggestion).toBeDefined();

    suggestion!.click();
    fixture.detectChanges();

    expect(element.querySelector<HTMLInputElement>('input[type="search"]')!.value).toBe('Soporte 3');
    expect(page.filteredProducts().map((row) => row.id)).toEqual(['row-3']);
  });

  it('oculta la lista tras seleccionar una sugerencia y la vuelve a abrir al escribir', async () => {
    const { fixture, page } = await open();
    page.updateSearch('sop');
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    const search = element.querySelector<HTMLInputElement>('input[type="search"]')!;
    const buttons = [...element.querySelectorAll<HTMLButtonElement>('.catalog-suggestions button')];
    expect(buttons.map((button) => button.textContent?.trim()))
      .toEqual(['Soporte 1', 'Soporte 2', 'Soporte 3', 'Soporte 4', 'Soporte 5']);
    buttons[1].click();
    fixture.detectChanges();
    expect(search.value).toBe('Soporte 2');
    expect(element.querySelector('.catalog-suggestions')).toBeNull();

    search.value = 'sop';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(element.querySelectorAll('.catalog-suggestions button')).toHaveLength(5);
  });
});
