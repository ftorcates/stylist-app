import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function scrapeRealStores() {
  console.log('🚀 Iniciando Scraper con API de MercadoLibre Chile...');

  const queries = [
    { store: 'Zara', q: 'vestido mujer zara' },
    { store: 'Falabella', q: 'blazer mujer sybilla falabella' },
    { store: 'H&M', q: 'jeans mujer hm' }
  ];

  try {
    for (const { store, q } of queries) {
      console.log(`Buscando ropa real de ${store} en Chile...`);
      const res = await fetch(`https://api.mercadolibre.com/sites/MLC/search?q=${encodeURIComponent(q)}&limit=10`);
      const data = await res.json();

      let dbStore = await prisma.stores.findFirst({ where: { name: store } });
      if (!dbStore) {
        dbStore = await prisma.stores.create({
          data: { name: store, base_url: `https://listado.mercadolibre.cl/${store}` }
        });
      }

      for (const item of data.results) {
        // ML returns small thumbnails, we can replace 'I.jpg' with 'O.jpg' to get original size
        const imageUrl = item.thumbnail.replace('-I.jpg', '-O.jpg');
        
        await prisma.products.upsert({
          where: { product_url: item.permalink },
          update: {
            price: item.price,
            image_url: imageUrl,
          },
          create: {
            store_id: dbStore.id,
            name: item.title,
            price: item.price,
            currency: item.currency_id,
            image_url: imageUrl,
            product_url: item.permalink,
            style_tags: [q]
          }
        });
      }
      console.log(`✅ Guardados ${data.results.length} productos reales de ${store}`);
    }

    console.log('🎉 Scraping real completado exitosamente.');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

scrapeRealStores();
