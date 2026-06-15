import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import { z } from 'zod';
import { zodResponseFormat } from 'openai/helpers/zod';
import prisma from '@/lib/prisma';

const openai = new OpenAI();

const OutfitSchema = z.object({
  outfits: z.array(
    z.object({
      category: z.string().describe('La categoría del outfit, ej. Casual, Noche, Oficina'),
      name: z.string().describe('Nombre creativo y atractivo para el look'),
      justification: z.string().describe('Justificación experta de estilo de por qué se eligieron estas prendas para el cuerpo y altura indicados'),
      description: z.string().describe('Una descripción detallada de las prendas que conforman el look'),
      productIds: z.array(z.number()).describe('Lista de IDs de los productos de la base de datos incluidos en el look'),
    })
  ).describe('Lista de 3 outfits generados por el estilista'),
});

export async function POST(request: Request) {
  try {
    const filters = await request.json();

    // 1. Obtener los productos de la base de datos, filtrando por tiendas y género
    const whereClause: any = {
      ...(filters.stores && filters.stores.length > 0 && {
        stores: {
          OR: filters.stores.map((store: string) => ({
            name: { contains: store, mode: 'insensitive' }
          }))
        }
      }),
      ...(filters.gender && filters.gender !== 'Unisex' && {
        style_tags: {
          array_contains: filters.gender
        }
      })
    };

    const products = await prisma.products.findMany({
      where: whereClause,
      take: 500,
      include: { stores: true }
    });

    if (products.length === 0) {
      return NextResponse.json({ error: `No hay prendas de ${filters.gender} disponibles para estas tiendas.` }, { status: 404 });
    }

    // Mezclar las prendas aleatoriamente (Fisher-Yates shuffle) para garantizar 
    // que la IA reciba opciones de todas las tiendas seleccionadas y no solo de la primera.
    const shuffledProducts = [...products];
    for (let i = shuffledProducts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffledProducts[i], shuffledProducts[j]] = [shuffledProducts[j], shuffledProducts[i]];
    }

    // Tomamos un máximo de 80 prendas mezcladas para no exceder los tokens de GPT-4o
    const filteredProducts = shuffledProducts.slice(0, 80);

    const catalogForAI = filteredProducts.map(p => ({
      id: p.id,
      name: p.name,
      store: p.stores?.name,
      price: Number(p.price),
      tags: p.style_tags
    }));

    // 2. Construir el Prompt Maestro
    const systemPrompt = `
Eres un Estilista Personal de Élite. 
Tu tarea es diseñar exactamente 3 looks completos seleccionando ÚNICAMENTE prendas del catálogo proporcionado. Nunca inventes prendas que no estén en la lista.
`;

    const userPrompt = `
Perfil del cliente:
- Género: ${filters.gender}
- Tipo de cuerpo: ${filters.bodyType}
- Altura: ${filters.height}
- Tiendas preferidas: ${filters.stores?.join(', ')}

Catálogo de ropa disponible (usa los IDs de esta lista): 
${JSON.stringify(catalogForAI, null, 2)}
`;

    // 3. Llamar a GPT-4o
    const completion = await openai.chat.completions.parse({
      model: 'gpt-4o-2024-08-06',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: zodResponseFormat(OutfitSchema, 'outfit_recommendations'),
      temperature: 0.7,
    });

    const result = completion.choices[0].message.parsed;

    // 4. Formatear la respuesta para que la App Móvil la reciba en el formato esperado (interfaz Look)
    const formattedLooks = result?.outfits.map((outfit, index) => {
      // Obtener los detalles completos de los productos seleccionados
      const selectedProducts = products.filter(p => outfit.productIds.includes(p.id));
      
      const formattedProducts = selectedProducts.map(p => ({
        id: p.id,
        name: p.name,
        price: Number(p.price || 0),
        brand: p.stores?.name || 'Marca',
        imageUrl: p.image_url || "https://loremflickr.com/400/500/fashion?lock=999",
        productUrl: p.product_url
      }));

      const totalPrice = selectedProducts.reduce((sum, p) => sum + Number(p.price || 0), 0);

      return {
        id: `real-look-${Date.now()}-${index}`,
        category: outfit.category,
        name: outfit.name,
        justification: outfit.justification,
        description: outfit.description,
        totalPrice: '$' + totalPrice.toLocaleString('es-CL'),
        products: formattedProducts
      };
    });

    return NextResponse.json(formattedLooks);

  } catch (error) {
    console.error('Error en el Motor AI:', error);
    return NextResponse.json({ error: 'Error interno generando los looks' }, { status: 500 });
  }
}
