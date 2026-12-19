export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 6,
  md: 8,
  lg: 12,
  xl: 16,
  xxl: 24,
} as const;

export const layout = {
  screenPadding: 12,
  cardGap: 8,
  cardPadding: 12,
  rowGap: 8,
  maxContentWidth: 600,
} as const;

export const radius = {
  control: 10,
  card: 12,
  header: 18,
  pill: 999,
} as const;

export const sizes = {
  control: 44,
  rowMin: 44,
  chip: 28,
  tabBar: 56,
  fab: 52,
  fabMini: 40,
  iconCircle: 32,
  timeColumn: 56,
  emptyCircle: 48,
  headerExpanded: 88,
  headerCollapsed: 52,
  hitTarget: 44,
  logo: 112,
  logoHalo: 148,
  avatar: 40,
  welcomeWidth: 420,
  tag: 24,
  dialogWidth: 360,
} as const;

export const iconSize = {
  meta: 14,
  inline: 18,
  list: 20,
  fab: 24,
  empty: 28,
} as const;

export function hitSlopFor(visibleSize: number) {
  const extra = Math.max(0, Math.ceil((sizes.hitTarget - visibleSize) / 2));
  return { top: extra, bottom: extra, left: extra, right: extra };
}
