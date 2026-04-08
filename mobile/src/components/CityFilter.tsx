import React from 'react';
import { ScrollView, TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { spacing, borderRadius, typography, shadows } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';

interface CityFilterProps {
    cities: string[];
    selectedCity: string;
    onSelectCity: (city: string) => void;
}

export function CityFilter({ cities, selectedCity, onSelectCity }: CityFilterProps) {
    const { colors } = useTheme();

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
                        { backgroundColor: colors.surface, borderColor: colors.border },
                        selectedCity === '' && [styles.chipActive, { backgroundColor: colors.primary, borderColor: colors.primary }]
                    ]}
                    onPress={() => onSelectCity('')}
                    activeOpacity={0.7}
                >
                    <Text style={[
                        styles.chipText,
                        { color: colors.textSecondary },
                        selectedCity === '' && { color: colors.surface, fontWeight: '600' }
                    ]}>All Places</Text>
                </TouchableOpacity>

                {cities.map((city) => (
                    <TouchableOpacity
                        key={city}
                        style={[
                            styles.chip,
                            { backgroundColor: colors.surface, borderColor: colors.border },
                            selectedCity === city && [styles.chipActive, { backgroundColor: colors.primary, borderColor: colors.primary }]
                        ]}
                        onPress={() => onSelectCity(city)}
                        activeOpacity={0.7}
                    >
                        <Text style={[
                            styles.chipText,
                            { color: colors.textSecondary },
                            selectedCity === city && { color: colors.surface, fontWeight: '600' }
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
        borderWidth: 1,
        ...shadows.sm,
    },
    chipActive: {
        ...shadows.md,
    },
    chipText: {
        ...typography.bodySmall,
        fontWeight: '500',
    },
});
