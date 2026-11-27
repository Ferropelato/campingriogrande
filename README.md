# Camping Río Grande — Etapa 1

Sitio web público + panel interno (login, proveeduría con punto de venta y
stock). Construido con Next.js, PostgreSQL (Prisma) y Tailwind CSS.

## Requisitos

- Node.js 20+
- Docker Desktop (para levantar Postgres local) — o una base Postgres propia

## Primera vez

```bash
npm install
cp .env.example .env     # revisá los valores, sobre todo en producción
docker compose up -d     # levanta Postgres en localhost:5432
npm run db:migrate       # crea las tablas
npm run db:seed          # carga usuarios y productos de ejemplo
npm run dev
```

Abrí http://localhost:3000 para el sitio público y
http://localhost:3000/admin para el panel interno.

### Usuarios de prueba (creados por `db:seed`)

| Email | Contraseña | Rol |
|---|---|---|
| dueno@campingriogrande.com | camping123 | Dueño |
| proveeduria@campingriogrande.com | camping123 | Encargado de proveeduría |

## Estructura

- `src/app/page.tsx` — sitio público (home).
- `src/app/login` — ingreso al panel interno.
- `src/app/admin` — panel interno (protegido por `src/middleware.ts`).
  - `admin/proveeduria/productos` — alta y edición de productos, stock y precio.
  - `admin/proveeduria/pos` — punto de venta: escaneo de código de barras,
    carrito, cobro y vista previa del ticket.
- `prisma/schema.prisma` — modelo de datos (usuarios, productos, ventas).

## Pistola lectora de códigos de barras

La pistola USB funciona como un teclado (modo "HID"): no necesita instalación.
En la pantalla de **Punto de venta**, el campo de escaneo tiene el foco
automático — alcanza con apuntar y disparar el código, que se agrega solo al
carrito al detectar el Enter que manda la pistola.

## Tickeadora (impresora térmica)

Por ahora el ticket se previsualiza en pantalla con un botón "Imprimir" que
usa el diálogo de impresión del navegador — sirve para probar el flujo
completo. La impresión automática a la tickeadora térmica por USB (vía un
agente liviano en la PC de la proveeduría) es trabajo de una próxima etapa,
una vez que probemos con la impresora física del camping.

## Próximas etapas

- **Etapa 2**: Reservas (calendario de disponibilidad por parcela/cabaña).
- **Etapa 3**: Finanzas (caja diaria, reportes) y facturación electrónica
  (integración con ARCA).
