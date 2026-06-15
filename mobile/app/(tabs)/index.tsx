import React from 'react';
import { View, ScrollView, Text, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Header } from '../../src/components/Header';
import { AlertBanner } from '../../src/components/AlertBanner';
import { Filters } from '../../src/components/Filters';
import { LookCard } from '../../src/components/LookCard';
import { useAppStore } from '../../src/store/useAppStore';

export default function HomeScreen() {
  const { generatedLooks, isGenerating } = useAppStore();

  return (
    <SafeAreaView className="flex-1 bg-background" edges={['top', 'left', 'right']}>
      <Header />
      <AlertBanner />
      <Filters />

      <ScrollView className="flex-1 px-4 mt-2" showsVerticalScrollIndicator={false}>
        {isGenerating ? (
          <View className="flex-1 items-center justify-center py-20 mt-10">
            <ActivityIndicator size="large" color="#000000" />
            <Text className="font-serif text-2xl mt-6 mb-2">Tu estilista está pensando...</Text>
            <Text className="font-sans text-gray-500 text-center px-10">
              Analizando tus preferencias y combinando las mejores texturas y siluetas para tu tipo de cuerpo.
            </Text>
          </View>
        ) : generatedLooks.length > 0 ? (
          generatedLooks.map((look) => (
            <LookCard key={look.id} look={look} />
          ))
        ) : (
          <View className="flex-1 items-center justify-center py-20 mt-10 bg-white/50 rounded-3xl border border-gray-200 p-8">
            <Text className="text-5xl mb-4">✨</Text>
            <Text className="font-serif text-3xl text-center mb-2">Listo para ti</Text>
            <Text className="font-sans text-gray-600 text-center leading-relaxed">
              Selecciona tus filtros arriba y luego presiona el botón negro <Text className="font-sansBold">"Mi estilista IA"</Text> en la barra inferior para generar looks únicos adaptados a ti.
            </Text>
          </View>
        )}
        <View className="h-32"></View>
      </ScrollView>
    </SafeAreaView>
  );
}
