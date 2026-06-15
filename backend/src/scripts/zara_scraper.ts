import { PrismaClient } from '@prisma/client';
import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';

puppeteer.use(StealthPlugin());

const prisma = new PrismaClient();

async function scrapeZara() {
  console.log('🚀 Iniciando Scraper Stealth de ZARA Chile...');

  const browser = await puppeteer.launch({
    headless: true, // Use headless true but with stealth
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const page = await browser.newPage();
  
  try {
    const storeUrl = 'https://www.zara.com/cl/es/mujer-vestidos-l1066.html';
    console.log(`Navegando a: ${storeUrl}`);
    
    let store = await prisma.stores.findFirst({ where: { name: 'Zara' } });
    if (!store) {
      store = await prisma.stores.create({
        data: { name: 'Zara', base_url: 'https://www.zara.com' }
      });
    }

    await page.goto(storeUrl, { waitUntil: 'domcontentloaded', timeout: 60000 });
    
    // Scroll a bit to trigger lazy loading
    await page.evaluate(() => window.scrollBy(0, 1000));
    await new Promise(r => setTimeout(r, 2000));

    console.log('Extrayendo productos...');

    const products = await page.evaluate(() => {
      // Zara product grid items
      const items = document.querySelectorAll('li.product-grid-product');
      const results: any[] = [];
      
      items.forEach((item, index) => {
        if (index >= 15) return; // Limit

        const nameEl = item.querySelector('.product-grid-product-info__name');
        const priceEl = item.querySelector('.money-amount__main');
        const linkEl = item.querySelector('.product-link');
        const imgEl = item.querySelector('picture.media-image img.media-image__image');

        if (nameEl && priceEl && imgEl) {
          results.push({
            name: (nameEl as HTMLElement).innerText.trim(),
            priceStr: (priceEl as HTMLElement).innerText.trim(),
            productUrl: (linkEl as HTMLAnchorElement)?.href,
            imageUrl: imgEl.getAttribute('src') || imgEl.getAttribute('data-src')
          });
        }
      });
      return results;
    });

    console.log(`Encontrados ${products.length} productos reales en Zara.`);

    let saved = 0;
    for (const p of products) {
      if (!p.productUrl || !p.imageUrl) continue;
      
      // Extract numeric price
      const numericPrice = parseFloat(p.priceStr.replace(/[^0-9]/g, ''));
      
      await prisma.products.upsert({
        where: { product_url: p.productUrl },
        update: {
          price: isNaN(numericPrice) ? null : numericPrice,
          image_url: p.imageUrl
        },
        create: {
          store_id: store.id,
          name: p.name,
          price: isNaN(numericPrice) ? null : numericPrice,
          currency: 'CLP',
          image_url: p.imageUrl,
          product_url: p.productUrl,
          style_tags: ["vestidos", "zara"]
        }
      });
      saved++;
    }

    console.log(`✅ Guardados exitosamente ${saved} productos reales de Zara.`);

  } catch (error) {
    console.error('❌ Error durante el scraping:', error);
  } finally {
    await browser.close();
    await prisma.$disconnect();
  }
}

scrapeZara();
