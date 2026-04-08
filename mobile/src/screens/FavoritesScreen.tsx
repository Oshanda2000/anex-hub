import React, { useState, useEffect, useCallback } from 'react';
import {
    View, FlatList, Text, StyleSheet,
    RefreshControl, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { spacing, borderRadius, typography } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { BodimListing } from '../types';
import { getSavedListings, toggleSavedListing, getSavedListingIds } from '../services/listings.service';
import { ListingCard } from '../components/ListingCard';
import { ListingDetailModal } from '../components/ListingDetailModal';
import { SkeletonList } from '../components/SkeletonCard';

interface FavoritesScreenProps {
    user: any;
}

export function FavoritesScreen({ user }: FavoritesScreenProps) {
    const { colors } = useTheme();
    const [savedListings, setSavedListings] = useState<BodimListing[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedListing, setSelectedListing] = useState<BodimListing | null>(null);
    const [isFavorite, setIsFavorite] = useState(true);
    const [savedIds, setSavedIds] = useState<string[]>([]);

    const fetchFavorites = useCallback(async () => {
        if (!user?.id) {
            setSavedListings([]);
            setIsLoading(false);
            setRefreshing(false);
            return;
        }
        try {
            const [listings, ids] = await Promise.all([
                getSavedListings(user.id),
                getSavedListingIds(user.id),
            ]);
            setSavedListings(listings);
            setSavedIds(ids);
        } catch (error) {
            console.error('Error fetching favorites:', error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    }, [user]);

    useEffect(() => { fetchFavorites(); }, [fetchFavorites]);

    const onRefresh = () => { setRefreshing(true); fetchFavorites(); };

    const handleSelectListing = (listing: BodimListing) => {
        setSelectedListing(listing);
        setIsFavorite(savedIds.includes(listing.id));
    };

    const handleFavoriteToggle = async (id: string) => {
        if (!user?.id) return;
        const newState = await toggleSavedListing(user.id, id, savedIds.includes(id));
        if (!newState) {
            // Un-saved → remove from list
            setSavedListings(prev => prev.filter(l => l.id !== id));
            setSavedIds(prev => prev.filter(sid => sid !== id));
            setSelectedListing(null);
        } else {
            setSavedIds(prev => [...prev, id]);
        }
        setIsFavorite(newState);
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.header, { backgroundColor: colors.background }]}>
                <Text style={[styles.title, { color: colors.text }]}>Saved Places</Text>
                {savedListings.length > 0 && (
                    <View style={[styles.countBadge, { backgroundColor: colors.primaryLighter }]}>
                        <Text style={[styles.countText, { color: colors.primary }]}>{savedListings.length}</Text>
                    </View>
                )}
            </View>

            {isLoading ? (
                <View style={styles.listContent}>
                    <SkeletonList count={2} />
                </View>
            ) : !user ? (
                <View style={styles.emptyState}>
                    <Ionicons name="person-circle-outline" size={72} color={colors.textMuted} />
                    <Text style={[styles.emptyTitle, { color: colors.text }]}>Sign in to see saved places</Text>
                    <Text style={[styles.emptyText, { color: colors.textSecondary }]}>Your saved listings will appear here.</Text>
                </View>
            ) : (
                <FlatList
                    data={savedListings}
                    keyExtractor={item => item.id}
                    renderItem={({ item }) => (
                        <ListingCard
                            listing={item}
                            userId={user?.id}
                            onPress={() => handleSelectListing(item)}
                        />
                    )}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Ionicons name="heart-dislike-outline" size={72} color={colors.textMuted} />
                            <Text style={[styles.emptyTitle, { color: colors.text }]}>No saved places yet</Text>
                            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                                Tap the ♥ on any listing to save it here.
                            </Text>
                        </View>
                    }
                />
            )}

            <ListingDetailModal
                visible={!!selectedListing}
                listing={selectedListing}
                onClose={() => setSelectedListing(null)}
                onFavorite={handleFavoriteToggle}
                isFavorite={isFavorite}
                currentUserId={user?.id}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, paddingTop: StatusBar.currentHeight || 40 },
    header: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.sm,
    },
    title: { ...typography.h2 },
    countBadge: {
        paddingHorizontal: 10, paddingVertical: 2,
        borderRadius: borderRadius.full,
    },
    countText: { ...typography.caption, fontWeight: '700' },
    listContent: { padding: spacing.lg, paddingBottom: 100 },
    emptyState: {
        alignItems: 'center', justifyContent: 'center',
        marginTop: 80, paddingHorizontal: spacing.xl, gap: spacing.sm,
    },
    emptyTitle: { ...typography.h3, textAlign: 'center' },
    emptyText: {
        ...typography.body, textAlign: 'center',
        paddingHorizontal: spacing.xl,
    },
});
