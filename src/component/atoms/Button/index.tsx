import { Fonts } from "@/utils/fonts";
import {
    Pressable,
    StyleProp,
    StyleSheet,
    Text,
    ViewStyle,
} from "react-native";

type ButtonVariantColor = "#1B998B" | "#C42847" | "#F9F9F9";

interface iButton {
  title: string;
  onPress: () => void;
  color?: ButtonVariantColor;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({
  title,
  onPress,
  color = "#1B998B",
  disabled = false,
  style,
}: iButton) {
  const isLight = color === "#F9F9F9";

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.container,
        { backgroundColor: color },
        isLight && styles.lightBorder,
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          styles.title,
          { color: isLight ? "#1E1E20" : "#FFFFFF" },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 40,
    paddingHorizontal: 16,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  lightBorder: {
    borderWidth: 1,
    borderColor: "#E5E5EA",
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.5,
  },
  title: {
    fontSize: 12,
    fontFamily: Fonts.medium
  },
});