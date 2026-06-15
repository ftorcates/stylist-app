import React from 'react';
import { View, Text, Modal, TouchableOpacity, ScrollView, TouchableWithoutFeedback } from 'react-native';

interface BottomSheetPickerProps {
  visible: boolean;
  onClose: () => void;
  title: string;
  options: string[];
  selectedValue: string;
  onSelect: (val: string) => void;
}

export function BottomSheetPicker({ visible, onClose, title, options, selectedValue, onSelect }: BottomSheetPickerProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View className="flex-1 bg-black/50 justify-end">
          <TouchableWithoutFeedback>
            <View className="bg-white rounded-t-3xl pt-6 pb-10 px-6 max-h-[60%] shadow-2xl">
              <View className="flex-row justify-between items-center mb-6">
                <Text className="font-serif text-2xl">{title}</Text>
                <TouchableOpacity onPress={onClose} className="bg-gray-100 w-8 h-8 rounded-full items-center justify-center">
                  <Text className="font-sansBold text-gray-500">X</Text>
                </TouchableOpacity>
              </View>
              
              <ScrollView showsVerticalScrollIndicator={false}>
                {options.map((option, idx) => (
                  <TouchableOpacity 
                    key={idx} 
                    onPress={() => { onSelect(option); onClose(); }}
                    className={`py-4 border-b border-gray-100 flex-row justify-between items-center ${selectedValue === option ? 'bg-primary/5 rounded-lg px-2 border-b-0 mb-1' : ''}`}
                  >
                    <Text className={`font-sans text-base ${selectedValue === option ? 'text-primary font-sansBold' : 'text-gray-700'}`}>
                      {option}
                    </Text>
                    {selectedValue === option && (
                      <Text className="text-primary text-xl">✓</Text>
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
}
