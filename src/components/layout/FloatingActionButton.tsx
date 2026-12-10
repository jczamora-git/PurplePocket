import { Plus } from 'lucide-react-native';
import React from 'react';
import { Pressable, StyleSheet, ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useTheme } from '../../theme';

export interface FloatingActionButtonProps {
  onPress: () => void;
  icon?: React.ReactNode;
  accessibilityLabel?: string;
  style?: ViewStyle;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function FloatingActionButton({
  onPress,
  icon,
  accessibilityLabel = 'Quick add',
  style,
}: FloatingActionButtonProps) {
  const { colors, radii, shadows, sizes, animation } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.92, animation.spring);
      }}
      onPressOut={() => {
        scale.value = withSpring(1, animation.spring);
      }}
      style={[
        styles.fab,
        shadows.floating,
        animatedStyle,
        {
          width: sizes.fabSize,
          height: sizes.fabSize,
          borderRadius: radii.pill,
          backgroundColor: colors.primary,
        },
        style,
      ]}
    >
      {icon ?? <Plus size={26} color={colors.primaryTextOnBrand} strokeWidth={2.4} />}
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
