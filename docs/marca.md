# Marca El Buscador

## Idea
Del mapa de bloques de tu disco se levanta uno: el espacio que recuperas.

## Archivos (`public/brand/`)
| Archivo | Uso |
|---|---|
| `el-buscador-symbol*.svg` | Símbolo solo (avatar, ícono, favicon grande) |
| `el-buscador-horizontal*.svg` / `-1200.png` | Logo principal: símbolo + nombre |
| `el-buscador-stacked*.svg` | Versión apilada, para espacios cuadrados |
| `*-black` / `*-white` | Un solo color sobre fondo claro / oscuro |
| `*-mono-34d399` / `*-mono-047857` | Verde de marca para tema oscuro / claro |
| `el-buscador-symbol-app-icon.svg` | Ícono de app: verde sobre tile `#0f1115` |

En el sitio, el símbolo es `src/components/Logo.astro` (usa `currentColor`).
Favicon, íconos PWA e imagen para redes están en la raíz de `public/`.

## Color
| Rol | HEX |
|---|---|
| Verde (oscuro) | `#34d399` |
| Verde (claro) | `#047857` |
| Fondo | `#0f1115` |
| Texto claro | `#e8eaed` |

## Tipografía
Nombre en Inter Bold (SIL OFL), tracking −2 %, convertido a trazos. En la web el texto vivo usa la fuente del sistema.

## Reglas
- Espacio libre alrededor: el ancho del bloque flotante.
- Tamaño mínimo: símbolo 16 px (usar la versión chica del favicon); logo horizontal 96 px de ancho.
- No rotar, estirar, cambiar el ángulo del bloque flotante (15°), agregar sombras ni degradados.
- No poner el verde `#34d399` sobre fondo claro (poco contraste): usar `#047857` o negro.
