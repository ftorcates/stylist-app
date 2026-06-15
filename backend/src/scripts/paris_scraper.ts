import { PrismaClient } from '@prisma/client';
import * as cheerio from 'cheerio';

const prisma = new PrismaClient();

async function scrapeParis() {
  console.log('🚀 Iniciando Scraper de Paris.cl...');

  const storeName = 'Paris';
  
  try {
    const res = await fetch('https://www.paris.cl/mujer/ropa/vestidos/', {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });
    
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    
    const html = await res.text();
    const $ = cheerio.load(html);

    let dbStore = await prisma.stores.findFirst({ where: { name: storeName } });
    if (!dbStore) {
      dbStore = await prisma.stores.create({
        data: { name: storeName, base_url: 'https://www.paris.cl' }
      });
    }

    let saved = 0;

    $('.product-tile').each((i, el) => {
      if (saved >= 10) return; // Limit to 10 for testing
      
      const name = $(el).find('.name').text().trim();
      const priceStr = $(el).find('.item-price').text().trim();
      const imgUrl = $(el).find('.tile-image').attr('data-src') || $(el).find('.tile-image').attr('src');
      const link = $(el).find('.link').attr('href');

      if (name && priceStr && imgUrl) {
        const numericPrice = parseFloat(priceStr.replace(/[^0-9]/g, ''));
        const fullLink = link?.startsWith('http') ? link : `https://www.paris.cl${link}`;
        
        prisma.products.upsert({
          where: { product_url: fullLink },
          update: {
            price: numericPrice,
            image_url: imgUrl,
          },
          create: {
            store_id: dbStore?.id,
            name: name,
            price: numericPrice,
            currency: 'CLP',
            image_url: imgUrl,
            product_url: fullLink,
            style_tags: ['vestido', 'mujer']
          }
        }).then(() => {
          // Success
        }).catch(console.error);
        
        saved++;
      }
    });

    console.log(`✅ Scraping completado. Guardados ${saved} productos reales de ${storeName}`);
  } catch (error) {
    console.error('Error:', error);
  }
}

scrapeParis();
