// Bộ màu và token giao diện (phong cách tối giản đen trắng, nhấn tím)
export const colors = {
  text: '#0B0B0F', textMuted: '#5B5B66', border: '#E4E4E7', surface: '#F7F7F8',
  primary: '#111111', accent: '#6E56CF', accentSoft: '#F1EDFF',
  success: '#1F7A3E', successSoft: '#EAF7EF', warning: '#8A5A00', warningSoft: '#FFF5DB',
  danger: '#B42318', dangerSoft: '#FDECEC', terminal: '#111113',
};

export const fonts = {
  sans: "'Inter Variable', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  mono: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
};

export const antdTheme = {
  token: {
    colorPrimary: colors.primary, colorLink: colors.accent, colorInfo: colors.accent,
    colorSuccess: colors.success, colorWarning: '#C27C0E', colorError: colors.danger,
    colorText: colors.text, colorTextSecondary: colors.textMuted,
    colorBorder: colors.border, colorBorderSecondary: colors.border, colorBgLayout: '#FFFFFF',
    fontFamily: fonts.sans, fontFamilyCode: fonts.mono, fontSize: 14,
    borderRadius: 4, borderRadiusLG: 6, controlHeight: 36,
    boxShadow: '0 1px 2px rgba(16, 16, 20, 0.06)', boxShadowSecondary: '0 4px 16px rgba(16, 16, 20, 0.08)',
  },
  components: {
    Button: { primaryShadow: 'none', defaultShadow: 'none', dangerShadow: 'none', defaultBorderColor: colors.primary, fontWeight: 500 },
    Layout: { headerBg: '#FFFFFF', siderBg: '#FFFFFF', bodyBg: '#FFFFFF', headerHeight: 56, headerPadding: '0 24px' },
    Menu: { itemSelectedBg: colors.accentSoft, itemSelectedColor: colors.text, itemBorderRadius: 4, activeBarBorderWidth: 0 },
    Table: { headerBg: '#FAFAFB', headerColor: colors.textMuted, headerSplitColor: 'transparent', rowHoverBg: colors.surface },
    Card: { headerFontSize: 15 },
    Input: { activeBorderColor: colors.accent, hoverBorderColor: colors.primary },
    Select: { activeBorderColor: colors.accent, hoverBorderColor: colors.primary },
    Tag: { defaultBg: colors.surface },
  },
};
