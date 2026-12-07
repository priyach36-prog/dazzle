import { jewelryItems } from '../data/jewelry.js';

export function GET() {
  const index = jewelryItems.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    price: item.price,
    priceValue: Number(item.priceValue || 0),
    material: item.material || '',
    metal: item.details?.metal || item.material || '',
    mainStone: item.details?.mainStone || '',
    style: item.style || '',
    mainImage: item.mainImage,
    tags: Array.isArray(item.tags) ? item.tags : [],
    url: `/collections/${item.category}/${item.id}/`,
  }));

  return new Response(JSON.stringify(index), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
}
