export const Palette = {
  // Brand & Aksen
  yellow400: "#FFD524",
  yellow500: "#F4C400",
  ink900: "#1C1C1E",
  ink700: "#3A3A3C",
  ink500: "#6E6E73",
  ink300: "#AEAEB2",

  // Netral & Surface
  white: "#FFFFFF",
  gray50: "#F9F9FB",
  gray100: "#F2F2F7",
  gray200: "#E5E5EA",
  gray300: "#D1D1D6",

  // Status
  success: "#1E8E5A",
  successBg: "#E8F7F0",
  warning: "#D97706",
  warningBg: "#FEF3C7",
  danger: "#D92D20",
  dangerBg: "#FEE4E2",
  info: "#2563EB",
  infoBg: "#E0ECFF",
} as const;

export const Colors = {
  brand: {
    primary: Palette.yellow400,
    primaryPressed: Palette.yellow500,
    onPrimary: Palette.ink900,
    darkPill: Palette.ink900,
    onDarkPill: Palette.white,
  },

  surface: {
    background: Palette.white,
    subtle: Palette.gray50,
    card: Palette.white,
    muted: Palette.gray100,
    disabled: Palette.gray200,
  },

  text: {
    primary: Palette.ink900,
    secondary: Palette.ink500,
    muted: Palette.ink300,
    inverse: Palette.white,
    link: Palette.ink900,
  },

  border: {
    default: Palette.gray200,
    strong: Palette.gray300,
    focus: Palette.ink900,
  },

  status: {
    success: Palette.success,
    successBg: Palette.successBg,
    warning: Palette.warning,
    warningBg: Palette.warningBg,
    danger: Palette.danger,
    dangerBg: Palette.dangerBg,
    info: Palette.info,
    infoBg: Palette.infoBg,
  },

  rank: {
    gold: Palette.yellow400,
    silver: "#C7C7CC",
    bronze: "#D49A6A",
    badgeText: Palette.ink900,
  },
} as const;

export type ColorPalette = typeof Palette;
export type AppColors = typeof Colors;