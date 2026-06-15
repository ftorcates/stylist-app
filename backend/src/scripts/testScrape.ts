import puppeteer from 'puppeteer';

async function testScrape() {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
  
  try {
    console.log('Navegando a H&M Chile...');
    await page.goto('https://cl.hm.com/mujer/ropa/vestidos', { waitUntil: 'networkidle2', timeout: 30000 });
    
    const html = await page.content();
    console.log('HTML length:', html.length);
    
    const products = await page.evaluate(() => {
      // Intento con H&M VTEX
      const items = document.querySelectorAll('.vtex-product-summary-2-x-container');
      const results: any[] = [];
      items.forEach((item, index) => {
        if (index >= 3) return;
        const nameEl = item.querySelector('.vtex-product-summary-2-x-nameContainer span');
        const priceEl = item.querySelector('.vtex-product-price-1-x-sellingPriceValue');
        const imgEl = item.querySelector('img.vtex-product-summary-2-x-imageNormal');
        const linkEl = item.querySelector('a.vtex-product-summary-2-x-clearLink');
        results.push({
          name: nameEl ? (nameEl as HTMLElement).innerText : null,
          price: priceEl ? (priceEl as HTMLElement).innerText : null,
          img: imgEl ? imgEl.getAttribute('src') : null,
          link: linkEl ? (linkEl as HTMLAnchorElement).href : null
        });
      });
      return results;
    });
    console.log('H&M Products:', products);

  } catch (e) {
    console.error('Error H&M:', e);
  }

  try {
    console.log('Navegando a Paris...');
    await page.goto('https://www.paris.cl/mujer/ropa/vestidos/', { waitUntil: 'networkidle2', timeout: 30000 });
    const products2 = await page.evaluate(() => {
      const items = document.querySelectorAll('.product-tile');
      const results: any[] = [];
      items.forEach((item, index) => {
        if (index >= 3) return;
        const nameEl = item.querySelector('.name');
        const priceEl = item.querySelector('.item-price');
        const imgEl = item.querySelector('.tile-image');
        const linkEl = item.querySelector('.link');
        results.push({
          name: nameEl ? (nameEl as HTMLElement).innerText : null,
          price: priceEl ? (priceEl as HTMLElement).innerText : null,
          img: imgEl ? imgEl.getAttribute('src') : null,
          link: linkEl ? (linkEl as HTMLAnchorElement).href : null
        });
      });
      return results;
    });
    console.log('Paris Products:', products2);

  } catch (e) {
    console.error('Error Paris:', e);
  }

  await browser.close();
}

testScrape();
