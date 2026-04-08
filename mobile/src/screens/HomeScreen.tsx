import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import {
    View,
    Text,
    StyleSheet,
    FlatList,
    TouchableOpacity,
    TextInput,
    StatusBar,
    RefreshControl,
    Image,
    Animated,
    Platform,
    ListRenderItemInfo,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography, shadows } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { BodimListing, POPULAR_CITIES, PropertyType } from '../types';
import { searchListings, subscribeToListings, deleteListing } from '../services/listings.service';
import { getSavedListingIds, toggleSavedListing } from '../services/listings.service';
import { trackListingView } from '../services/ads.service';
import { ListingCard } from '../components/ListingCard';
import { SkeletonList } from '../components/SkeletonCard';
import { CityFilter } from '../components/CityFilter';
import { SortModal, SortOption } from '../components/SortModal';
import { ListingDetailModal } from '../components/ListingDetailModal';
import { FeaturedCarousel } from '../components/FeaturedCarousel';
import { CategoryFilter, CategoryOption } from '../components/CategoryFilter';
import { NativeAdCard } from '../components/NativeAdCard';
import { useInterstitialAd } from '../hooks/useInterstitialAd';
import { MapFeed } from '../components/MapFeed';

// ── Feed item type ────────────────────────────────────────────
type FeedItem =
    | { type: 'listing'; data: BodimListing }
    | { type: 'native_ad'; id: string };

const AD_EVERY_N = 5; // Insert native ad after every N listings

interface HomeScreenProps {
    onPostListing: () => void;
    onProfile: () => void;
    user: any;
    onEditListing?: (listing: BodimListing) => void;
    onRequestSignIn?: () => void;
}

