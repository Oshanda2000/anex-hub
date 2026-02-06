export const colors = {
    // Primary - Deep Teal/Cyan gradient feel
    primary: '#0891B2', // cyan-600
    primaryDark: '#0E7490', // cyan-700
    primaryLight: '#A5F3FC', // cyan-200
    primaryLighter: '#ECFEFF', // cyan-50

    // Secondary - Warm Orange for CTAs
    secondary: '#F97316', // orange-500
    secondaryDark: '#EA580C', // orange-600
    secondaryLight: '#FFEDD5', // orange-100

    // Background & Surface
    background: '#F8FAFC', // slate-50
    surface: '#FFFFFF',
    surfaceAlt: '#F1F5F9', // slate-100
    surfaceElevated: '#FFFFFF',

    // Text
    text: '#0F172A', // slate-900
    textSecondary: '#475569', // slate-600
    textMuted: '#94A3B8', // slate-400
    textLight: '#CBD5E1', // slate-300

    // Borders
    border: '#E2E8F0', // slate-200
    borderLight: '#F1F5F9', // slate-100
    borderDark: '#CBD5E1', // slate-300

    // Status Colors
    error: '#EF4444', // red-500
    errorLight: '#FEF2F2', // red-50
    success: '#10B981', // emerald-500
    successLight: '#D1FAE5', // emerald-100
    warning: '#F59E0B', // amber-500
    warningLight: '#FEF3C7', // amber-100
    info: '#3B82F6', // blue-500
    infoLight: '#DBEAFE', // blue-100

    // Special
    overlay: 'rgba(15, 23, 42, 0.6)', // dark overlay
    overlayLight: 'rgba(15, 23, 42, 0.3)',

    // Feature badges
    featured: '#8B5CF6', // violet-500
    verified: '#10B981', // emerald-500

    // Gender colors
    male: '#3B82F6', // blue-500
    female: '#EC4899', // pink-500

    // Gradient colors for hero sections
    gradientStart: '#0891B2',
    gradientEnd: '#0E7490',
};

export const spacing = {
    xxs: 2,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
    xxl: 24,
    xxxl: 32,
    xxxxl: 48,
};

export const borderRadius = {
    xs: 4,
    sm: 6,
    md: 8,
    lg: 12,
    xl: 16,
    xxl: 20,
    full: 9999,
};

export const typography = {
    // Headers
    h1: {
        fontSize: 28,
        fontWeight: '700' as const,
        lineHeight: 36,
        letterSpacing: -0.5,
    },
    h2: {
        fontSize: 22,
        fontWeight: '700' as const,
        lineHeight: 28,
        letterSpacing: -0.3,
    },
    h3: {
        fontSize: 18,
        fontWeight: '600' as const,
        lineHeight: 24,
    },
    h4: {
        fontSize: 16,
        fontWeight: '600' as const,
        lineHeight: 22,
    },
    // Body
    body: {
        fontSize: 15,
        fontWeight: '400' as const,
        lineHeight: 22,
    },
    bodyMedium: {
        fontSize: 15,
        fontWeight: '500' as const,
        lineHeight: 22,
    },
    bodySmall: {
        fontSize: 13,
        fontWeight: '400' as const,
        lineHeight: 18,
    },
    // Caption
    caption: {
        fontSize: 11,
        fontWeight: '500' as const,
        lineHeight: 14,
        letterSpacing: 0.3,
    },
    // Labels
    label: {
        fontSize: 13,
        fontWeight: '600' as const,
        lineHeight: 16,
        letterSpacing: 0.2,
    },
    // Price
    price: {
        fontSize: 24,
        fontWeight: '700' as const,
        lineHeight: 30,
    },
    priceSmall: {
        fontSize: 18,
        fontWeight: '700' as const,
        lineHeight: 24,
    },
};

export const shadows = {
    xs: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.03,
        shadowRadius: 1,
        elevation: 1,
    },
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 6,
        elevation: 4,
    },
    lg: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
        elevation: 8,
    },
    xl: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
        elevation: 12,
    },
};

// Animation durations
export const animations = {
    fast: 150,
    normal: 250,
    slow: 400,
};

// Screen breakpoints
export const breakpoints = {
    small: 375,
    medium: 414,
    large: 768,
};
