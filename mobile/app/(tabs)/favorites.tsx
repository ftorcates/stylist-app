import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '../../src/store/useAppStore';
import { LookCard } from '../../src/components/LookCard';

export default function FavoritesScreen() {
  const { favorites } = useAppStore();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'left', 'right']}>
      <View className="px-6 pt-4 pb-4">
        <Text className="font-serif text-4xl">Favoritos</Text>
        <Text className="font-sans text-gray-500 mt-2">
          {favorites.length} {favorites.length === 1 ? 'look guardado' : 'looks guardados'}
        </Text>
      </View>

      <ScrollView className="flex-1 px-4 mt-2" showsVerticalScrollIndicator={false}>
        {favorites.length === 0 ? (
          <View className="flex-1 justify-center items-center mt-20">
            <Text className="text-4xl mb-4">💔</Text>
            <Text className="font-sansBold text-lg text-gray-700">Aún no tienes favoritos</Text>
            <Text className="font-sans text-gray-500 text-center mt-2 px-10">
              Explora los looks en la pestaña de inicio y presiona el corazón para guardarlos aquí.
            </Text>
          </View>
        ) : (
          favorites.map((look) => (
            <LookCard key={look.id} look={look} />
          ))
        )}
        <View className="h-32"></View>
      </ScrollView>
    </SafeAreaView>
  );
}
