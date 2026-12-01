// Design tokens from the design PDF, page 22.
// Every colour, size and font in the app comes from here.

export const colors = {
  sindoor: '#8C2F1C', // primary: buttons, active
  marigold: '#F4A63A', // accent: highlights
  marigoldTint: '#F8D7A4', // info, chips
  haldi: '#FCE7C8', // screen background
  ink: '#281A14', // headings, body text
  muted: '#6E5A4E', // captions
  line: '#EADCC8', // borders, dividers
  success: '#2F7A4D',
  danger: '#B3261E',
  white: '#FFFFFF',
} as const;

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24 } as const;

export const radius = { input: 14, card: 20, hero: 24 } as const;

export const fonts = {
  heading: 'Baloo2_700Bold',
  headingSemi: 'Baloo2_600SemiBold',
  body: 'Mukta_400Regular',
  bodySemi: 'Mukta_600SemiBold',
} as const;

export const text = {
  display: { fontFamily: fonts.heading, fontSize: 32, lineHeight: 38, color: colors.ink },
  title: { fontFamily: fonts.heading, fontSize: 26, lineHeight: 32, color: colors.ink },
  section: { fontFamily: fonts.headingSemi, fontSize: 19, lineHeight: 26, color: colors.ink },
  label: { fontFamily: fonts.bodySemi, fontSize: 17, lineHeight: 24, color: colors.ink },
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 24, color: colors.ink },
  caption: { fontFamily: fonts.body, fontSize: 13, lineHeight: 18, color: colors.muted },
} as const;
