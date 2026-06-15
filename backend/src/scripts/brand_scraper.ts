import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Configuración de las marcas a scrapear
const BRANDS = [
  {
    name: 'Raindoor',
    type: 'shopify',
    baseUrl: 'https://www.raindoor.cl',
    defaultTags: ['Mujer', 'Casual'],
    apiUrl: 'https://www.raindoor.cl/products.json?limit=50'
  },
  {
    name: 'Levis Hombre',
    type: 'vtex',
    baseUrl: 'https://www.levi.cl',
    defaultTags: ['Hombre', 'Jeans', 'Casual'],
    apiUrl: 'https://www.levi.cl/api/catalog_system/pub/products/search/hombre?_from=0&_to=49'
  },
  {
    name: 'Levis Mujer',
    type: 'vtex',
    baseUrl: 'https://www.levi.cl',
    defaultTags: ['Mujer', 'Jeans', 'Casual'],
    apiUrl: 'https://www.levi.cl/api/catalog_system/pub/products/search/mujer?_from=0&_to=49'
  },
  {
    name: 'Froens Hombre',
    type: 'shopify',
    baseUrl: 'https://froens.cl',
    defaultTags: ['Hombre', 'Casual'],
    apiUrl: 'https://froens.cl/collections/hombre/products.json?limit=50'
  },
  {
    name: 'Froens Mujer',
    type: 'shopify',
    baseUrl: 'https://froens.cl',
    defaultTags: ['Mujer', 'Casual'],
    apiUrl: 'https://froens.cl/collections/mujer/products.json?limit=50'
  },
  {
    name: 'Saville Row Hombre',
    type: 'shopify',
    baseUrl: 'https://savillerow.cl',
    defaultTags: ['Hombre', 'Formal', 'Casual'],
    apiUrl: 'https://savillerow.cl/collections/hombre/products.json?limit=50'
  },
  {
    name: 'Saville Row Mujer',
    type: 'shopify',
    baseUrl: 'https://savillerow.cl',
    defaultTags: ['Mujer', 'Formal', 'Casual'],
    apiUrl: 'https://savillerow.cl/collections/mujer/products.json?limit=50'
  },
  {
    name: 'Scalpers Hombre',
    type: 'shopify',
    baseUrl: 'https://cl.scalperscompany.com',
    defaultTags: ['Hombre', 'Casual', 'Elegante'],
    apiUrl: 'https://cl.scalperscompany.com/collections/hombre/products.json?limit=50'
  },
  {
    name: 'Scalpers Mujer',
    type: 'shopify',
    baseUrl: 'https://cl.scalperscompany.com',
    defaultTags: ['Mujer', 'Casual', 'Elegante'],
    apiUrl: 'https://cl.scalperscompany.com/collections/mujer/products.json?limit=50'
  }
];

async function getOrCreateStore(name: string, baseUrl: string) {
  let store = await prisma.stores.findFirst({ where: { name } });
  if (!store) {
    store = await prisma.stores.create({ data: { name, base_url: baseUrl } });
  }
  return store;
}

async function scrapeShopify(brand: typeof BRANDS[0], storeId: number) {
  console.log(`🛒 Extrayendo Shopify: ${brand.name}...`);
  try {
    const res = await fetch(brand.apiUrl);
    const data = await res.json();
    let saved = 0;

    for (const product of data.products) {
      if (!product.variants || product.variants.length === 0) continue;
      if (!product.images || product.images.length === 0) continue;

      const price = parseFloat(product.variants[0].price);
      if (isNaN(price)) continue;

      const imageUrl = product.images[0].src;
      const productUrl = `${brand.baseUrl}/products/${product.handle}`;

      // Combinar tags de Shopify con los defaultTags
      const styleTags = [...new Set([...brand.defaultTags, ...(product.tags || [])])];

      await prisma.products.upsert({
        where: { product_url: productUrl },
        update: { price, image_url: imageUrl, style_tags: styleTags },
        create: {
          store_id: storeId,
          name: product.title,
          price: price,
          currency: 'CLP',
          image_url: imageUrl,
          product_url: productUrl,
          style_tags: styleTags
        }
      });
      saved++;
    }
    console.log(`✅ ${brand.name}: Guardados ${saved} productos.`);
  } catch (err) {
    console.error(`❌ Error en ${brand.name}:`, err);
  }
}

async function scrapeVTEX(brand: typeof BRANDS[0], storeId: number) {
  console.log(`🛒 Extrayendo VTEX: ${brand.name}...`);
  try {
    const res = await fetch(brand.apiUrl);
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
        update: { price, image_url: imageUrl, name: item.productName },
        create: {
          store_id: storeId,
          name: item.productName,
          price: price,
          currency: 'CLP',
          image_url: imageUrl,
          product_url: item.link,
          style_tags: brand.defaultTags
        }
      });
      saved++;
    }
    console.log(`✅ ${brand.name}: Guardados ${saved} productos.`);
  } catch (err) {
    console.error(`❌ Error en ${brand.name}:`, err);
  }
}

async function main() {
  console.log('🚀 Iniciando API Scraper de Marcas Individuales...');

  for (const brand of BRANDS) {
    const store = await getOrCreateStore(brand.name, brand.baseUrl);

    if (brand.type === 'shopify') {
      await scrapeShopify(brand, store.id);
    } else if (brand.type === 'vtex') {
      await scrapeVTEX(brand, store.id);
    }
  }

  console.log('🎉 Extracción nativa finalizada.');
  await prisma.$disconnect();
}

main().catch(console.error);
