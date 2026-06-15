import { create } from 'zustand';
import { Look } from '../data/mockData';
import { jsonModel } from '../lib/firebase';

interface AppFilters {
  gender: string;
  bodyType: string;
  height: string;
  stores: string[];
}

interface AppState {
  favorites: Look[];
  filters: AppFilters;
  generatedLooks: Look[];
  isGenerating: boolean;
  toggleFavorite: (look: Look) => void;
  isFavorite: (lookId: string) => boolean;
  setFilter: (key: keyof AppFilters, value: string | string[]) => void;
  toggleStore: (store: string) => void;
  generateAILooks: () => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  favorites: [],
  filters: {
    gender: 'Mujer',
    bodyType: 'Reloj de arena',
    height: '168 cm',
    stores: ['Falabella', 'Zara', 'H&M'],
  },
  generatedLooks: [],
  isGenerating: false,
  toggleFavorite: (look) => {
    const isFav = get().favorites.some((f) => f.id === look.id);
    if (isFav) {
      set((state) => ({
        favorites: state.favorites.filter((f) => f.id !== look.id),
      }));
    } else {
      set((state) => ({
        favorites: [...state.favorites, look],
      }));
    }
  },
  isFavorite: (lookId) => {
    return get().favorites.some((f) => f.id === lookId);
  },
  setFilter: (key, value) => {
    set((state) => ({
      filters: { ...state.filters, [key]: value },
    }));
  },
  toggleStore: (store) => {
    set((state) => {
      const stores = state.filters.stores;
      const newStores = stores.includes(store)
        ? stores.filter(s => s !== store)
        : [...stores, store];
      
      return {
        filters: { ...state.filters, stores: newStores }
      };
    });
  },
  generateAILooks: async () => {
    const filters = get().filters;
    set({ isGenerating: true });
    
    try {
      // Llamada al Backend Next.js que tiene el motor GPT-4o y la base de datos real
      const response = await fetch('http://192.168.100.51:3000/api/stylist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(filters)
      });

      if (!response.ok) {
        throw new Error('Error al conectar con el servidor estilista');
      }

      const parsedLooks = await response.json() as Look[];

      set({ generatedLooks: parsedLooks, isGenerating: false });
    } catch (error) {
      console.error('Error generating AI looks:', error);
      set({ isGenerating: false });
    }
  },
}));
