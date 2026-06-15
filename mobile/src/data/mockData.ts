export interface ProductItem {
  id: number;
  name: string;
  price: number;
  brand: string;
  imageUrl: string;
  productUrl: string;
}

export interface Look {
  id: string;
  category: string;
  name: string;
  justification: string;
  description: string;
  totalPrice: string;
  products: ProductItem[];
}

export const MOCK_LOOKS: Look[] = [
  {
    id: 'look_1',
    category: 'Casual',
    name: 'Aire Minimalista Invernal',
    justification: 'La IA combina básicos elevados con texturas que suman estilo.',
    description: 'Relajado, actual y sin esfuerzo. Ideal para el día a día con un toque editorial.',
    totalPrice: '$96.970 aprox.',
    products: []
  },
  {
    id: 'look_2',
    category: 'Noche',
    name: 'Noches de Moto y Estilo',
    justification: 'La IA equilibra sofisticación y actitud en cada pieza.',
    description: 'Elegante, femenina y poderosa. Un look que realza tu figura y te acompaña toda la noche.',
    totalPrice: '$129.960 aprox.',
    products: []
  }
];
