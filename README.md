# Camping Río Grande

Sitio web público + panel interno (login con roles, proveeduría con punto de
venta y stock, reservas con control de ocupación, finanzas con caja diaria y
gastos). Construido con Next.js, PostgreSQL (Prisma) y Tailwind CSS.

**En vivo (demo)**: https://campingriogrande.vercel.app — desplegado en
Vercel, con una base Prisma Postgres (plan gratuito) conectada. Cada push a
`main` hace un deploy automático, que corre las migraciones y el seed antes
de compilar.

## Requisitos

- Node.js 20+
- Docker Desktop (para levantar Postgres local) — o una base Postgres propia

## Primera vez

```bash
npm install
cp .env.example .env     # revisá los valores, sobre todo en producción
docker compose up -d     # levanta Postgres en localhost:5432
npm run db:migrate       # crea las tablas
npm run db:seed          # carga usuarios, productos y alojamientos de ejemplo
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
  - `admin/proveeduria/productos` — alta y edición de productos, stock y precio
    (solo rol Dueño).
  - `admin/proveeduria/pos` — punto de venta: escaneo de código de barras,
    carrito, cobro y vista previa del ticket.
  - `admin/proveeduria/ventas` — historial de ventas con detalle.
  - `admin/reservas` — listado, ocupación de los próximos 14 días y cambio de
    estado (pendiente / señada / confirmada / cancelada).
  - `admin/reservas/nueva` — alta de reserva, con detección de superposición
    de fechas para el mismo alojamiento.
  - `admin/finanzas` — caja diaria (ventas + señas − gastos), gráfico de los
    últimos 7 días y carga de gastos (solo rol Dueño).
- `prisma/schema.prisma` — modelo de datos (usuarios, productos, ventas,
  alojamientos, reservas, gastos).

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

## Alojamientos (parcelas, cabañas, dormis)

Se cargan por `db:seed` con nombres genéricos (Parcela 1–12, Cabaña 1–3,
Dormi 1–2). Si la cantidad o los nombres reales del camping son distintos,
se ajusta directo en `prisma/seed.ts` y se vuelve a correr `npm run db:seed`
(es seguro correrlo varias veces, no duplica datos).

## Pendiente de hardware/compra del camping

- **Tickeadora**: falta el agente de impresión ESC/POS para que el ticket
  salga solo por la impresora térmica — se arma cuando tengamos la impresora
  física a mano para probarla.
- **Dominio propio**: falta que el dueño compre el dominio para conectarlo al
  sitio.
- **Facturación electrónica (ARCA)**: el módulo de Finanzas ya registra caja
  y gastos, pero la emisión de comprobantes con CAE requiere el CUIT, el
  certificado digital y el punto de venta del camping habilitados en ARCA
  — se conecta en cuanto el dueño los tenga listos.

## Hosting y dominio

Para producción, lo visto con el dueño es un Cloud Server (Node.js) +
dominio `.com.ar` en DonWeb (ver la propuesta). El sitio también se puede
desplegar sin costo en Vercel para que lo pruebe mientras se define el
hosting definitivo.
