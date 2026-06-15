import React from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, TouchableWithoutFeedback } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface BottomSheetMultiPickerProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  options: string[];
  selectedOptions: string[];
  onToggleOption: (option: string) => void;
}

export function BottomSheetMultiPicker({ 
  visible, 
  onClose, 
  title, 
  options, 
  selectedOptions, 
  onToggleOption 
}: BottomSheetMultiPickerProps) {
  
  if (!visible) return null;

  return (
    <Modal
      transparent
      visible={visible}
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 bg-black/40 justify-end">
          <TouchableWithoutFeedback>
            <View className="bg-white rounded-t-3xl min-h-[50%]">
              <SafeAreaView edges={['bottom']}>
                <View className="px-6 pt-6 pb-2 border-b border-gray-100 flex-row justify-between items-center">
                  <Text className="font-serif text-2xl">{title}</Text>
                  <TouchableOpacity onPress={onClose} className="p-2 -mr-2">
                    <Text className="text-gray-400 text-lg">✕</Text>
                  </TouchableOpacity>
                </View>
                
                <ScrollView className="px-6 py-4" style={{ maxHeight: 400 }}>
                  {options.map((option) => {
                    const isSelected = selectedOptions.includes(option);
                    return (
                      <TouchableOpacity
                        key={option}
                        className="py-4 border-b border-gray-50 flex-row justify-between items-center"
                        onPress={() => onToggleOption(option)}
                      >
                        <Text className={`text-lg ${isSelected ? 'font-sansBold text-black' : 'font-sans text-gray-600'}`}>
                          {option}
                        </Text>
                        <View className={`w-6 h-6 rounded border items-center justify-center ${isSelected ? 'bg-primary border-primary' : 'border-gray-300'}`}>
                          {isSelected && <Text className="text-white text-xs">✓</Text>}
                        </View>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
                
                <View className="p-6 pt-4 border-t border-gray-100">
                  <TouchableOpacity 
                    className="bg-primary py-4 rounded-full items-center"
                    onPress={onClose}
                  >
                    <Text className="text-white font-sansBold text-lg">Aplicar ({selectedOptions.length})</Text>
                  </TouchableOpacity>
                </View>
              </SafeAreaView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}
