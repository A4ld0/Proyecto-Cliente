import { ChangeDetectionStrategy, Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { AuthService, CartService, CatalogService } from '../../../../core/services';
import { CatalogProduct } from '../../../../interfaces';
import { CatalogOrder, catalogSuggestions, paginateCatalog, searchCatalog, sortCatalog } from '../../catalog-query.util';

interface CatalogMaterial {
  name: string;
  description: string;
  bestFor: string;
  finish: string;
}

@Component({
  selector: 'app-catalog-page',
  imports: [RouterLink],
  templateUrl: './catalog-page.component.html',
  styleUrl: './catalog-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class CatalogPageComponent implements OnDestroy {
  private readonly cartMessageDelay = 2600;
  private cartMessageTimeoutId: ReturnType<typeof setTimeout> | null = null;
  private readonly authService = inject(AuthService);
  private readonly cartService = inject(CartService);
  private readonly catalogService = inject(CatalogService);
  private readonly router = inject(Router);

  readonly isAuthenticated = this.authService.isAuthenticated;
  readonly cartItems = this.cartService.items;
  readonly cartItemCount = this.cartService.itemCount;
  readonly cartEstimatedTotal = this.cartService.estimatedTotal;

  readonly products = signal<CatalogProduct[]>([]);
  readonly isLoadingProducts = signal(true);

  readonly fallbackProducts: CatalogProduct[] = [
    {
      id: 'fallback-figures',
      name: 'Figuras coleccionables',
      category: 'Miniaturas',
      description: 'Piezas con alto detalle para pintura, exhibicion o regalos personalizados.',
      image_url: 'assets/landing/hero-model.png',
      materials: ['Resina', 'PLA'],
      colors: ['Gris', 'Negro', 'Blanco'],
      price_from: 280,
      delivery: '5 a 7 dias',
      tags: ['Alto detalle', 'Base incluida', 'Acabado fino'],
      is_active: true
    },
    {
      id: 'fallback-prototypes',
      name: 'Prototipos funcionales',
      category: 'Producto',
      description: 'Modelos resistentes para validar forma, escala, ensamble y ergonomia.',
      image_url: 'assets/landing/prototype.png',
      materials: ['PLA', 'PETG', 'ABS'],
      colors: ['Negro', 'Blanco', 'Azul'],
      price_from: 180,
      delivery: '2 a 4 dias',
      tags: ['Iteracion rapida', 'Medidas reales', 'Uso tecnico'],
      is_active: true
    },
    {
      id: 'fallback-custom',
      name: 'Piezas bajo pedido',
      category: 'Fabricacion',
      description: 'Impresion personalizada desde STL, referencia visual o requerimientos del cliente.',
      image_url: 'assets/landing/alien.webp',
      materials: ['PLA', 'PETG', 'Resina'],
      colors: ['Verde', 'Gris', 'Rojo'],
      price_from: 220,
      delivery: '3 a 6 dias',
      tags: ['Personalizable', 'Cotizacion clara', 'Seguimiento'],
      is_active: true
    },
    {
      id: 'fallback-keychains',
      name: 'Llaveros personalizados',
      category: 'Promocionales',
      description: 'Accesorios ligeros con logo, nombre, silueta o relieve personalizado.',
      image_url: 'assets/landing/bloxing-glove.png',
      materials: ['PLA', 'TPU'],
      colors: ['Negro', 'Blanco', 'Rojo', 'Azul'],
      price_from: 45,
      delivery: '2 a 3 dias',
      tags: ['Por volumen', 'Color a elegir', 'Ligero'],
      is_active: true
    },
    {
      id: 'fallback-organizers',
      name: 'Soportes y organizadores',
      category: 'Hogar y oficina',
      description: 'Bases, soportes y accesorios utiles para escritorio, cables, herramientas o repisas.',
      image_url: 'assets/landing/organizer.png',
      materials: ['PLA', 'PETG'],
      colors: ['Negro', 'Blanco', 'Gris'],
      price_from: 90,
      delivery: '2 a 5 dias',
      tags: ['Uso diario', 'Resistente', 'A medida'],
      is_active: true
    },
    {
      id: 'fallback-flexible',
      name: 'Piezas flexibles',
      category: 'Especiales',
      description: 'Componentes con elasticidad para protectores, agarres, empaques o pruebas de ajuste.',
      image_url: 'assets/landing/flexible.png',
      materials: ['TPU'],
      colors: ['Negro', 'Rojo', 'Azul'],
      price_from: 160,
      delivery: '4 a 7 dias',
      tags: ['Flexible', 'Antigolpe', 'Uso tecnico'],
      is_active: true
    }
  ];

  readonly materials: CatalogMaterial[] = [
    {
      name: 'PLA',
      description: 'Material versatil, limpio y economico para piezas decorativas y prototipos rapidos.',
      bestFor: 'Prototipos, llaveros y organizadores',
      finish: 'Mate o semibrillante'
    },
    {
      name: 'PETG',
      description: 'Mas resistente al impacto y al uso continuo que PLA, ideal para piezas funcionales.',
      bestFor: 'Soportes, ensambles y piezas utiles',
      finish: 'Liso con brillo moderado'
    },
    {
      name: 'Resina',
      description: 'Alta definicion para miniaturas, figuras, detalles finos y superficies listas para pintar.',
      bestFor: 'Figuras y piezas de detalle',
      finish: 'Suave y de alta precision'
    },
    {
      name: 'TPU',
      description: 'Flexible y resistente para piezas que requieren elasticidad o absorcion de golpes.',
      bestFor: 'Protectores, agarres y empaques',
      finish: 'Satinado flexible'
    }
  ];

  readonly selectedMaterial = signal('Todos');
  readonly selectedColor = signal('Todos');
  readonly selectedCategory = signal('Todas');
  readonly searchQuery = signal('');
  private readonly showSearchSuggestions = signal(true);
  readonly sortOrder = signal<CatalogOrder>('original');
  readonly currentPage = signal(1);
  readonly maxPrice = signal<number | null>(null);
  readonly minPrice = signal<number | null>(null);
  readonly isPriceFilterEnabled = computed(() => this.minPrice() !== null || this.maxPrice() !== null);
  readonly cartMessage = signal('');
  readonly isCartMessageVisible = signal(false);

  readonly materialOptions = computed(() => [
    'Todos',
    ...Array.from(new Set(this.products().flatMap((product) => product.materials))).sort()
  ]);

  readonly colorOptions = computed(() => [
    'Todos',
    ...Array.from(new Set(this.products().flatMap((product) => product.colors))).sort()
  ]);

  readonly categoryOptions = computed(() => [
    'Todas',
    ...Array.from(new Set(this.products().map((product) => product.category))).sort()
  ]);

  private readonly productsInFilters = computed(() => {
    const minPrice = this.minPrice();
    const maxPrice = this.maxPrice();

    return this.products().filter((product) => {
      const matchesMaterial =
        this.selectedMaterial() === 'Todos' || product.materials.includes(this.selectedMaterial());
      const matchesColor =
        this.selectedColor() === 'Todos' || product.colors.includes(this.selectedColor());
      const matchesCategory = this.selectedCategory() === 'Todas' || product.category === this.selectedCategory();
      const matchesPrice = (minPrice === null || product.price_from >= minPrice) &&
        (maxPrice === null || product.price_from <= maxPrice);

      return matchesMaterial && matchesColor && matchesCategory && matchesPrice;
    });
  });

  readonly filteredProducts = computed(() =>
    sortCatalog(searchCatalog(this.productsInFilters(), this.searchQuery()), this.sortOrder())
  );

  readonly searchSuggestions = computed(() =>
    this.showSearchSuggestions() ? catalogSuggestions(this.productsInFilters(), this.searchQuery()) : []
  );

  readonly resultPage = computed(() => paginateCatalog(this.filteredProducts(), this.currentPage()));

  readonly activeFilterCount = computed(() => {
    let count = 0;

    if (this.selectedMaterial() !== 'Todos') {
      count += 1;
    }

    if (this.selectedColor() !== 'Todos') {
      count += 1;
    }

    if (this.selectedCategory() !== 'Todas') {
      count += 1;
    }

    if (this.isPriceFilterEnabled()) {
      count += 1;
    }

    if (this.searchQuery().trim()) {
      count += 1;
    }

    if (this.sortOrder() !== 'original') {
      count += 1;
    }

    return count;
  });

  constructor() {
    void this.loadProducts();
  }

  ngOnDestroy(): void {
    this.clearCartMessageTimeout();
  }

  async loadProducts(): Promise<void> {
    this.isLoadingProducts.set(true);

    try {
      const products = await firstValueFrom(this.catalogService.list({ activeOnly: true }));
      this.products.set(products.length ? products : this.fallbackProducts);
    } catch {
      this.products.set(this.fallbackProducts);
    } finally {
      this.isLoadingProducts.set(false);
    }
  }

  updateSearch(query: string): void {
    this.searchQuery.set(query);
    this.showSearchSuggestions.set(true);
    this.currentPage.set(1);
  }

  selectSuggestion(suggestion: string): void {
    this.updateSearch(suggestion);
    this.showSearchSuggestions.set(false);
  }

  updateSort(order: CatalogOrder): void {
    this.sortOrder.set(order);
    this.currentPage.set(1);
  }

  goToPage(page: number): void {
    this.currentPage.set(paginateCatalog(this.filteredProducts(), page).page);
  }

  updateMaterial(material: string): void {
    this.selectedMaterial.set(material);
    this.currentPage.set(1);
  }

  updateCategory(category: string): void {
    this.selectedCategory.set(category);
    this.currentPage.set(1);
  }

  updateMinPrice(price: string): void {
    const value = this.parsePrice(price);
    const max = this.maxPrice();
    this.minPrice.set(value === null || max === null ? value : Math.min(value, max));
    this.currentPage.set(1);
  }

  updateColor(color: string): void {
    this.selectedColor.set(color);
    this.currentPage.set(1);
  }

  updateMaxPrice(price: string): void {
    const max = this.parsePrice(price);
    this.maxPrice.set(max);
    const min = this.minPrice();
    if (max !== null && min !== null && min > max) {
      this.minPrice.set(max);
    }
    this.currentPage.set(1);
  }

  clearPriceFilter(): void {
    this.minPrice.set(null);
    this.maxPrice.set(null);
    this.currentPage.set(1);
  }

  clearFilters(): void {
    this.updateSearch('');
    this.sortOrder.set('original');
    this.selectedMaterial.set('Todos');
    this.selectedColor.set('Todos');
    this.selectedCategory.set('Todas');
    this.clearPriceFilter();
  }

  private parsePrice(price: string): number | null {
    if (price.trim() === '') return null;
    const value = Number(price);
    return Number.isFinite(value) ? Math.max(0, value) : null;
  }

  addToCart(product: CatalogProduct): void {
    if (!this.isAuthenticated()) {
      void this.router.navigate(['/login'], { queryParams: { redirectTo: '/catalogo' } });
      return;
    }

    this.cartService.addItem({
      name: product.name,
      material: this.getSelectedProductMaterial(product),
      color: this.getSelectedProductColor(product),
      priceFrom: product.price_from
    });

    this.showCartMessage(`${product.name} agregado al carrito.`);
  }

  removeCartItem(index: number): void {
    this.cartService.removeItem(index);
  }

  clearCart(): void {
    this.cartService.clear();
    this.hideCartMessage();
  }

  async quoteCart(): Promise<void> {
    if (!this.isAuthenticated()) {
      await this.router.navigate(['/login'], {
        queryParams: { redirectTo: '/client/requests?source=cart' }
      });
      return;
    }

    await this.router.navigate(['/client/requests'], { queryParams: { source: 'cart' } });
  }

  getSelectedProductMaterial(product: CatalogProduct): string {
    return product.materials.includes(this.selectedMaterial())
      ? this.selectedMaterial()
      : product.materials[0];
  }

  getSelectedProductColor(product: CatalogProduct): string {
    return product.colors.includes(this.selectedColor()) ? this.selectedColor() : product.colors[0];
  }

  private showCartMessage(message: string): void {
    this.clearCartMessageTimeout();
    this.cartMessage.set(message);
    this.isCartMessageVisible.set(true);

    this.cartMessageTimeoutId = setTimeout(() => {
      this.hideCartMessage();
    }, this.cartMessageDelay);
  }

  private hideCartMessage(): void {
    this.isCartMessageVisible.set(false);

    this.cartMessageTimeoutId = setTimeout(() => {
      this.cartMessage.set('');
      this.cartMessageTimeoutId = null;
    }, 220);
  }

  private clearCartMessageTimeout(): void {
    if (!this.cartMessageTimeoutId) {
      return;
    }

    clearTimeout(this.cartMessageTimeoutId);
    this.cartMessageTimeoutId = null;
  }
}
