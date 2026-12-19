# crapp-templates-cdn

Imágenes estáticas por defecto para las plantillas de tienda de **crapp**, servidas como CDN vía [jsDelivr](https://www.jsdelivr.com).

> Este repositorio debe ser **público**: jsDelivr solo sirve archivos de repositorios públicos.

## Cómo se consume

Patrón de URL de jsDelivr para GitHub:

```
https://cdn.jsdelivr.net/gh/crapp-group/crapp-templates-cdn@<ref>/<ruta-del-archivo>
```

Ejemplos:

```
https://cdn.jsdelivr.net/gh/crapp-group/crapp-templates-cdn@v1/artisanal-botanical/hero.webp
https://cdn.jsdelivr.net/gh/crapp-group/crapp-templates-cdn@v1/shared/favicon-default.webp
```

- `<ref>` puede ser una rama (`main`), un tag (`v1`, `v1.2.0`, `latest`) o un commit.
- Para producción usa **tags**: son inmutables y se cachean permanentemente.
- Las ramas se cachean (~12 h), así que un cambio en `main` puede tardar en verse.
- Tags móviles: `v1` (última 1.x) y `latest` (última versión publicada). Los proyectos pueden apuntar a `@latest` y no tener que cambiar la URL en cada release.
- Flujo recomendado: subir imágenes a `main` → crear tag nuevo (`v1.2.0`) → mover `v1` y `latest` → las plantillas apuntan a `@latest` (o `@v1`).
- Tras mover un tag, jsDelivr puede seguir sirviendo la versión cacheada: purga en <https://purge.jsdelivr.com>.

## Estructura

```
shared/                 # recursos comunes a todas las plantillas
artisanal-botanical/    # Sacha Botánica (React)
universal-catalog/      # Senda / Catálogo Universal (React)
techno-gadgets/         # VoltCore Tech (React)
cookies-bakery/         # Starkies / Repostería (Angular)
scripts/                # herramientas de validación
manifest.json           # inventario de imágenes esperadas (slot -> ruta)
```

## Reglas de nombres

- Formato: `<plantilla>/<slot>.webp`
- kebab-case, minúsculas, **sin acentos, espacios ni caracteres especiales**.
- Slots:
  - `hero` — imagen principal del hero.
  - `category-<slug>` — tarjetas/imágenes de categoría.
  - `social-<nn>` — imágenes del feed social (`social-01`, `social-02`, …).
  - `product-<slug>` — imagen principal de producto.
  - `product-<slug>-<nn>` — galería del producto (`-02`, `-03`, …).
  - `placeholder-product` — imagen de reemplazo cuando un producto no tiene foto.
- En `shared/`: `logo-default`, `favicon-default`, `placeholder-product`, `og-default`.

## Especificaciones de imagen

| Tipo | Tamaño sugerido | Peso objetivo |
|---|---|---|
| Hero | 1600×1200 (4:3) | ≤ 250 KB |
| Categoría | 800×600 | ≤ 120 KB |
| Producto / galería | 800×800 (1:1) | ≤ 150 KB |
| Social | 1080×1080 | ≤ 180 KB |
| Logo | 512×512 máx | ≤ 60 KB |
| Favicon | 256×256 | ≤ 30 KB |
| Open Graph | 1200×630 | ≤ 200 KB |

- Formato: **WebP** (calidad ~80), sin metadatos EXIF.
- Fondo propio de la imagen (no transparencia salvo logo/favicon/placeholder).

## Cómo agregar imágenes

1. Guarda los archivos en la carpeta de la plantilla con el nombre exacto del `manifest.json`.
2. Verifica que no falten slots: `node scripts/validate-images.mjs` (valida contra jsDelivr).
3. Commit y push a `main`.
4. Crea un tag nuevo: `git tag v1.2.0 && git push origin v1.2.0` y mueve los tags móviles `v1` y `latest`: `git tag -f v1 && git tag -f latest && git push -f origin v1 latest`.

## Lista de imágenes

El inventario completo (plantilla, slot, ruta, tamaño) está en [`manifest.json`](./manifest.json). Resumen por carpeta:

- `shared/`: logo, favicon, placeholder de producto y Open Graph por defecto.
- `artisanal-botanical/`: hero + 5 imágenes de marca/producto.
- `universal-catalog/`: hero, 4 categorías, 4 sociales y 10 imágenes de producto/galería.
- `techno-gadgets/`: hero + 5 renders/kits.
- `cookies-bakery/`: hero + 8 productos.

## Validación local

```bash
# Contra la rama main (default)
node scripts/validate-images.mjs

# Contra un tag/commit específico
node scripts/validate-images.mjs --ref v1
```

El script hace `HEAD` a cada URL de jsDelivr y reporta los archivos faltantes.
