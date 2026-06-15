import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function fetchFromVTEX(categoryPath: string, storeId: number, tags: string[]) {
  const url = `https://cl.hm.com/api/catalog_system/pub/products/search/${categoryPath}?_from=0&_to=20`;
  console.log(`Fetching: ${url}`);
  
  const res = await fetch(url);
  const data = await res.json();
  
  let saved = 0;
  for (const item of data) {
    if (!item.items || !item.items[0]) continue;
    
    const commertialOffer = item.items[0].sellers?.[0]?.commertialOffer;
    const price = commertialOffer?.Price;
    const imageUrl = item.items[0].images?.[0]?.imageUrl;
    
    if (!price || !imageUrl) continue;

    await prisma.products.upsert({
      where: { product_url: item.link },
      update: {
        price: price,
        image_url: imageUrl,
        name: item.productName
      },
      create: {
        store_id: storeId,
        name: item.productName,
        price: price,
        currency: 'CLP',
        image_url: imageUrl,
        product_url: item.link,
        style_tags: tags
      }
    });
    saved++;
  }
  console.log(`Guardados ${saved} productos para la búsqueda "${categoryPath}"`);
}

async function scrapeVTEX() {
  console.log('🧹 Limpiando base de datos de productos falsos/antiguos...');
  await prisma.products.deleteMany({});
  
  let store = await prisma.stores.findFirst({ where: { name: 'H&M' } });
  if (!store) {
    store = await prisma.stores.create({
      data: { name: 'H&M', base_url: 'https://cl.hm.com' }
    });
  }

  // Fetch Mujer y Hombre usando path categories
  await fetchFromVTEX('mujer', store.id, ['Mujer', 'Casual']);
  await fetchFromVTEX('hombre', store.id, ['Hombre', 'Casual']);

  console.log('✅ Base de datos poblada exitosamente con ROPA REAL DE H&M CHILE!');
  await prisma.$disconnect();
}

scrapeVTEX();
