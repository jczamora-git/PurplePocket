import { Search, X } from 'lucide-react-native';
import React from 'react';
import { Pressable, ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { AppInput } from './AppInput';

export interface SearchInputProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  containerStyle?: ViewStyle;
}

export function SearchInput({
  value,
  onChangeText,
  placeholder = 'Search...',
  containerStyle,
}: SearchInputProps) {
  const { colors, sizes } = useTheme();

  return (
    <AppInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      containerStyle={containerStyle}
      returnKeyType="search"
      leftAdornment={<Search size={sizes.iconSm} color={colors.textMuted} />}
      rightAdornment={
        value.length > 0 ? (
          <Pressable
            onPress={() => onChangeText('')}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Clear search"
          >
            <X size={sizes.iconSm} color={colors.textMuted} />
          </Pressable>
        ) : null
      }
      accessibilityLabel={placeholder}
    />
  );
}
