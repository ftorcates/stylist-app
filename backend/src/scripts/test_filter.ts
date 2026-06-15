import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function test() {
  const products = await prisma.products.findMany({ take: 5 });
  const filters = { gender: 'Hombre' };
  
  let filteredProducts = products;
  if (filters.gender === 'Hombre' || filters.gender === 'Mujer') {
    filteredProducts = products.filter(p => {
      const tags = Array.isArray(p.style_tags) ? p.style_tags.map((t: any) => t.toLowerCase()) : [];
      console.log('tags:', tags);
      return tags.includes(filters.gender.toLowerCase());
    });
  }
  
  console.log('Filtered:', filteredProducts.length);
}
test();
