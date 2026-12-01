import { expect, type Page } from '@playwright/test';

export class CatalogPage {
  constructor(readonly page: Page) {}

  get cart() { return this.page.locator('[aria-label="Carrito de cotizacion"]'); }

  product(name: string) {
    return this.page.getByRole('article')
      .filter({ has: this.page.getByRole('heading', { name, exact: true }) })
      .filter({ has: this.page.getByRole('button', { name: 'Agregar al carrito', exact: true }) });
  }

  async open() {
    await this.page.goto('/catalogo');
    await expect(this.product('Organizador de escritorio')).toBeVisible();
  }

  async choose(material: string, color: string) {
    await this.open();
    await this.page.getByRole('combobox', { name: 'Material', exact: true }).selectOption(material);
    await this.page.getByRole('combobox', { name: 'Color', exact: true }).selectOption(color);
  }

  async add(name: string) {
    await this.product(name).getByRole('button', { name: 'Agregar al carrito', exact: true }).click();
  }

  async quote() {
    await this.cart.getByRole('button', { name: 'Cotizar', exact: true }).click();
    await expect(this.page).toHaveURL(/\/client\/requests\?source=cart$/);
  }

  async setMaxPrice(price: number) {
    const slider = this.page.getByRole('slider', { name: /Precio maximo/ });
    await slider.press('Home');
    for (let value = 50; value < price; value += 10) await slider.press('ArrowRight');
  }

  async expectNoProducts() {
    await expect(this.page.getByRole('heading', { name: 'No hay productos con esos filtros', exact: true })).toBeVisible();
    await expect(this.product('Organizador de escritorio')).toHaveCount(0);
  }

  async resetFilters() {
    await this.page.getByRole('button', { name: 'Restablecer filtros', exact: true }).click();
    await expect(this.product('Organizador de escritorio')).toBeVisible();
  }

  async expectCart(quantity: number, total: number, material: string, color: string) {
    await expect(this.cart.locator('.cart-badge')).toHaveText(String(quantity));
    await expect(this.cart.getByText(`${quantity} x ${material} / ${color}`, { exact: true })).toBeVisible();
    await expect(this.cart.getByText(`Desde $${total} MXN`, { exact: true })).toBeVisible();
  }

  async clearCart() {
    await this.cart.getByRole('button', { name: 'Vaciar', exact: true }).click();
  }

  async expectEmptyCart() {
    await expect(this.cart.locator('.cart-badge')).toHaveText('0');
    await expect(this.cart.getByText('Tu carrito esta vacio. Agrega productos para solicitar una cotizacion.', { exact: true })).toBeVisible();
  }

  async search(query: string) {
    await this.page.getByLabel('Buscar productos', { exact: true }).fill(query);
  }

  async sort(order: string) {
    await this.page.getByRole('combobox', { name: 'Ordenar por', exact: true }).selectOption(order);
  }

  async nextPage() {
    await this.page.getByRole('button', { name: 'Página siguiente', exact: true }).click();
  }

  async filterCategoryAndPrice(category: string, min: number, max: number) {
    await this.page.getByRole('combobox', { name: 'Categoría', exact: true }).selectOption(category);
    await this.page.getByRole('spinbutton', { name: 'Precio mínimo', exact: true }).fill(String(min));
    await this.setMaxPrice(max);
  }

  async clearFilters() {
    await this.page.getByRole('button', { name: 'Limpiar', exact: true }).click();
  }

  async expectResults(total: number, visible: number, current: number, pages: number) {
    await expect(this.page.locator('.results-bar p')).toHaveText(`${total} resultados disponibles`);
    await expect(this.page.locator('.product-card')).toHaveCount(visible);
    const nav = this.page.getByRole('navigation', { name: 'Paginación del catálogo', exact: true });
    await expect(nav).toContainText(`Página ${current} de ${pages}`);
    await expect(nav.getByRole('button', { name: 'Página anterior', exact: true })).toHaveJSProperty('disabled', current === 1);
    await expect(nav.getByRole('button', { name: 'Página siguiente', exact: true })).toHaveJSProperty('disabled', current === pages);
  }

  async expectFirst(name: string) {
    await expect(this.page.locator('.product-card h2').first()).toHaveText(name);
  }

  async expectSuggestions(names: string[]) {
    await expect(this.page.locator('#catalog-suggestions option')).toHaveCount(names.length);
    const values = await this.page.locator('#catalog-suggestions option').evaluateAll(
      (options) => options.map((option) => (option as HTMLOptionElement).value)
    );
    expect(values).toEqual(names);
  }

  async expectDefaultFilters() {
    await expect(this.page.getByLabel('Buscar productos', { exact: true })).toHaveValue('');
    await expect(this.page.getByRole('combobox', { name: 'Ordenar por', exact: true })).toHaveValue('original');
    await expect(this.page.getByRole('combobox', { name: 'Categoría', exact: true })).toHaveValue('Todas');
    await expect(this.page.getByRole('spinbutton', { name: 'Precio mínimo', exact: true })).toHaveValue('0');
    await expect(this.page.getByRole('button', { name: 'Limpiar', exact: true })).toHaveCount(0);
  }
}
