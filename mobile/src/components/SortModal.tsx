import React from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet } from 'react-native';
import { colors, spacing, borderRadius, typography, shadows } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';

export type SortOption = 'newest' | 'price_asc' | 'price_desc';

interface SortModalProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (option: SortOption) => void;
    currentSort: SortOption;
}

export function SortModal({ visible, onClose, onSelect, currentSort }: SortModalProps) {
    if (!visible) return null;

    const options: { id: SortOption; label: string; icon: any }[] = [
        { id: 'newest', label: 'Newest Listed', icon: 'time-outline' },
        { id: 'price_asc', label: 'Price: Low to High', icon: 'arrow-up-outline' },
        { id: 'price_desc', label: 'Price: High to Low', icon: 'arrow-down-outline' },
    ];

    return (
        <Modal
            visible={visible}
            animationType="slide"
            transparent
            onRequestClose={onClose}
        >
            <TouchableOpacity style={styles.overlay} onPress={onClose} activeOpacity={1}>
                <TouchableOpacity style={styles.content} activeOpacity={1}>
                    <View style={styles.header}>
                        <Text style={styles.title}>Sort Listings</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color={colors.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.options}>
                        {options.map((opt) => (
                            <TouchableOpacity
                                key={opt.id}
                                style={[
                                    styles.option,
                                    currentSort === opt.id && styles.optionSelected
                                ]}
                                onPress={() => {
                                    onSelect(opt.id);
                                    onClose();
                                }}
                            >
                                <View style={styles.optionLeft}>
                                    <Ionicons
                                        name={opt.icon}
                                        size={20}
                                        color={currentSort === opt.id ? colors.primary : colors.textSecondary}
                                    />
                                    <Text style={[
                                        styles.optionLabel,
                                        currentSort === opt.id && styles.optionLabelSelected
                                    ]}>{opt.label}</Text>
                                </View>
                                {currentSort === opt.id && (
                                    <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                                )}
                            </TouchableOpacity>
                        ))}
                    </View>
                </TouchableOpacity>
            </TouchableOpacity>
        </Modal>
    );
}

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    content: {
        backgroundColor: colors.surface,
        borderTopLeftRadius: borderRadius.xl,
        borderTopRightRadius: borderRadius.xl,
        padding: spacing.lg,
        paddingBottom: spacing.xxxl, // increased for safe area
        ...shadows.xl,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    title: {
        ...typography.h3,
        color: colors.text,
    },
    options: {
        gap: spacing.md,
    },
    option: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.surfaceAlt,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    optionSelected: {
        backgroundColor: colors.primaryLighter,
        borderColor: colors.primary,
    },
    optionLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    optionLabel: {
        ...typography.bodyMedium,
        color: colors.textSecondary,
    },
    optionLabelSelected: {
        color: colors.primary,
        fontWeight: '600',
    },
});
