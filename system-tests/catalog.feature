# language: es
Característica: Catálogo y carrito

  Escenario: El filtro de precio permite recuperar un catálogo sin resultados
    Dado que visito el catálogo público
    Cuando limito el precio máximo a 110 pesos
    Entonces no hay productos que coincidan
    Cuando restablezco los filtros
    Entonces vuelve a mostrarse "Organizador de escritorio"

  Escenario: Dos productos iguales se acumulan y el carrito persiste al recargar
    Dado que inicio sesión como cliente
    Cuando elijo el material "PETG" y el color "Blanco" en el catálogo
    Y agrego "Organizador de escritorio" al carrito
    Y agrego "Organizador de escritorio" al carrito
    Entonces el carrito tiene 2 unidades de "PETG" y "Blanco" con total 240 pesos
    Cuando recargo la página
    Entonces el carrito tiene 2 unidades de "PETG" y "Blanco" con total 240 pesos

  Escenario: Vaciar el carrito conserva su estado vacío al recargar
    Dado que inicio sesión como cliente
    Cuando elijo el material "PLA" y el color "Negro" en el catálogo
    Y agrego "Organizador de escritorio" al carrito
    Y vacío el carrito
    Y recargo la página
    Entonces el carrito está vacío

  Escenario: Buscar y ordenar un catálogo paginado permite recuperarse de una búsqueda vacía
    Dado que el catálogo contiene 8 productos
    Y que visito el catálogo público
    Entonces veo 8 resultados, 6 tarjetas y la página 1 de 2
    Cuando busco "  ORGANIZACION  " en el catálogo
    Y ordeno el catálogo por "price-desc"
    Entonces el primer producto del catálogo es "Organizador 8"
    Cuando avanzo una página del catálogo
    Entonces veo 8 resultados, 2 tarjetas y la página 2 de 2
    Y el primer producto del catálogo es "Organizador 2"
    Cuando busco "inexistente" en el catálogo
    Entonces no hay productos que coincidan
    Cuando restablezco los filtros
    Entonces los filtros del catálogo están restablecidos
    Y veo 8 resultados, 6 tarjetas y la página 1 de 2

  Escenario: Las sugerencias respetan la categoría y el rango inclusivo de precios
    Dado que el catálogo contiene 8 productos
    Y que visito el catálogo público
    Cuando filtro la categoría "Oficina" y precios de 30 a 70 pesos
    Y busco "organizacion" en el catálogo
    Entonces veo 3 resultados, 3 tarjetas y la página 1 de 1
    Y las sugerencias del catálogo son "Organizador 3, Organizador 5, Organizador 7"
    Cuando selecciono la primera sugerencia "Organizador 3" con el teclado
    Entonces veo 1 resultados, 1 tarjetas y la página 1 de 1
    Y el primer producto del catálogo es "Organizador 3"
    Cuando limpio todos los filtros del catálogo
    Entonces los filtros del catálogo están restablecidos
    Y veo 8 resultados, 6 tarjetas y la página 1 de 2

  Escenario: Un precio mínimo sin máximo conserva los productos por encima de 300 pesos
    Dado que el catálogo contiene 4 productos con un incremento de precio de 100 pesos
    Y que visito el catálogo público
    Cuando establezco el precio mínimo en 350 pesos
    Entonces veo 1 resultados, 1 tarjetas y la página 1 de 1
    Y el primer producto del catálogo es "Organizador 4"
    Cuando limito el precio máximo a 400 pesos
    Entonces veo 1 resultados, 1 tarjetas y la página 1 de 1
    Cuando limpio todos los filtros del catálogo
    Entonces los filtros del catálogo están restablecidos
    Y veo 4 resultados, 4 tarjetas y la página 1 de 1
