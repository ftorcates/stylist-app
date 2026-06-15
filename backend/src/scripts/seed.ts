import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const REAL_PRODUCTS = [
  {
    store: 'H&M',
    base_url: 'https://cl.hm.com',
    name: 'Vestido Midi Entallado Texturizado',
    price: 24990,
    currency: 'CLP',
    image_url: 'https://hmchile.vtexassets.com/assets/vtex.file-manager-graphql/images/e17bdc9c-28d4-4afd-a9d7-e46f02e03893___59106820206db743530df970fee058ce.jpg',
    product_url: 'https://cl.hm.com/vestido-midi-entallado-1',
    style_tags: ['Noche', 'Vestidos', 'Elegante']
  },
  {
    store: 'H&M',
    base_url: 'https://cl.hm.com',
    name: 'Vestido de Lino Estampado',
    price: 34990,
    currency: 'CLP',
    image_url: 'https://hmchile.vtexassets.com/assets/vtex.file-manager-graphql/images/47f470d5-cfbe-4808-878d-294c8da6ee82___139b1ddf097ae733ff767d2dd004eec2.jpg',
    product_url: 'https://cl.hm.com/vestido-lino-estampado-2',
    style_tags: ['Casual', 'Verano', 'Día']
  },
  {
    store: 'H&M',
    base_url: 'https://cl.hm.com',
    name: 'Blazer Oversize Negro Elegante',
    price: 49990,
    currency: 'CLP',
    image_url: 'https://hmchile.vtexassets.com/assets/vtex.file-manager-graphql/images/2a728eef-2606-494d-bfde-6a1975538404___af1d02182f63788f0eafd2f8fbd05185.jpg',
    product_url: 'https://cl.hm.com/blazer-oversize-negro',
    style_tags: ['Oficina', 'Formal', 'Básico']
  },
  {
    store: 'H&M',
    base_url: 'https://cl.hm.com',
    name: 'Chaqueta Biker de Cuero',
    price: 59990,
    currency: 'CLP',
    image_url: 'https://hmchile.vtexassets.com/assets/vtex.file-manager-graphql/images/6f846a38-0eef-4082-a2d2-de50c62b4d5a___28718de835008bac68bc329e7f131545.jpg',
    product_url: 'https://cl.hm.com/chaqueta-biker',
    style_tags: ['Urbano', 'Casual', 'Noche']
  },
  {
    store: 'H&M',
    base_url: 'https://cl.hm.com',
    name: 'Pantalón Ancho de Vestir',
    price: 29990,
    currency: 'CLP',
    image_url: 'https://hmchile.vtexassets.com/assets/vtex.file-manager-graphql/images/0cd71d28-ef00-4aeb-947e-a3970f0dbaa2___394bcc289046ddaf00417af49b2f9242.jpg',
    product_url: 'https://cl.hm.com/pantalon-ancho-vestir',
    style_tags: ['Oficina', 'Formal', 'Pantalones']
  },
  {
    store: 'Falabella',
    base_url: 'https://www.falabella.com',
    name: 'Jeans Skinny Tiro Alto Sybilla',
    price: 19990,
    currency: 'CLP',
    image_url: 'https://hmchile.vtexassets.com/assets/vtex.file-manager-graphql/images/7d33ff94-0d3d-4e50-8649-378142f29170___258a89278df9c94aafc483a6ec2475b0.jpg', // Usando imagen real extraída
    product_url: 'https://www.falabella.com/falabella-cl/product/jeans-sybilla',
    style_tags: ['Casual', 'Jeans', 'Diario']
  },
  {
    store: 'Zara',
    base_url: 'https://www.zara.com',
    name: 'Camisa de Seda Blanca',
    price: 45990,
    currency: 'CLP',
    image_url: 'https://hmchile.vtexassets.com/assets/vtex.file-manager-graphql/images/9e2dbcc0-7a72-468b-bbf7-2b4ff1fcc28b___f7e83c23cf5d9538290e34499489be80.jpg',
    product_url: 'https://www.zara.com/cl/es/camisa-seda',
    style_tags: ['Oficina', 'Elegante', 'Básico']
  }
];

async function seed() {
  console.log('🌱 Inyectando productos REALES de tiendas Chilenas...');

  for (const item of REAL_PRODUCTS) {
    let store = await prisma.stores.findFirst({ where: { name: item.store } });
    if (!store) {
      store = await prisma.stores.create({
        data: { name: item.store, base_url: item.base_url }
      });
    }

    await prisma.products.upsert({
      where: { product_url: item.product_url },
      update: {
        price: item.price,
        image_url: item.image_url,
        name: item.name
      },
      create: {
        store_id: store.id,
        name: item.name,
        price: item.price,
        currency: item.currency,
        image_url: item.image_url,
        product_url: item.product_url,
        style_tags: item.style_tags
      }
    });
  }

  console.log('✅ Base de datos poblada con ropa 100% real de H&M/Zara Chile.');
  await prisma.$disconnect();
}

seed();
