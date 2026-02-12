import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TouchableOpacity,
    TextInput,
    StatusBar,
    FlatList,
    RefreshControl,
    Image,
    ActivityIndicator
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography, shadows } from '../constants/theme';
import { BodimListing, POPULAR_CITIES } from '../types';
import { getListings, loadSampleData, deleteListing } from '../utils/storage';
import { ListingCard } from '../components/ListingCard';
import { CityFilter } from '../components/CityFilter';
import { SortModal, SortOption } from '../components/SortModal';
import { ListingDetailModal } from '../components/ListingDetailModal';

interface HomeScreenProps {
    onPostListing: () => void;
    onProfile: () => void;
    user: any; // Using any for now, ideally User type
}

export function HomeScreen({ onPostListing, onProfile, user }: HomeScreenProps) {
    const [listings, setListings] = useState<BodimListing[]>([]);
    const [filteredListings, setFilteredListings] = useState<BodimListing[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCity, setSelectedCity] = useState('');
    const [sortOption, setSortOption] = useState<SortOption>('newest');
    const [showSortModal, setShowSortModal] = useState(false);

    // Selection
    const [selectedListing, setSelectedListing] = useState<BodimListing | null>(null);

    const fetchData = useCallback(async () => {
        try {
            await loadSampleData(); // Ensure sample data exists
            const data = await getListings();
            setListings(data);
            applyFilters(data, searchQuery, selectedCity, sortOption);
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    const applyFilters = (
        data: BodimListing[],
        query: string,
        city: string,
        sort: SortOption
    ) => {
        let result = [...data];

        // 1. Search Query
        if (query) {
            const q = query.toLowerCase();
            result = result.filter(l =>
                l.title.toLowerCase().includes(q) ||
                l.location.toLowerCase().includes(q) ||
                l.city.toLowerCase().includes(q)
            );
        }

        // 2. City Filter
        if (city) {
            result = result.filter(l => l.city === city);
        }

        // 3. Sort
        switch (sort) {
            case 'newest':
                result.sort((a, b) => new Date(b.postedAt).getTime() - new Date(a.postedAt).getTime());
                break;
            case 'price_asc':
                result.sort((a, b) => a.price - b.price);
                break;
            case 'price_desc':
                result.sort((a, b) => b.price - a.price);
                break;
        }

        setFilteredListings(result);
    };

    useEffect(() => {
        applyFilters(listings, searchQuery, selectedCity, sortOption);
    }, [listings, searchQuery, selectedCity, sortOption]);

    const handleDelete = async (id: string) => {
        await deleteListing(id);
        fetchData(); // Reload
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View style={styles.logoContainer}>
                        <View style={styles.logoIcon}>
                            <Ionicons name="home" size={18} color={colors.secondary} />
                        </View>
                        <Text style={styles.appName}>
                            ANEX <Text style={styles.appHub}>HUB</Text>
                        </Text>
                    </View>
                    <TouchableOpacity onPress={onProfile}>
                        {user ? (
                            <View style={styles.avatar}>
                                <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
                            </View>
                        ) : (
                            <View style={styles.loginBtn}>
                                <Text style={styles.loginBtnText}>Sign In</Text>
                            </View>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Search Bar */}
                <View style={styles.searchBar}>
                    <Ionicons name="search" size={20} color={colors.textMuted} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search location, city..."
                        placeholderTextColor={colors.textMuted}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                    {searchQuery.length > 0 && (
                        <TouchableOpacity onPress={() => setSearchQuery('')}>
                            <Ionicons name="close-circle" size={16} color={colors.textMuted} />
                        </TouchableOpacity>
                    )}
                </View>

                {/* City Chips */}
                <View style={{ marginTop: spacing.md }}>
                    <CityFilter
                        cities={POPULAR_CITIES}
                        selectedCity={selectedCity}
                        onSelectCity={setSelectedCity}
                    />
                </View>
            </View>

            {/* Content Actions (Results Count + Sort) */}
            <View style={styles.actionsBar}>
                <Text style={styles.resultsCount}>
                    {filteredListings.length} {filteredListings.length === 1 ? 'place' : 'places'} found
                </Text>
                <TouchableOpacity
                    style={styles.sortBtn}
                    onPress={() => setShowSortModal(true)}
                >
                    <Ionicons name="filter" size={16} color={colors.text} />
                    <Text style={styles.sortBtnText}>Sort</Text>
                </TouchableOpacity>
            </View>

            {/* List */}
            {isLoading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={colors.secondary} />
                </View>
            ) : (
                <FlatList
                    data={filteredListings}
                    keyExtractor={item => item.id}
                    renderItem={({ item }) => (
                        <ListingCard
                            listing={item}
                            onPress={() => setSelectedListing(item)}
                            onDelete={user?.id === item.userId ? handleDelete : undefined}
                        />
                    )}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.secondary} />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Ionicons name="search-outline" size={64} color={colors.textLight} />
                            <Text style={styles.emptyTitle}>No listings found</Text>
                            <Text style={styles.emptyText}>Try adjusting your search or filters</Text>
                        </View>
                    }
                />
            )}

            {/* FAB */}
            <TouchableOpacity style={styles.fab} onPress={onPostListing} activeOpacity={0.8}>
                <Ionicons name="add" size={32} color="#fff" />
            </TouchableOpacity>

            {/* Modals */}
            <SortModal
                visible={showSortModal}
                onClose={() => setShowSortModal(false)}
                onSelect={setSortOption}
                currentSort={sortOption}
            />

            <ListingDetailModal
                visible={!!selectedListing}
                listing={selectedListing}
                onClose={() => setSelectedListing(null)}
            // Favorite logic to be improved with User context
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    header: {
        backgroundColor: colors.primary,
        paddingTop: spacing.xxxxl, // safe area approximation
        paddingBottom: spacing.sm,
        borderBottomLeftRadius: borderRadius.xxl,
        borderBottomRightRadius: borderRadius.xxl,
        ...shadows.lg,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.lg,
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    logoIcon: {
        width: 32,
        height: 32,
        borderRadius: 8,
        backgroundColor: 'rgba(255,255,255,0.1)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    appName: {
        fontSize: 24,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: -0.5,
    },
    appHub: {
        color: colors.secondary,
        fontWeight: '300',
    },
    avatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.secondary,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.2)',
    },
    avatarText: {
        color: colors.primary,
        fontWeight: '700',
        fontSize: 16,
    },
    loginBtn: {
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        backgroundColor: 'rgba(255,255,255,0.1)',
        borderRadius: borderRadius.lg,
    },
    loginBtnText: {
        color: '#fff',
        fontWeight: '600',
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surface,
        marginHorizontal: spacing.lg,
        paddingHorizontal: spacing.md,
        height: 48,
        borderRadius: borderRadius.xl,
        gap: spacing.sm,
    },
    searchInput: {
        flex: 1,
        height: '100%',
        color: colors.text,
        fontSize: 16,
    },
    actionsBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
    },
    resultsCount: {
        ...typography.bodySmall,
        color: colors.textSecondary,
    },
    sortBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        backgroundColor: colors.surface,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
        borderColor: colors.border,
    },
    sortBtnText: {
        ...typography.caption,
        color: colors.text,
        fontWeight: '600',
    },
    listContent: {
        padding: spacing.lg,
        paddingTop: 0,
        paddingBottom: 100, // Fab space
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyState: {
        alignItems: 'center',
        paddingTop: spacing.xxxxl,
        opacity: 0.7,
    },
    emptyTitle: {
        ...typography.h3,
        color: colors.text,
        marginTop: spacing.md,
    },
    emptyText: {
        ...typography.body,
        color: colors.textSecondary,
        textAlign: 'center',
        marginTop: spacing.xs,
    },
    fab: {
        position: 'absolute',
        bottom: spacing.xl,
        right: spacing.xl,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: colors.secondary,
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.lg,
        elevation: 6,
    },
});
