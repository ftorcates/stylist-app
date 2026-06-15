import React from 'react';
import { View, Text, Image, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { Look } from '../data/mockData';
import { useAppStore } from '../store/useAppStore';

interface LookCardProps {
  look: Look;
}

export function LookCard({ look }: LookCardProps) {
  const { toggleFavorite, isFavorite } = useAppStore();
  const fav = isFavorite(look.id);

  const handleProductPress = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      }
    } catch (error) {
      console.error("Error opening URL:", error);
    }
  };

  return (
    <View className="bg-card rounded-3xl p-6 mb-4 overflow-hidden border border-[#EAE6DF]">
      
      {/* Header section */}
      <View className="flex-row justify-between items-start mb-3">
        <View className="flex-1">
          <Text className="font-sans text-accent tracking-widest text-xs uppercase mb-1">LOOK</Text>
          <Text className="font-serif text-4xl mb-1 tracking-wide">{look.category}</Text>
          <Text className="font-sansBold text-sm text-gray-800">{look.name}</Text>
        </View>
        <TouchableOpacity 
          className="bg-[#EAE6DF] w-10 h-10 rounded-full items-center justify-center shadow-sm"
          onPress={() => toggleFavorite(look)}
        >
          <Text className={`text-2xl ${fav ? 'text-red-500' : 'text-gray-400'}`}>
            {fav ? '♥' : '♡'}
          </Text>
        </TouchableOpacity>
      </View>

      <Text className="font-sans text-sm text-gray-700 leading-relaxed mb-4">
        {look.description}
      </Text>

      {/* Products Horizontal Scroll (The Accordion) */}
      <View className="mx-[-24px] mb-4">
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24, gap: 16 }}
        >
          {look.products?.map((product, index) => (
            <TouchableOpacity 
              key={`${product.id}-${index}`} 
              className="w-40"
              onPress={() => handleProductPress(product.productUrl)}
              activeOpacity={0.7}
            >
              <View className="w-full h-56 bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 mb-2">
                <Image 
                  source={{ uri: product.imageUrl }} 
                  className="w-full h-full"
                  resizeMode="cover"
                />
              </View>
              <Text className="font-sans text-[10px] tracking-wider text-gray-500 uppercase mb-1">
                {product.brand}
              </Text>
              <Text className="font-sans text-xs text-gray-800 mb-1" numberOfLines={2}>
                {product.name}
              </Text>
              <Text className="font-sansBold text-sm text-accent">
                ${product.price.toLocaleString('es-CL')}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View className="flex-row justify-between items-center border-t border-gray-300 pt-4">
        <View className="flex-row flex-1 items-center mr-4">
          <View className="bg-primary w-8 h-8 rounded-full items-center justify-center mr-3">
            <Text className="text-white text-xs">✨</Text>
          </View>
          <Text className="font-sans text-xs text-gray-600 flex-1">{look.justification}</Text>
        </View>
        <View className="items-end">
          <Text className="font-sans text-[10px] text-gray-500 uppercase">Total Aprox</Text>
          <Text className="font-sansBold text-primary">{look.totalPrice}</Text>
        </View>
      </View>
    </View>
  );
}
