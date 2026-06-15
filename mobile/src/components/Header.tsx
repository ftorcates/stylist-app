import React from 'react';
import { View, Text, Image } from 'react-native';

export function Header() {
  return (
    <View className="px-6 pt-4 pb-2 flex-row justify-between items-start">
      <View>
        <Text className="text-accent font-sans text-sm tracking-wider uppercase mb-1">Hola, Valentina</Text>
        <Text className="text-text font-serif text-4xl leading-tight">Tu estilo,{'\n'}nuestra obsesión.</Text>
      </View>
      <Image 
        source={{ uri: 'https://i.pravatar.cc/150?img=47' }} 
        className="w-12 h-12 rounded-full border border-gray-200"
        style={{ width: 48, height: 48 }}
      />
    </View>
  );
}
