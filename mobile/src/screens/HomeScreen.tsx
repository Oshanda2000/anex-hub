import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    ScrollView,
    TouchableOpacity,
    StyleSheet,
    StatusBar,
    RefreshControl,
    Dimensions,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { FilterBar, ListingCard, PostForm } from '../components';
import { getListings, deleteListing, loadSampleData } from '../utils/storage';
import { colors, spacing, borderRadius, typography, shadows } from '../constants/theme';
import { BodimListing, FilterState, POPULAR_CITIES } from '../types';

const { width: screenWidth } = Dimensions.get('window');

export default function HomeScreen() {
    const [listings, setListings] = useState<BodimListing[]>([]);
    const [filteredListings, setFilteredListings] = useState<BodimListing[]>([]);
    const [showPostForm, setShowPostForm] = useState(false);
    const [showToast, setShowToast] = useState(false);
    const [toastMessage, setToastMessage] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [activeFilters, setActiveFilters] = useState<Partial<FilterState>>({});
    const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');

    const loadListings = useCallback(async () => {
        await loadSampleData();
        const loaded = await getListings();
        setListings(loaded);
        applyFilters(loaded, activeFilters);
    }, [activeFilters]);

    useEffect(() => {
        loadListings();
    }, []);

    const applyFilters = (allListings: BodimListing[], filters: Partial<FilterState>) => {
        let filtered = [...allListings];

        if (filters.searchQuery) {
            const query = filters.searchQuery.toLowerCase();
            filtered = filtered.filter(
                l =>
                    l.title.toLowerCase().includes(query) ||
                    l.location.toLowerCase().includes(query) ||
                    l.city.toLowerCase().includes(query) ||
                    l.description.toLowerCase().includes(query)
            );
        }

        if (filters.city) {
            filtered = filtered.filter(l => l.city === filters.city);
        }

        if (filters.minPrice && filters.minPrice > 0) {
            filtered = filtered.filter(l => l.price >= filters.minPrice!);
        }

        if (filters.maxPrice && filters.maxPrice < Infinity) {
            filtered = filtered.filter(l => l.price <= filters.maxPrice!);
        }

        if (filters.propertyType) {
            filtered = filtered.filter(l => l.propertyType === filters.propertyType);
        }

        if (filters.genderPreference) {
            filtered = filtered.filter(
                l => l.genderPreference === filters.genderPreference || l.genderPreference === 'any'
            );
        }

        setFilteredListings(filtered);
    };

    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await loadListings();
        setRefreshing(false);
    }, [loadListings]);

    const handleFilterChange = (filters: Partial<FilterState>) => {
        setActiveFilters(prev => ({ ...prev, ...filters }));
    };

    const handleSearch = () => {
        applyFilters(listings, activeFilters);
    };

    const handlePostSuccess = async () => {
        await loadListings();
        showToastMessage('Listing posted successfully!');
    };

    const handleDelete = async (id: string) => {
        await deleteListing(id);
        await loadListings();
        showToastMessage('Listing deleted');
    };

    const showToastMessage = (message: string) => {
        setToastMessage(message);
        setShowToast(true);
        setTimeout(() => setShowToast(false), 3000);
    };

    const featuredListings = listings.filter(l => l.isFeatured);

    return (
        <SafeAreaView style={styles.container} edges={['top']}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            <ScrollView
                style={styles.scrollView}
                showsVerticalScrollIndicator={false}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={colors.primary}
                        colors={[colors.primary]}
                    />
                }
                stickyHeaderIndices={[1]}
            >
                {/* Hero Header */}
                <View style={styles.heroHeader}>
                    <View style={styles.heroContent}>
                        <View style={styles.logoRow}>
                            <View style={styles.logoIcon}>
                                <Ionicons name="home" size={24} color={colors.primary} />
                            </View>
                            <View>
                                <Text style={styles.logoText}>BodimFinder</Text>
                                <Text style={styles.logoSubtext}>Find your perfect stay in Sri Lanka</Text>
                            </View>
                        </View>

                        <View style={styles.statsRow}>
                            <View style={styles.statItem}>
                                <Text style={styles.statNumber}>{listings.length}</Text>
                                <Text style={styles.statLabel}>Listings</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Text style={styles.statNumber}>{POPULAR_CITIES.length}+</Text>
                                <Text style={styles.statLabel}>Cities</Text>
                            </View>
                            <View style={styles.statDivider} />
                            <View style={styles.statItem}>
                                <Text style={styles.statNumber}>Free</Text>
                                <Text style={styles.statLabel}>To Post</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Filter Bar */}
                <FilterBar onFilterChange={handleFilterChange} onSearch={handleSearch} />

                {/* Content */}
                <View style={styles.content}>
                    {/* Featured Section */}
                    {featuredListings.length > 0 && !activeFilters.searchQuery && !activeFilters.city && (
                        <View style={styles.section}>
                            <View style={styles.sectionHeader}>
                                <View style={styles.sectionTitleRow}>
                                    <Ionicons name="star" size={20} color={colors.featured} />
                                    <Text style={styles.sectionTitle}>Featured</Text>
                                </View>
                                <TouchableOpacity>
                                    <Text style={styles.seeAllText}>See All</Text>
                                </TouchableOpacity>
                            </View>
                            <ScrollView
                                horizontal
                                showsHorizontalScrollIndicator={false}
                                contentContainerStyle={styles.featuredScroll}
                            >
                                {featuredListings.map(listing => (
                                    <ListingCard key={listing.id} listing={listing} compact />
                                ))}
                            </ScrollView>
                        </View>
                    )}

                    {/* Listings Section */}
                    <View style={styles.section}>
                        <View style={styles.sectionHeader}>
                            <View>
                                <Text style={styles.sectionTitle}>
                                    {activeFilters.city || activeFilters.propertyType
                                        ? 'Search Results'
                                        : 'All Listings'}
                                </Text>
                                <Text style={styles.listingCount}>
                                    {filteredListings.length} {filteredListings.length === 1 ? 'place' : 'places'} found
                                </Text>
                            </View>
                            <View style={styles.viewToggle}>
                                <TouchableOpacity
                                    style={[styles.viewBtn, viewMode === 'list' && styles.viewBtnActive]}
                                    onPress={() => setViewMode('list')}
                                >
                                    <Ionicons
                                        name="list"
                                        size={18}
                                        color={viewMode === 'list' ? colors.primary : colors.textMuted}
                                    />
                                </TouchableOpacity>
                                <TouchableOpacity
                                    style={[styles.viewBtn, viewMode === 'grid' && styles.viewBtnActive]}
                                    onPress={() => setViewMode('grid')}
                                >
                                    <Ionicons
                                        name="grid"
                                        size={18}
                                        color={viewMode === 'grid' ? colors.primary : colors.textMuted}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {filteredListings.length === 0 ? (
                            <View style={styles.emptyState}>
                                <View style={styles.emptyIconContainer}>
                                    <Ionicons name="search" size={48} color={colors.textMuted} />
                                </View>
                                <Text style={styles.emptyTitle}>No listings found</Text>
                                <Text style={styles.emptySubtitle}>
                                    {listings.length === 0
                                        ? 'Be the first to post a listing!'
                                        : 'Try adjusting your filters or search'}
                                </Text>
                                {listings.length === 0 && (
                                    <TouchableOpacity
                                        style={styles.emptyButton}
                                        onPress={() => setShowPostForm(true)}
                                        activeOpacity={0.8}
                                    >
                                        <Ionicons name="add" size={20} color={colors.surface} />
                                        <Text style={styles.emptyButtonText}>Post First Listing</Text>
                                    </TouchableOpacity>
                                )}
                                {listings.length > 0 && (
                                    <TouchableOpacity
                                        style={styles.resetFiltersBtn}
                                        onPress={() => {
                                            setActiveFilters({});
                                            setFilteredListings(listings);
                                        }}
                                    >
                                        <Text style={styles.resetFiltersText}>Reset Filters</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        ) : viewMode === 'grid' ? (
                            <View style={styles.gridContainer}>
                                {filteredListings.map(listing => (
                                    <ListingCard key={listing.id} listing={listing} onDelete={handleDelete} compact />
                                ))}
                            </View>
                        ) : (
                            filteredListings.map(listing => (
                                <ListingCard key={listing.id} listing={listing} onDelete={handleDelete} />
                            ))
                        )}
                    </View>
                </View>
            </ScrollView>

            {/* Floating Action Button */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => setShowPostForm(true)}
                activeOpacity={0.9}
            >
                <View style={styles.fabInner}>
                    <Ionicons name="add" size={28} color={colors.surface} />
                </View>
            </TouchableOpacity>

            {/* Post Form Modal */}
            <PostForm
                visible={showPostForm}
                onClose={() => setShowPostForm(false)}
                onSuccess={handlePostSuccess}
            />

            {/* Toast */}
            {showToast && (
                <View style={styles.toast}>
                    <Ionicons name="checkmark-circle" size={20} color={colors.success} />
                    <Text style={styles.toastText}>{toastMessage}</Text>
                </View>
            )}
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    scrollView: {
        flex: 1,
    },
    heroHeader: {
        backgroundColor: colors.primary,
        paddingHorizontal: spacing.xl,
        paddingTop: spacing.lg,
        paddingBottom: spacing.xxl,
    },
    heroContent: {
        gap: spacing.xl,
    },
    logoRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
    },
    logoIcon: {
        width: 48,
        height: 48,
        borderRadius: borderRadius.lg,
        backgroundColor: colors.surface,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoText: {
        ...typography.h2,
        color: colors.surface,
    },
    logoSubtext: {
        ...typography.bodySmall,
        color: colors.primaryLight,
        opacity: 0.9,
    },
    statsRow: {
        flexDirection: 'row',
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: borderRadius.xl,
        padding: spacing.lg,
    },
    statItem: {
        flex: 1,
        alignItems: 'center',
    },
    statNumber: {
        ...typography.h3,
        color: colors.surface,
    },
    statLabel: {
        ...typography.caption,
        color: colors.primaryLight,
        marginTop: spacing.xxs,
    },
    statDivider: {
        width: 1,
        backgroundColor: 'rgba(255,255,255,0.2)',
    },
    content: {
        padding: spacing.lg,
        paddingBottom: spacing.xxxxl * 2,
    },
    section: {
        marginBottom: spacing.xxl,
    },
    sectionHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: spacing.md,
    },
    sectionTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    sectionTitle: {
        ...typography.h3,
        color: colors.text,
    },
    listingCount: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        marginTop: spacing.xxs,
    },
    seeAllText: {
        ...typography.bodySmall,
        color: colors.primary,
        fontWeight: '600',
    },
    featuredScroll: {
        gap: spacing.md,
    },
    viewToggle: {
        flexDirection: 'row',
        backgroundColor: colors.surfaceAlt,
        borderRadius: borderRadius.md,
        padding: spacing.xxs,
    },
    viewBtn: {
        padding: spacing.sm,
        borderRadius: borderRadius.sm,
    },
    viewBtnActive: {
        backgroundColor: colors.surface,
        ...shadows.xs,
    },
    gridContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: spacing.xxxxl,
    },
    emptyIconContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: spacing.lg,
    },
    emptyTitle: {
        ...typography.h3,
        color: colors.text,
        marginBottom: spacing.sm,
    },
    emptySubtitle: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
        marginBottom: spacing.xl,
        paddingHorizontal: spacing.xl,
    },
    emptyButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        backgroundColor: colors.primary,
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.lg,
    },
    emptyButtonText: {
        ...typography.body,
        color: colors.surface,
        fontWeight: '600',
    },
    resetFiltersBtn: {
        paddingVertical: spacing.md,
        paddingHorizontal: spacing.xl,
    },
    resetFiltersText: {
        ...typography.body,
        color: colors.primary,
        fontWeight: '600',
    },
    fab: {
        position: 'absolute',
        bottom: spacing.xxl,
        right: spacing.xl,
        ...shadows.xl,
    },
    fabInner: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: colors.secondary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    toast: {
        position: 'absolute',
        bottom: spacing.xxxxl + 60,
        left: spacing.xl,
        right: spacing.xl,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        backgroundColor: colors.text,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.lg,
        ...shadows.lg,
    },
    toastText: {
        ...typography.body,
        color: colors.surface,
    },
});
