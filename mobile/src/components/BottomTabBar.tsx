import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useAppStore } from '../store/useAppStore';

export function BottomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const { generateAILooks } = useAppStore();

  // state.routes has: index, looks, favorites, profile
  const navigateTo = (routeName: string) => {
    navigation.navigate(routeName);
  };

  const getOpacity = (routeName: string) => {
    const routeIndex = state.routes.findIndex(r => r.name === routeName);
    return state.index === routeIndex ? 1 : 0.4;
  };

  const getColor = (routeName: string) => {
    const routeIndex = state.routes.findIndex(r => r.name === routeName);
    return state.index === routeIndex ? 'text-accent' : 'text-gray-400';
  };

  return (
    <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 flex-row justify-around items-end pb-8 pt-4 px-4">
      <TouchableOpacity className="items-center" onPress={() => navigateTo('index')}>
        <Text className={`text-xl mb-1 text-accent`} style={{ opacity: getOpacity('index') }}>✨</Text>
        <Text className={`font-sans text-[10px] ${getColor('index')}`}>Inicio</Text>
      </TouchableOpacity>
      
      <TouchableOpacity className="items-center" onPress={() => navigateTo('looks')}>
        <Text className="text-xl mb-1 text-accent" style={{ opacity: getOpacity('looks') }}>👗</Text>
        <Text className={`font-sans text-[10px] ${getColor('looks')}`}>Looks</Text>
      </TouchableOpacity>
      
      <TouchableOpacity 
        className="relative -top-6 items-center" 
        activeOpacity={0.8}
        onPress={() => {
          navigateTo('index'); // Go to home to see the result
          generateAILooks();
        }}
      >
        <View className="bg-primary w-14 h-14 rounded-full items-center justify-center shadow-lg border-4 border-[#F9F8F6]">
          <Text className="text-white text-2xl">✨</Text>
        </View>
        <Text className="font-sansBold text-[10px] text-primary mt-1">Mi estilista IA</Text>
      </TouchableOpacity>

      <TouchableOpacity className="items-center" onPress={() => navigateTo('favorites')}>
        <Text className="text-xl mb-1 text-accent" style={{ opacity: getOpacity('favorites') }}>♡</Text>
        <Text className={`font-sans text-[10px] ${getColor('favorites')}`}>Favoritos</Text>
      </TouchableOpacity>
      
      <TouchableOpacity className="items-center" onPress={() => navigateTo('profile')}>
        <Text className="text-xl mb-1 text-accent" style={{ opacity: getOpacity('profile') }}>👤</Text>
        <Text className={`font-sans text-[10px] ${getColor('profile')}`}>Perfil</Text>
      </TouchableOpacity>
    </View>
  );
}
