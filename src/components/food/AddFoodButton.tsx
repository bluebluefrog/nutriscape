import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Colors, Radius } from '@/constants/tokens';

interface AddFoodButtonProps {
  label?: string;
  onPress?: () => void;
}

export default function AddFoodButton({ label = '添加食物', onPress }: AddFoodButtonProps) {
  return (
    <Pressable style={styles.btn} onPress={() => { Haptics.selectionAsync(); onPress?.(); }}>
      <View style={styles.icon}>
        <Text style={styles.plus}>+</Text>
      </View>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    backgroundColor: '#F5F0E8',
    borderWidth: 2,
    borderColor: '#C8BFB0',
    borderStyle: 'dashed',
    borderRadius: Radius.md,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
  },
  icon: {
    width: 36,
    height: 36,
    backgroundColor: Colors.white,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#3D2B1F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 1,
  },
  plus: { fontSize: 22, color: Colors.morandiApricot, fontWeight: '300', lineHeight: 26 },
  label: { fontSize: 13, color: Colors.textSecondary, fontWeight: '500' },
});