export function HomeScreen({ onPostListing, onProfile, user, onEditListing, onRequestSignIn }: HomeScreenProps) {
    const { colors: themeColors, theme, toggleTheme } = useTheme();
    const [listings, setListings] = useState<BodimListing[]>([]);
    const [filteredListings, setFilteredListings] = useState<BodimListing[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedCity, setSelectedCity] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<CategoryOption>('all');
    const [sortOption, setSortOption] = useState<SortOption>('newest');
    const [showSortModal, setShowSortModal] = useState(false);
    const [isFocusedSearch, setIsFocusedSearch] = useState(false);

    // View Mode
    const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
    const [radiusFilter, setRadiusFilter] = useState<number | null>(null);

    // Selection + Favorites
    const [selectedListing, setSelectedListing] = useState<BodimListing | null>(null);
    const [isFavorite, setIsFavorite] = useState(false);
    const [savedIds, setSavedIds] = useState<string[]>([]);
    const [visibleCount, setVisibleCount] = useState(10);

    // Header animation
    const scrollY = useRef(new Animated.Value(0)).current;

    // Interstitial ad
    const { showIfReady: showInterstitial } = useInterstitialAd();

    // ─── Scalable Server Fetch ──────────────────────────────────
    const fetchListings = async () => {
        try {
            const data = await searchListings(selectedCity, selectedCategory);
            setListings(data);
        } catch (error) {
            console.error("Fetch listings error:", error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        setIsLoading(true);
        fetchListings();
    }, [selectedCity, selectedCategory]);

    // ─── Load saved IDs when user changes ──────────────────────
    useEffect(() => {
        if (user?.id) {
            getSavedListingIds(user.id).then(setSavedIds);
        } else {
            setSavedIds([]);
        }
    }, [user]);

    // ─── Apply local text search and sort ──────────────────────
    useEffect(() => {
        let result = [...listings];

        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            result = result.filter(l =>
                l.title.toLowerCase().includes(q) ||
                l.location.toLowerCase().includes(q) ||
                l.city.toLowerCase().includes(q)
            );
        }

        switch (sortOption) {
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
        setVisibleCount(10); // Reset when filters change
    }, [listings, searchQuery, sortOption]);

    // ─── Featured listings (top 5 isFeatured or newest) ────────
    const featuredListings = useMemo(() => {
        const featured = listings.filter(l => l.isFeatured);
        return featured.length > 0 ? featured.slice(0, 6) : listings.slice(0, 5);
    }, [listings]);

    // ─── Build feed with native ads injected every 5 items ─────
    const feedItems = useMemo((): FeedItem[] => {
        const visible = filteredListings.slice(0, visibleCount);
        const items: FeedItem[] = [];
        visible.forEach((listing, index) => {
            items.push({ type: 'listing', data: listing });
            if ((index + 1) % AD_EVERY_N === 0 && index < visible.length - 1) {
                items.push({ type: 'native_ad', id: `ad_${index}` });
            }
        });
        return items;
    }, [filteredListings, visibleCount]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchListings();
    };

    const handleSelectListing = async (listing: BodimListing) => {
        setSelectedListing(listing);
        setIsFavorite(savedIds.includes(listing.id));

        // Track view → may trigger interstitial
        const shouldShow = trackListingView();
        if (shouldShow) {
            setTimeout(() => showInterstitial(), 400);
        }
    };

    const handleFavoriteToggle = async (id: string) => {
        if (!user?.id) {
            onRequestSignIn?.();
            return;
        }
        const newState = await toggleSavedListing(user.id, id, savedIds.includes(id));
        setIsFavorite(newState);
        setSavedIds(prev =>
            newState ? [...prev, id] : prev.filter(sid => sid !== id)
        );
    };

    const handleDelete = async (id: string) => {
        await deleteListing(id);
    };

    // ─── Render Feed Item ──────────────────────────────────────
    const renderFeedItem = useCallback(({ item }: ListRenderItemInfo<FeedItem>) => {
        if (item.type === 'native_ad') {
            return <NativeAdCard />;
        }
        return (
            <ListingCard
                listing={item.data}
                onPress={() => handleSelectListing(item.data)}
                onDelete={user?.id === item.data.userId ? handleDelete : undefined}
                userId={user?.id}
            />
        );
    }, [user, savedIds]);

    // ─── List Header ───────────────────────────────────────────
    const ListHeader = useCallback(() => (
        <View>
            {/* Featured Carousel */}
            {!isLoading && featuredListings.length > 0 && (
                <FeaturedCarousel
                    listings={featuredListings}
                    onPress={handleSelectListing}
                />
            )}

            {/* Category Filter */}
            <CategoryFilter
                selected={selectedCategory}
                onSelect={setSelectedCategory}
            />

            {/* Results count + Sort */}
            <View style={styles.actionsBar}>
                <Text style={[styles.resultsCount, { color: themeColors.textSecondary }]}>
                    {filteredListings.length} {filteredListings.length === 1 ? 'place' : 'places'} found
                </Text>
                <TouchableOpacity
                    style={[styles.sortBtn, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}
                    onPress={() => setShowSortModal(true)}
                >
                    <Ionicons name="options-outline" size={15} color={themeColors.text} />
                    <Text style={[styles.sortBtnText, { color: themeColors.text }]}>Sort & Filter</Text>
                </TouchableOpacity>
            </View>

            {isLoading && <SkeletonList count={3} />}
        </View>
    ), [featuredListings, selectedCategory, filteredListings.length, isLoading, themeColors]);

    return (
        <View style={[styles.container, { backgroundColor: themeColors.background }]}>
            <StatusBar barStyle="light-content" backgroundColor={themeColors.primary} />

            {/* ── Sticky Header ─────────────────────────────── */}
            <View style={[styles.header, { backgroundColor: themeColors.primary }]}>
                {/* Top Row */}
                <View style={styles.headerTop}>
                    <View style={styles.logoContainer}>
                        <View style={styles.logoImageWrapper}>
                            <Image
                                source={require('../../assets/logo-new.png')}
                                style={{ width: 22, height: 22 }}
                                resizeMode="contain"
                            />
                        </View>
                        <View>
                            <Text style={styles.appName}>
                                <Text style={[styles.appNamePrimary, { color: themeColors.textInverse }]}>AneX </Text>
                                <Text style={styles.appNameSecondary}>Hub</Text>
                            </Text>
                            <Text style={[styles.tagline, { color: theme === 'dark' ? 'rgba(15,23,42,0.7)' : 'rgba(255,255,255,0.8)' }]}>A premium living space</Text>
                        </View>
                    </View>

                    <View style={styles.headerRight}>
                        <TouchableOpacity
                            onPress={toggleTheme}
                            style={styles.headerIconBtn}
                        >
                            <Ionicons name={theme === 'dark' ? 'sunny' : 'moon'} size={19} color={themeColors.textInverse} />
                        </TouchableOpacity>

                        <TouchableOpacity onPress={onProfile}>
                            {user ? (
                                user.photoUrl ? (
                                    <Image
                                        source={{ uri: user.photoUrl }}
                                        style={styles.avatar}
                                    />
                                ) : (
                                    <View style={[styles.avatar, { backgroundColor: themeColors.secondary }]}>
                                        <Text style={[styles.avatarText, { color: themeColors.primary }]}>
                                            {user.name.charAt(0).toUpperCase()}
                                        </Text>
                                    </View>
                                )
                            ) : (
                                <View style={styles.loginBtn}>
                                    <Ionicons name="person" size={14} color={themeColors.textInverse} />
                                    <Text style={[styles.loginBtnText, { color: themeColors.textInverse }]}>Sign In</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Search Bar */}
                <View style={[
                    styles.searchBar,
                    { backgroundColor: themeColors.surface },
                    isFocusedSearch && styles.searchBarFocused,
                ]}>
                    <Ionicons name="search" size={20} color={themeColors.textMuted} />
                    <TextInput
                        style={[styles.searchInput, { color: themeColors.text }]}
                        placeholder="Search city, location, type..."
                        placeholderTextColor={themeColors.textMuted}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        onFocus={() => setIsFocusedSearch(true)}
                        onBlur={() => setIsFocusedSearch(false)}
                        returnKeyType="search"
                    />
                    {searchQuery.length > 0 ? (
                        <TouchableOpacity onPress={() => setSearchQuery('')} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <Ionicons name="close-circle" size={18} color={themeColors.textMuted} />
                        </TouchableOpacity>
                    ) : (
                        <View style={[styles.searchDivider, { backgroundColor: themeColors.border }]} />
                    )}
                </View>

                {/* City Chips */}
                <View style={{ marginTop: spacing.sm }}>
                    <CityFilter
                        cities={POPULAR_CITIES}
                        selectedCity={selectedCity}
                        onSelectCity={setSelectedCity}
                    />
                </View>
            </View>

            {/* ── Feed OR Map ──────────────────────────────────────── */}
            {viewMode === 'map' ? (
                <View style={{ flex: 1 }}>
                    <MapFeed 
                        listings={filteredListings}
                        onSelectListing={handleSelectListing}
                        radiusFilter={radiusFilter}
                    />
                    
                    {/* Radius filter pills for map */}
                    <View style={styles.radiusPillsContainer}>
                        {[null, 1, 5, 10].map((radius) => (
                            <TouchableOpacity 
                                key={radius === null ? 'any' : radius}
                                style={[
                                    styles.radiusPill,
                                    { backgroundColor: radiusFilter === radius ? themeColors.primary : themeColors.surface }
                                ]}
                                onPress={() => setRadiusFilter(radius)}
                            >
                                <Text style={[
                                    styles.radiusPillText,
                                    { color: radiusFilter === radius ? '#fff' : themeColors.text }
                                ]}>
                                    {radius === null ? 'Any' : `< ${radius}km`}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>
            ) : (
                <>
                {isLoading && filteredListings.length === 0 ? (
                    <View style={styles.listContent}>
                        <SkeletonList count={3} />
                    </View>
                ) : (
                    <FlatList
                        data={feedItems}
                        keyExtractor={item =>
                            item.type === 'listing' ? item.data.id : item.id
                        }
                        renderItem={renderFeedItem}
                        ListHeaderComponent={ListHeader}
                        contentContainerStyle={styles.listContent}
                        refreshControl={
                            <RefreshControl
                                refreshing={refreshing}
                                onRefresh={() => { setVisibleCount(10); onRefresh(); }}
                                tintColor={themeColors.secondary}
                            />
                        }
                        ListEmptyComponent={
                            !isLoading ? (
                                <View style={styles.emptyState}>
                                    <Ionicons name="home-outline" size={64} color={themeColors.textLight} />
                                    <Text style={[styles.emptyTitle, { color: themeColors.text }]}>
                                        No listings found
                                    </Text>
                                    <Text style={[styles.emptyText, { color: themeColors.textSecondary }]}>
                                        Try adjusting your search or filters.{'\n'}Be the first to post a listing!
                                    </Text>
                                    <TouchableOpacity
                                        style={[styles.postBtn, { backgroundColor: themeColors.secondary }]}
                                        onPress={onPostListing}
                                    >
                                        <Ionicons name="add" size={16} color="#fff" />
                                        <Text style={styles.postBtnText}>Post Listing</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : null
                        }
                        ListFooterComponent={
                            visibleCount < filteredListings.length ? (
                                <TouchableOpacity
                                    style={[styles.loadMoreBtn, { backgroundColor: themeColors.surface, borderColor: themeColors.border }]}
                                    onPress={() => setVisibleCount(c => c + 10)}
                                >
                                    <Ionicons name="chevron-down" size={18} color={themeColors.primary} />
                                    <Text style={[styles.loadMoreText, { color: themeColors.primary }]}>
                                        Load More ({filteredListings.length - visibleCount} more)
                                    </Text>
                                </TouchableOpacity>
                            ) : null
                        }
                        showsVerticalScrollIndicator={false}
                        onEndReachedThreshold={0.3}
                        onEndReached={() => {
                            if (visibleCount < filteredListings.length) {
                                setVisibleCount(c => c + 10);
                            }
                        }}
                    />
                )}
                </>
            )}

            {/* View Mode Toggle (Map / List) Airbnb style pill */}
            <TouchableOpacity 
                style={[styles.viewToggleBtn, { backgroundColor: themeColors.text }]}
                onPress={() => setViewMode(v => v === 'list' ? 'map' : 'list')}
                activeOpacity={0.8}
            >
                <Text style={[styles.viewToggleText, { color: themeColors.background }]}>
                    {viewMode === 'list' ? 'Map' : 'List'}
                </Text>
                <Ionicons 
                    name={viewMode === 'list' ? 'map' : 'list'} 
                    size={16} 
                    color={themeColors.background} 
                />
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
                onFavorite={handleFavoriteToggle}
                isFavorite={isFavorite}
                currentUserId={user?.id}
                onDelete={handleDelete}
                onEdit={onEditListing}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
        backgroundColor: colors.primary,
        paddingTop: Platform.OS === 'ios' ? 50 : (StatusBar.currentHeight || 0) + 10,
        paddingBottom: spacing.lg,
        borderBottomLeftRadius: 30,
        borderBottomRightRadius: 30,
        ...shadows.lg,
        zIndex: 10,
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        marginBottom: spacing.md,
    },
    logoContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
        backgroundColor: 'rgba(255,255,255,0.1)',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.15)',
    },
    logoImageWrapper: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.sm,
    },
    appName: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
    appNamePrimary: { color: '#fff', fontWeight: '800' }, // Kept white intentionally if header is dark/sky blue, but let's change if needed. Wait, in both modes the header is primary. Primary is Navy Blue in light mode (text should be white), Sky Blue in dark mode (text should be dark).
    appNameSecondary: { color: '#2DD4BF', fontWeight: '700' },
    tagline: { color: 'rgba(255,255,255,0.8)', fontSize: 10, marginTop: 0, fontWeight: '600', letterSpacing: 0.5 },
    headerRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    headerIconBtn: {
        padding: 8,
        backgroundColor: 'rgba(255,255,255,0.12)',
        borderRadius: 20,
    },
    avatar: {
        width: 40, height: 40, borderRadius: 20,
        backgroundColor: colors.secondary,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)',
    },
    avatarText: { color: colors.primary, fontWeight: '800', fontSize: 16 },
    loginBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        backgroundColor: 'rgba(255,255,255,0.12)',
        borderRadius: borderRadius.full,
    },
    loginBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: spacing.lg,
        paddingHorizontal: spacing.md,
        height: 46,
        borderRadius: borderRadius.xl,
        gap: spacing.sm,
        borderWidth: 1.5,
        borderColor: 'transparent',
    },
    searchBarFocused: {
        borderColor: '#2DD4BF',
    },
    searchInput: { flex: 1, height: '100%', fontSize: 15 },
    searchDivider: { width: 1, height: 18 },
    actionsBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: spacing.lg,
        paddingTop: spacing.sm,
        paddingBottom: spacing.xs,
    },
    resultsCount: { ...typography.bodySmall, color: colors.textSecondary },
    sortBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
    },
    sortBtnText: { ...typography.caption, fontWeight: '600', fontSize: 12 },
    listContent: {
        padding: spacing.lg,
        paddingTop: spacing.md,
        paddingBottom: 80,
    },
    emptyState: {
        alignItems: 'center',
        paddingTop: spacing.xxxxl,
        paddingHorizontal: spacing.xl,
        gap: spacing.sm,
    },
    emptyTitle: { ...typography.h3, textAlign: 'center', marginTop: spacing.sm },
    emptyText: { ...typography.body, textAlign: 'center', opacity: 0.7 },
    postBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        marginTop: spacing.md,
        paddingHorizontal: spacing.xl,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.xl,
    },
    postBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
    loadMoreBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        padding: spacing.md,
        marginVertical: spacing.lg,
        borderRadius: borderRadius.lg,
        borderWidth: 1,
    },
    loadMoreText: { ...typography.bodyMedium, fontWeight: '600' },
    viewToggleBtn: {
        position: 'absolute',
        bottom: 20,
        alignSelf: 'center',
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 24,
        ...shadows.xl,
        elevation: 8,
    },
    viewToggleText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 14,
    },
    radiusPillsContainer: {
        position: 'absolute',
        top: 20,
        left: 20,
        right: 80,
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        zIndex: 5,
    },
    radiusPill: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        ...shadows.sm,
        borderWidth: 1,
        borderColor: 'rgba(0,0,0,0.05)',
    },
    radiusPillText: {
        fontSize: 12,
        fontWeight: '700',
    },
});
