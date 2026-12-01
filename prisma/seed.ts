import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("camping123", 10);

  await prisma.user.upsert({
    where: { email: "dueno@campingriogrande.com" },
    update: {},
    create: {
      name: "Dueño del camping",
      email: "dueno@campingriogrande.com",
      passwordHash,
      role: "DUENO",
    },
  });

  await prisma.user.upsert({
    where: { email: "proveeduria@campingriogrande.com" },
    update: {},
    create: {
      name: "Encargado de proveeduría",
      email: "proveeduria@campingriogrande.com",
      passwordHash,
      role: "PROVEEDURIA",
    },
  });

  const products = [
    { name: "Agua mineral 1,5L", barcode: "7791234000011", unit: "unidad", priceCents: 180000, stock: 64 },
    { name: "Gaseosa cola 1,5L", barcode: "7791234000028", unit: "unidad", priceCents: 260000, stock: 38 },
    { name: "Cerveza lata 473ml", barcode: "7791234000035", unit: "unidad", priceCents: 220000, stock: 7 },
    { name: "Carbón 3kg", barcode: "7791234000042", unit: "bolsa", priceCents: 420000, stock: 22 },
    { name: "Leña — atado", barcode: "7791234000059", unit: "atado", priceCents: 350000, stock: 3 },
    { name: "Hielo 2kg", barcode: "7791234000066", unit: "bolsa", priceCents: 190000, stock: 0 },
    { name: "Repelente aerosol", barcode: "7791234000073", unit: "unidad", priceCents: 540000, stock: 14 },
    { name: "Protector solar FPS50", barcode: "7791234000080", unit: "unidad", priceCents: 780000, stock: 9 },
    { name: "Papas fritas 150g", barcode: "7791234000097", unit: "unidad", priceCents: 210000, stock: 40 },
    { name: "Pan casero", barcode: "7791234000103", unit: "unidad", priceCents: 280000, stock: 16 },
    { name: "Café en sobre", barcode: "7791234000110", unit: "unidad", priceCents: 150000, stock: 50 },
    { name: "Hielo en bolsa 5kg", barcode: "7791234000127", unit: "bolsa", priceCents: 390000, stock: 5 },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { barcode: p.barcode },
      update: {},
      create: p,
    });
  }

  const lodgings = [
    ...Array.from({ length: 12 }, (_, i) => ({
      name: `Parcela ${i + 1}`,
      type: "PARCELA" as const,
      capacity: 4,
    })),
    { name: "Cabaña 1", type: "CABANA" as const, capacity: 4 },
    { name: "Cabaña 2", type: "CABANA" as const, capacity: 4 },
    { name: "Cabaña 3", type: "CABANA" as const, capacity: 6 },
    { name: "Dormi 1", type: "DORMI" as const, capacity: 2 },
    { name: "Dormi 2", type: "DORMI" as const, capacity: 2 },
  ];

  for (const l of lodgings) {
    await prisma.lodging.upsert({
      where: { name: l.name },
      update: {},
      create: l,
    });
  }

  const existingSiteInfo = await prisma.siteInfo.findFirst();
  if (!existingSiteInfo) {
    await prisma.siteInfo.create({
      data: {
        facilities: [
          "Parrillas individuales en cada parcela",
          "Baños y duchas con agua caliente",
          "Proveeduría con productos básicos",
          "Restaurante con comida casera",
          "Wifi Starlink en el quincho",
          "Río con ollas y saltos para nadar",
        ],
        allowed: [
          "Perros pequeños con correa",
          "Música baja hasta las 00hs",
          "Pesca en el río (con permiso vigente)",
          "Fogón solo en los lugares habilitados",
        ],
        prohibited: [
          "Hacer fuego fuera de los fogones habilitados",
          "Música fuerte después de las 00hs",
          "Dejar residuos fuera de los cestos",
          "Ingreso de mascotas grandes o sueltas",
        ],
        bring: [
          "Repelente de insectos",
          "Protector solar",
          "Calzado para el río (ojotas o crocs)",
          "Linterna o farol para la noche",
          "Ropa de abrigo (las noches en la sierra refrescan)",
          "Leña o carbón propio para el asador",
        ],
      },
    });
  }

  console.log(
    "Seed completo:",
    "2 usuarios,",
    products.length,
    "productos y",
    lodgings.length,
    "alojamientos."
  );
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
