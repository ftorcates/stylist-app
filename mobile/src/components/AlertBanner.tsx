import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

export function AlertBanner() {
  return (
    <View className="px-6 py-4 flex-row justify-between items-center">
      <View className="flex-row items-center flex-1">
        <Text className="text-xl mr-2">✨</Text>
        <View>
          <Text className="font-sansBold text-text text-sm">12 nuevos productos hoy</Text>
          <Text className="font-sans text-gray-500 text-xs">Detectados en tus tiendas favoritas</Text>
        </View>
      </View>
      <TouchableOpacity>
        <Text className="font-sans text-text text-xs">Ver tendencias {'>'}</Text>
      </TouchableOpacity>
    </View>
  );
}
