import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { BottomSheetPicker } from './BottomSheetPicker';
import { BottomSheetMultiPicker } from './BottomSheetMultiPicker';

const FILTER_OPTIONS = {
  gender: { title: 'Género', icon: '♀', options: ['Mujer', 'Hombre', 'Unisex'] },
  bodyType: { title: 'Cuerpo', icon: '🧍‍♀️', options: ['Reloj de arena', 'Triángulo', 'Triángulo invertido', 'Rectangular', 'Manzana'] },
  height: { title: 'Altura', icon: '📏', options: ['Menos de 160 cm', '160 - 165 cm', '166 - 170 cm', '171 - 175 cm', 'Más de 175 cm'] },
  stores: ['Zara', 'H&M', 'Levis', 'Raindoor', 'Froens', 'Saville Row', 'Scalpers'],
};

export function Filters() {
  const { filters, setFilter, toggleStore } = useAppStore();
  const [activePicker, setActivePicker] = useState<keyof typeof FILTER_OPTIONS | null>(null);
  const [storesPickerVisible, setStoresPickerVisible] = useState(false);

  const currentOptions = activePicker && activePicker !== 'stores' ? FILTER_OPTIONS[activePicker] : null;

  return (
    <View className="pl-6 py-2">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-2">
        <TouchableOpacity 
          className="border border-gray-300 rounded-full px-4 py-2 flex-row items-center mr-2"
          onPress={() => setActivePicker('gender')}
        >
          <Text className="text-lg mr-1">{FILTER_OPTIONS.gender.icon}</Text>
          <View>
            <Text className="font-sans text-xs text-gray-500">{FILTER_OPTIONS.gender.title}</Text>
            <Text className="font-sansBold text-xs">{filters.gender} v</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity 
          className="border border-gray-300 rounded-full px-4 py-2 flex-row items-center mr-2"
          onPress={() => setActivePicker('bodyType')}
        >
          <Text className="text-lg mr-1">{FILTER_OPTIONS.bodyType.icon}</Text>
          <View>
            <Text className="font-sans text-xs text-gray-500">{FILTER_OPTIONS.bodyType.title}</Text>
            <Text className="font-sansBold text-xs">{filters.bodyType} v</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity 
          className="border border-gray-300 rounded-full px-4 py-2 flex-row items-center mr-2"
          onPress={() => setActivePicker('height')}
        >
          <Text className="text-lg mr-1">{FILTER_OPTIONS.height.icon}</Text>
          <View>
            <Text className="font-sans text-xs text-gray-500">{FILTER_OPTIONS.height.title}</Text>
            <Text className="font-sansBold text-xs">{filters.height} v</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity 
          className="flex-row items-center bg-gray-50 px-4 py-2 rounded-full border border-gray-200 mr-6"
          onPress={() => setStoresPickerVisible(true)}
        >
          <Text className="mr-2 text-lg">🛍️</Text>
          <View>
            <Text className="text-[10px] text-gray-500 font-sans uppercase">Tiendas</Text>
            <Text className="font-sansBold text-sm">{filters.stores.length} seleccionadas ⋁</Text>
          </View>
        </TouchableOpacity>
      </ScrollView>

      {currentOptions && (
        <BottomSheetPicker
          visible={!!activePicker}
          onClose={() => setActivePicker(null)}
          title={`Seleccionar ${currentOptions.title}`}
          options={currentOptions.options}
          selectedValue={filters[activePicker as keyof typeof filters]}
          onSelect={(val) => {
            if (activePicker) setFilter(activePicker, val);
          }}
        />
      )}

      <BottomSheetMultiPicker
        visible={storesPickerVisible}
        onClose={() => setStoresPickerVisible(false)}
        title="Tiendas Favoritas"
        options={FILTER_OPTIONS.stores}
        selectedOptions={filters.stores}
        onToggleOption={toggleStore}
      />
    </View>
  );
}
