import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { z } from 'zod';

// Definimos el esquema esperado desde n8n
const SyncPayloadSchema = z.object({
  store: z.string(),
  base_url: z.string(),
  products: z.array(
    z.object({
      name: z.string(),
      price: z.number(),
      currency: z.string().default('CLP'),
      image_url: z.string().url(),
      product_url: z.string().url(),
      style_tags: z.array(z.string()).default([]),
    })
  )
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payload = SyncPayloadSchema.parse(body);

    console.log(`[API SYNC] Recibiendo ${payload.products.length} productos de ${payload.store}`);

    // 1. Asegurarnos que la tienda existe
    let store = await prisma.stores.findFirst({ where: { name: payload.store } });
    if (!store) {
      store = await prisma.stores.create({
        data: { name: payload.store, base_url: payload.base_url }
      });
    }

    // 2. Hacer Upsert de cada producto para no duplicar y actualizar precios/imágenes
    let saved = 0;
    for (const item of payload.products) {
      try {
        await prisma.products.upsert({
          where: { product_url: item.product_url },
          update: {
            price: item.price,
            image_url: item.image_url,
            name: item.name,
            style_tags: item.style_tags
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
        saved++;
      } catch (err) {
        console.error(`Error guardando producto ${item.product_url}:`, err);
      }
    }

    return NextResponse.json({ 
      success: true, 
      message: `Se sincronizaron ${saved} productos de ${payload.store}` 
    });

  } catch (error) {
    console.error('[API SYNC ERROR]:', error);
    return NextResponse.json({ error: 'Payload inválido o error interno' }, { status: 400 });
  }
}
