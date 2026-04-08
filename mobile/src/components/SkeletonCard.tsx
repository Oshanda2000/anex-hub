import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, Easing } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { borderRadius, spacing } from '../constants/theme';

/**
 * ListingCardSkeleton — animated shimmer placeholder
 * shown while Firestore listings are loading
 */
export function ListingCardSkeleton() {
    const { colors } = useTheme();
    const shimmer = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const loop = Animated.loop(
            Animated.sequence([
                Animated.timing(shimmer, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
                Animated.timing(shimmer, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
            ])
        );
        loop.start();
        return () => loop.stop();
    }, []);

    const opacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.85] });

    const Bone = ({ style }: { style: any }) => (
        <Animated.View style={[{ backgroundColor: colors.border, borderRadius: borderRadius.md, opacity }, style]} />
    );

    return (
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
            {/* Image placeholder */}
            <Bone style={styles.imagePlaceholder} />

            <View style={styles.content}>
                {/* Price line */}
                <View style={styles.row}>
                    <Bone style={styles.priceBone} />
                    <Bone style={styles.badgeBone} />
                </View>

                {/* Title */}
                <Bone style={styles.titleBone} />
                <Bone style={styles.titleBoneShort} />

                {/* Location */}
                <Bone style={styles.locationBone} />

                {/* Info row */}
                <View style={[styles.infoRow, { backgroundColor: colors.surfaceAlt }]}>
                    <Bone style={styles.infoBone} />
                </View>
            </View>
        </View>
    );
}

/**
 * SkeletonList — renders N skeleton cards
 */
export function SkeletonList({ count = 3 }: { count?: number }) {
    return (
        <>
            {Array.from({ length: count }).map((_, i) => <ListingCardSkeleton key={i} />)}
        </>
    );
}

const styles = StyleSheet.create({
    card: {
        borderRadius: borderRadius.xl,
        overflow: 'hidden',
        marginBottom: spacing.lg,
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 4,
    },
    imagePlaceholder: {
        height: 200,
        borderRadius: 0,
    },
    content: { padding: spacing.lg },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md },
    priceBone: { height: 22, width: 140 },
    badgeBone: { height: 22, width: 70, borderRadius: borderRadius.sm },
    titleBone: { height: 18, width: '100%', marginBottom: spacing.xs },
    titleBoneShort: { height: 18, width: '60%', marginBottom: spacing.md },
    locationBone: { height: 14, width: '75%', marginBottom: spacing.md },
    infoRow: {
        height: 48,
        borderRadius: borderRadius.lg,
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: spacing.md,
    },
    infoBone: { height: 14, width: '40%' },
});
