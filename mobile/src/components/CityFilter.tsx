import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { colors, spacing, borderRadius, typography, shadows } from '../constants/theme';

interface CityFilterProps {
    cities: string[];
    selectedCity: string;
    onSelectCity: (city: string) => void;
}

export function CityFilter({ cities, selectedCity, onSelectCity }: CityFilterProps) {
    return (
        <View style={styles.container}>
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.scrollContent}
            >
                <TouchableOpacity
                    style={[
                        styles.chip,
                        selectedCity === '' && styles.chipActive
                    ]}
                    onPress={() => onSelectCity('')}
                    activeOpacity={0.7}
                >
                    <Text style={[
                        styles.chipText,
                        selectedCity === '' && styles.chipTextActive
                    ]}>All Places</Text>
                </TouchableOpacity>

                {cities.map((city) => (
                    <TouchableOpacity
                        key={city}
                        style={[
                            styles.chip,
                            selectedCity === city && styles.chipActive
                        ]}
                        onPress={() => onSelectCity(city)}
                        activeOpacity={0.7}
                    >
                        <Text style={[
                            styles.chipText,
                            selectedCity === city && styles.chipTextActive
                        ]}>{city}</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        marginBottom: spacing.md,
    },
    scrollContent: {
        paddingHorizontal: spacing.lg,
        gap: spacing.sm,
        paddingBottom: spacing.sm, // space for shadow
    },
    chip: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        ...shadows.sm,
    },
    chipActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
        ...shadows.md,
    },
    chipText: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        fontWeight: '500',
    },
    chipTextActive: {
        color: colors.surface,
        fontWeight: '600',
    },
});
