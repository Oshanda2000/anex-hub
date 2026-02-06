import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography, shadows } from '../constants/theme';
import {
    FilterState,
    PropertyType,
    GenderPreference,
    POPULAR_CITIES,
    PROPERTY_TYPE_LABELS
} from '../types';

interface FilterBarProps {
    onFilterChange: (filters: Partial<FilterState>) => void;
    onSearch: () => void;
}

const propertyTypes: { value: PropertyType | ''; label: string }[] = [
    { value: '', label: 'All Types' },
    { value: 'boarding_room', label: 'Boarding Room' },
    { value: 'annex', label: 'Annex' },
    { value: 'house', label: 'House' },
    { value: 'apartment', label: 'Apartment' },
    { value: 'single_room', label: 'Single Room' },
];

const genderOptions: { value: GenderPreference | ''; label: string; icon: string }[] = [
    { value: '', label: 'Anyone', icon: 'people' },
    { value: 'male', label: 'Male', icon: 'male' },
    { value: 'female', label: 'Female', icon: 'female' },
];

export function FilterBar({ onFilterChange, onSearch }: FilterBarProps) {
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCity, setSelectedCity] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [propertyType, setPropertyType] = useState<PropertyType | ''>('');
    const [genderPreference, setGenderPreference] = useState<GenderPreference | ''>('');

    const handleSearch = () => {
        onFilterChange({
            searchQuery,
            city: selectedCity,
            minPrice: minPrice ? Number(minPrice) : 0,
            maxPrice: maxPrice ? Number(maxPrice) : Infinity,
            propertyType,
            genderPreference,
        });
        onSearch();
        setShowFilters(false);
    };

    const handleReset = () => {
        setSearchQuery('');
        setSelectedCity('');
        setMinPrice('');
        setMaxPrice('');
        setPropertyType('');
        setGenderPreference('');
        onFilterChange({
            searchQuery: '',
            city: '',
            minPrice: 0,
            maxPrice: Infinity,
            propertyType: '',
            genderPreference: '',
        });
    };

    const activeFiltersCount = [
        selectedCity,
        minPrice,
        maxPrice,
        propertyType,
        genderPreference,
    ].filter(Boolean).length;

    return (
        <View style={styles.container}>
            {/* Search Bar */}
            <View style={styles.searchRow}>
                <View style={styles.searchInputContainer}>
                    <Ionicons name="search" size={20} color={colors.textMuted} style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search location, area..."
                        placeholderTextColor={colors.textMuted}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        onSubmitEditing={handleSearch}
                        returnKeyType="search"
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Ionicons name="close-circle" size={20} color={colors.textMuted} />
                        </TouchableOpacity>
                    )}
                </View>
                <TouchableOpacity
                    style={[styles.filterButton, activeFiltersCount > 0 && styles.filterButtonActive]}
                    onPress={() => setShowFilters(true)}
                    activeOpacity={0.7}
                >
                    <Ionicons
                        name="options"
                        size={22}
                        color={activeFiltersCount > 0 ? colors.surface : colors.primary}
                    />
                    {activeFiltersCount > 0 && (
                        <View style={styles.filterBadge}>
                            <Text style={styles.filterBadgeText}>{activeFiltersCount}</Text>
                        </View>
                    )}
                </TouchableOpacity>
            </View>

            {/* Quick City Filters */}
            <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.citiesContainer}
            >
                <TouchableOpacity
                    style={[styles.cityChip, !selectedCity && styles.cityChipActive]}
                    onPress={() => {
                        setSelectedCity('');
                        onFilterChange({ city: '' });
                    }}
                >
                    <Text style={[styles.cityChipText, !selectedCity && styles.cityChipTextActive]}>
                        All Cities
                    </Text>
                </TouchableOpacity>
                {POPULAR_CITIES.slice(0, 8).map((city) => (
                    <TouchableOpacity
                        key={city}
                        style={[styles.cityChip, selectedCity === city && styles.cityChipActive]}
                        onPress={() => {
                            setSelectedCity(city);
                            onFilterChange({ city });
                        }}
                    >
                        <Text style={[styles.cityChipText, selectedCity === city && styles.cityChipTextActive]}>
                            {city}
                        </Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>

            {/* Filter Modal */}
            <Modal
                visible={showFilters}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setShowFilters(false)}
            >
                <View style={styles.modalContainer}>
                    {/* Modal Header */}
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Filters</Text>
                        <TouchableOpacity onPress={() => setShowFilters(false)}>
                            <Ionicons name="close" size={28} color={colors.text} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
                        {/* Property Type */}
                        <View style={styles.filterSection}>
                            <Text style={styles.filterSectionTitle}>Property Type</Text>
                            <View style={styles.optionsGrid}>
                                {propertyTypes.map((type) => (
                                    <TouchableOpacity
                                        key={type.value}
                                        style={[
                                            styles.optionButton,
                                            propertyType === type.value && styles.optionButtonActive,
                                        ]}
                                        onPress={() => setPropertyType(type.value)}
                                    >
                                        <Text style={[
                                            styles.optionButtonText,
                                            propertyType === type.value && styles.optionButtonTextActive,
                                        ]}>
                                            {type.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* Price Range */}
                        <View style={styles.filterSection}>
                            <Text style={styles.filterSectionTitle}>Price Range (LKR / month)</Text>
                            <View style={styles.priceRow}>
                                <View style={styles.priceInputContainer}>
                                    <Text style={styles.priceLabel}>Min</Text>
                                    <TextInput
                                        style={styles.priceInput}
                                        placeholder="0"
                                        placeholderTextColor={colors.textMuted}
                                        value={minPrice}
                                        onChangeText={setMinPrice}
                                        keyboardType="numeric"
                                    />
                                </View>
                                <View style={styles.priceDivider}>
                                    <Text style={styles.priceDividerText}>to</Text>
                                </View>
                                <View style={styles.priceInputContainer}>
                                    <Text style={styles.priceLabel}>Max</Text>
                                    <TextInput
                                        style={styles.priceInput}
                                        placeholder="Any"
                                        placeholderTextColor={colors.textMuted}
                                        value={maxPrice}
                                        onChangeText={setMaxPrice}
                                        keyboardType="numeric"
                                    />
                                </View>
                            </View>
                            {/* Quick Price Buttons */}
                            <View style={styles.quickPriceRow}>
                                {['10000', '20000', '30000', '50000'].map((price) => (
                                    <TouchableOpacity
                                        key={price}
                                        style={styles.quickPriceButton}
                                        onPress={() => setMaxPrice(price)}
                                    >
                                        <Text style={styles.quickPriceText}>Under {Number(price).toLocaleString()}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* Gender Preference */}
                        <View style={styles.filterSection}>
                            <Text style={styles.filterSectionTitle}>Listed For</Text>
                            <View style={styles.genderRow}>
                                {genderOptions.map((option) => (
                                    <TouchableOpacity
                                        key={option.value}
                                        style={[
                                            styles.genderButton,
                                            genderPreference === option.value && styles.genderButtonActive,
                                        ]}
                                        onPress={() => setGenderPreference(option.value)}
                                    >
                                        <Ionicons
                                            name={option.icon as any}
                                            size={22}
                                            color={genderPreference === option.value ? colors.surface : colors.textSecondary}
                                        />
                                        <Text style={[
                                            styles.genderButtonText,
                                            genderPreference === option.value && styles.genderButtonTextActive,
                                        ]}>
                                            {option.label}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* City Selection */}
                        <View style={styles.filterSection}>
                            <Text style={styles.filterSectionTitle}>City</Text>
                            <View style={styles.cityGrid}>
                                <TouchableOpacity
                                    style={[styles.cityButton, !selectedCity && styles.cityButtonActive]}
                                    onPress={() => setSelectedCity('')}
                                >
                                    <Text style={[styles.cityButtonText, !selectedCity && styles.cityButtonTextActive]}>
                                        All Cities
                                    </Text>
                                </TouchableOpacity>
                                {POPULAR_CITIES.map((city) => (
                                    <TouchableOpacity
                                        key={city}
                                        style={[styles.cityButton, selectedCity === city && styles.cityButtonActive]}
                                        onPress={() => setSelectedCity(city)}
                                    >
                                        <Text style={[
                                            styles.cityButtonText,
                                            selectedCity === city && styles.cityButtonTextActive
                                        ]}>
                                            {city}
                                        </Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </ScrollView>

                    {/* Modal Footer */}
                    <View style={styles.modalFooter}>
                        <TouchableOpacity style={styles.resetButton} onPress={handleReset}>
                            <Text style={styles.resetButtonText}>Reset All</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.applyButton} onPress={handleSearch}>
                            <Ionicons name="search" size={20} color={colors.surface} />
                            <Text style={styles.applyButtonText}>Apply Filters</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.surface,
        paddingTop: spacing.md,
        paddingBottom: spacing.sm,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    searchRow: {
        flexDirection: 'row',
        paddingHorizontal: spacing.lg,
        gap: spacing.sm,
        marginBottom: spacing.md,
    },
    searchInputContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceAlt,
        borderRadius: borderRadius.xl,
        paddingHorizontal: spacing.md,
        height: 48,
    },
    searchIcon: {
        marginRight: spacing.sm,
    },
    searchInput: {
        flex: 1,
        ...typography.body,
        color: colors.text,
    },
    filterButton: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.xl,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
    },
    filterButtonActive: {
        backgroundColor: colors.primary,
    },
    filterBadge: {
        position: 'absolute',
        top: -4,
        right: -4,
        backgroundColor: colors.secondary,
        width: 20,
        height: 20,
        borderRadius: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    filterBadgeText: {
        color: colors.surface,
        fontSize: 11,
        fontWeight: '700',
    },
    citiesContainer: {
        paddingHorizontal: spacing.lg,
        gap: spacing.sm,
    },
    cityChip: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.full,
        backgroundColor: colors.surfaceAlt,
        marginRight: spacing.sm,
    },
    cityChipActive: {
        backgroundColor: colors.primary,
    },
    cityChipText: {
        ...typography.bodySmall,
        fontWeight: '500',
        color: colors.textSecondary,
    },
    cityChipTextActive: {
        color: colors.surface,
    },
    // Modal Styles
    modalContainer: {
        flex: 1,
        backgroundColor: colors.surface,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: spacing.xl,
        paddingTop: spacing.xxxl,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    modalTitle: {
        ...typography.h2,
        color: colors.text,
    },
    modalContent: {
        flex: 1,
        padding: spacing.xl,
    },
    filterSection: {
        marginBottom: spacing.xxl,
    },
    filterSectionTitle: {
        ...typography.label,
        color: colors.text,
        marginBottom: spacing.md,
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    optionsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
    },
    optionButton: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
    },
    optionButtonActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    optionButtonText: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        fontWeight: '500',
    },
    optionButtonTextActive: {
        color: colors.surface,
    },
    priceRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    priceInputContainer: {
        flex: 1,
    },
    priceLabel: {
        ...typography.caption,
        color: colors.textMuted,
        marginBottom: spacing.xs,
    },
    priceInput: {
        height: 48,
        backgroundColor: colors.surfaceAlt,
        borderRadius: borderRadius.md,
        paddingHorizontal: spacing.md,
        ...typography.body,
        color: colors.text,
    },
    priceDivider: {
        paddingTop: spacing.lg,
    },
    priceDividerText: {
        ...typography.bodySmall,
        color: colors.textMuted,
    },
    quickPriceRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
        marginTop: spacing.md,
    },
    quickPriceButton: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.full,
        backgroundColor: colors.primaryLighter,
    },
    quickPriceText: {
        ...typography.caption,
        color: colors.primary,
        fontWeight: '600',
    },
    genderRow: {
        flexDirection: 'row',
        gap: spacing.md,
    },
    genderButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
    },
    genderButtonActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    genderButtonText: {
        ...typography.body,
        color: colors.textSecondary,
        fontWeight: '500',
    },
    genderButtonTextActive: {
        color: colors.surface,
    },
    cityGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
    },
    cityButton: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.md,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.surface,
    },
    cityButtonActive: {
        backgroundColor: colors.primary,
        borderColor: colors.primary,
    },
    cityButtonText: {
        ...typography.bodySmall,
        color: colors.textSecondary,
    },
    cityButtonTextActive: {
        color: colors.surface,
    },
    modalFooter: {
        flexDirection: 'row',
        padding: spacing.xl,
        gap: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.border,
        ...shadows.lg,
        backgroundColor: colors.surface,
    },
    resetButton: {
        flex: 1,
        height: 52,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
        justifyContent: 'center',
    },
    resetButtonText: {
        ...typography.body,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    applyButton: {
        flex: 2,
        height: 52,
        flexDirection: 'row',
        gap: spacing.sm,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    applyButtonText: {
        ...typography.body,
        color: colors.surface,
        fontWeight: '600',
    },
});
