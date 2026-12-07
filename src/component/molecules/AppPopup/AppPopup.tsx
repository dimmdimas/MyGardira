import { Colors } from "@/utils/colors";
import { Fonts } from "@/utils/fonts";
import { createContext, useCallback, useContext, useState } from "react";
import {
    Modal,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";

export type PopupVariant = "error" | "success" | "info" | "warning";

export type PopupOptions = {
  title: string;
  message: string;
  variant?: PopupVariant;
  primaryText?: string;
  primaryColor?: string;
  onPrimaryPress?: () => void | Promise<void>;
  secondaryText?: string;
  onSecondaryPress?: () => void | Promise<void>;
  dismissOnBackdrop?: boolean;
};

type PopupContextType = {
  showPopup: (options: PopupOptions) => void;
  hidePopup: () => void;
};

const PopupContext = createContext<PopupContextType>({
  showPopup: () => { },
  hidePopup: () => { },
});

const VARIANT_BADGE: Record<
  PopupVariant,
  { symbol: string; bgColor: string }
> = {
  error: { symbol: "!", bgColor: "#E5484D" },
  warning: { symbol: "!", bgColor: "#E58A00" },
  success: { symbol: "✓", bgColor: "#1F8A70" },
  info: { symbol: "i", bgColor: "#2563EB" },
};

export function PopupProvider({ children }: { children: React.ReactNode }) {
  const [popup, setPopup] = useState<PopupOptions | null>(null);

  const showPopup = useCallback((options: PopupOptions) => {
    setPopup(options);
  }, []);

  const hidePopup = useCallback(() => {
    setPopup(null);
  }, []);

  const handlePrimary = async () => {
    const cb = popup?.onPrimaryPress;
    hidePopup();
    if (cb) await cb();
  };

  const handleSecondary = async () => {
    const cb = popup?.onSecondaryPress;
    hidePopup();
    if (cb) await cb();
  };

  const variant = popup?.variant ?? "error";
  const badge = VARIANT_BADGE[variant];

  return (
    <PopupContext.Provider value={{ showPopup, hidePopup }}>
      {children}

      <Modal
        visible={!!popup}
        transparent
        animationType="fade"
        onRequestClose={hidePopup}
      >
        <Pressable
          style={styles.backdrop}
          onPress={() => {
            if (popup?.dismissOnBackdrop) hidePopup();
          }}
        >
          <Pressable style={styles.sheet} onPress={() => { }}>
            {popup && (
              <>
                <View style={[styles.badge, { backgroundColor: badge.bgColor }]}>
                  <Text style={styles.badgeText}>{badge.symbol}</Text>
                </View>

                <Text style={styles.title}>{popup.title}</Text>
                <Text style={styles.message}>{popup.message}</Text>

                <Pressable
                  style={[
                    styles.primaryBtn,
                    { backgroundColor: popup.primaryColor ?? "#1B6B63" },
                  ]}
                  onPress={handlePrimary}
                >
                  <Text style={styles.primaryBtnText}>
                    {popup.primaryText ?? "Coba Lagi"}
                  </Text>
                </Pressable>

                {popup.secondaryText && (
                  <Pressable
                    style={styles.secondaryBtn}
                    onPress={handleSecondary}
                  >
                    <Text style={styles.secondaryBtnText}>
                      {popup.secondaryText}
                    </Text>
                  </Pressable>
                )}
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>
    </PopupContext.Provider>
  );
}

export const usePopup = () => useContext(PopupContext);

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  sheet: {
    width: "100%",
    maxWidth: 480,
    backgroundColor: Colors.surface.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 32,
    alignItems: "center",
  },
  badge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
  },
  badgeText: {
    color: Colors.surface.background,
    fontSize: 20,
    fontFamily: Fonts.medium,
    lineHeight: 22,
  },
  title: {
    fontSize: 20,
    fontFamily: Fonts.bold,
    color: "#111827",
    textAlign: "center",
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    color: "#4B5563",
    textAlign: "center",
    lineHeight: 20,
    marginBottom: 24,
    fontFamily: Fonts.medium,
  },
  primaryBtn: {
    width: "100%",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  primaryBtnText: {
    color: Colors.surface.background,
    fontSize: 15,
    fontFamily: Fonts.medium,
  },
  secondaryBtn: {
    marginTop: 14,
    paddingVertical: 6,
  },
  secondaryBtnText: {
    color: "#6B7280",
    fontSize: 14,
    fontFamily: Fonts.medium
  },
});