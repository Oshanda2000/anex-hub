/**
 * CategoryFilter.tsx
 * Horizontal pill filter for property types: All | Annex | Boarding | Room | Apartment | House
 * Shows an icon + label for each category.
 */
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { spacing, borderRadius, typography, shadows } from '../constants/theme';
import { PropertyType } from '../types';

export type CategoryOption = PropertyType | 'all';

interface CategoryItem {
  key: CategoryOption;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}

const CATEGORIES: CategoryItem[] = [
  { key: 'all',           label: 'All',       icon: 'grid-outline',       color: '#6366F1' },
  { key: 'annex',         label: 'Annex',     icon: 'home-outline',       color: '#0EA5E9' },
  { key: 'boarding_room', label: 'Boarding',  icon: 'bed-outline',        color: '#10B981' },
  { key: 'single_room',   label: 'Room',      icon: 'cube-outline',       color: '#F59E0B' },
  { key: 'apartment',     label: 'Apartment', icon: 'business-outline',   color: '#8B5CF6' },
  { key: 'house',         label: 'House',     icon: 'home',               color: '#EF4444' },
];

interface CategoryFilterProps {
  selected: CategoryOption;
  onSelect: (cat: CategoryOption) => void;
}

export function CategoryFilter({ selected, onSelect }: CategoryFilterProps) {
  const { colors } = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      style={styles.scroll}
    >
      {CATEGORIES.map(cat => {
        const isActive = selected === cat.key;
        return (
          <TouchableOpacity
            key={cat.key}
            style={[
              styles.pill,
              {
                backgroundColor: isActive ? cat.color : colors.surface,
                borderColor: isActive ? cat.color : colors.border,
                ...shadows.sm,
              },
            ]}
            onPress={() => onSelect(cat.key)}
            activeOpacity={0.8}
          >
            <Ionicons
              name={cat.icon}
              size={16}
              color={isActive ? '#fff' : colors.textSecondary}
            />
            <Text
              style={[
                styles.label,
                { color: isActive ? '#fff' : colors.textSecondary },
                isActive && styles.labelActive,
              ]}
            >
              {cat.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 0,
  },
  container: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    borderWidth: 1,
  },
  label: {
    ...typography.caption,
    fontWeight: '500',
    fontSize: 13,
  },
  labelActive: {
    fontWeight: '700',
  },
});
