import { PrismaClient } from '@prisma/client';
import puppeteer from 'puppeteer';

const prisma = new PrismaClient();

async function scrapeHM() {
  console.log('🚀 Iniciando scraper de H&M...');
  
  // Launch Puppeteer with stealthy args
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security']
  });

  const page = await browser.newPage();
  
  // Set a realistic user agent
  await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

  try {
    // Navigate to H&M Women's Dresses (Chile or Generic as example)
    const storeUrl = 'https://www2.hm.com/es_cl/mujer/compra-por-producto/vestidos.html';
    console.log(`Navegando a: ${storeUrl}`);
    
    // Ensure the store exists in DB
    let store = await prisma.stores.findFirst({ where: { name: 'H&M' } });
    if (!store) {
      store = await prisma.stores.create({
        data: { name: 'H&M', base_url: 'https://www2.hm.com' }
      });
    }

    await page.goto(storeUrl, { waitUntil: 'networkidle2', timeout: 30000 });

    console.log('Página cargada, extrayendo productos...');

    // Extract product data
    // H&M products are usually in .product-item
    const products = await page.evaluate(() => {
      const items = document.querySelectorAll('.product-item');
      const results: any[] = [];
      
      items.forEach((item, index) => {
        // Limit to 10 for testing
        if (index >= 10) return;

        const nameEl = item.querySelector('.item-heading a');
        const priceEl = item.querySelector('.item-price');
        const imgEl = item.querySelector('.item-image');
        const linkEl = item.querySelector('.item-link');

        if (nameEl && priceEl && imgEl) {
          results.push({
            name: (nameEl as HTMLElement).innerText.trim(),
            priceStr: (priceEl as HTMLElement).innerText.trim(),
            imageUrl: imgEl.getAttribute('data-src') || imgEl.getAttribute('src'),
            productUrl: (linkEl as HTMLAnchorElement)?.href || (nameEl as HTMLAnchorElement)?.href
          });
        }
      });
      return results;
    });

    console.log(`Encontrados ${products.length} productos. Guardando en Base de Datos...`);

    for (const p of products) {
      // Clean price string (e.g. "$ 29.990" -> 29990)
      const numericPrice = parseFloat(p.priceStr.replace(/[^0-9,.-]/g, '').replace(/\./g, ''));
      
      const fullImgUrl = p.imageUrl?.startsWith('//') ? `https:${p.imageUrl}` : p.imageUrl;

      await prisma.products.upsert({
        where: { product_url: p.productUrl },
        update: {
          price: isNaN(numericPrice) ? null : numericPrice,
          image_url: fullImgUrl
        },
        create: {
          store_id: store.id,
          name: p.name,
          price: isNaN(numericPrice) ? null : numericPrice,
          currency: 'CLP',
          image_url: fullImgUrl,
          product_url: p.productUrl,
          style_tags: ["vestidos", "casual"]
        }
      });
    }

    console.log('✅ Extracción y guardado completados con éxito.');
  } catch (error) {
    console.error('❌ Error durante el scraping:', error);
  } finally {
    await browser.close();
    await prisma.$disconnect();
  }
}

scrapeHM();
