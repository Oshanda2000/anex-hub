import React, { useState, useEffect, useCallback } from 'react';
import {
    View,
    FlatList,
    Text,
    StyleSheet,
    ActivityIndicator,
    RefreshControl,
    StatusBar,
    TouchableOpacity
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography, shadows } from '../constants/theme';
import { BodimListing } from '../types';
import { getListings, getSavedListings } from '../utils/storage';
import { ListingCard } from '../components/ListingCard';
import { ListingDetailModal } from '../components/ListingDetailModal';

export function FavoritesScreen() {
    const [savedListings, setSavedListings] = useState<BodimListing[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [selectedListing, setSelectedListing] = useState<BodimListing | null>(null);

    const fetchFavorites = useCallback(async () => {
        try {
            const allListings = await getListings();
            const savedIds = await getSavedListings();

            const favorites = allListings.filter(l => savedIds.includes(l.id));
            setSavedListings(favorites);
        } catch (error) {
            console.error('Error fetching favorites:', error);
        } finally {
            setIsLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchFavorites();
    }, [fetchFavorites]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchFavorites();
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Saved Places</Text>
            </View>

            {isLoading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color={colors.primary} />
                </View>
            ) : (
                <FlatList
                    data={savedListings}
                    keyExtractor={item => item.id}
                    renderItem={({ item }) => (
                        <ListingCard
                            listing={item}
                            onPress={() => setSelectedListing(item)}
                        />
                    )}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.secondary} />
                    }
                    ListEmptyComponent={
                        <View style={styles.emptyState}>
                            <Ionicons name="heart-dislike-outline" size={64} color={colors.textLight} />
                            <Text style={styles.emptyTitle}>No saved places yet</Text>
                            <Text style={styles.emptyText}>Tap the heart icon on listings to save them here.</Text>
                        </View>
                    }
                />
            )}

            <ListingDetailModal
                visible={!!selectedListing}
                listing={selectedListing}
                onClose={() => setSelectedListing(null)}
                // We don't implement full favorite toggle here yet, or can re-use logic
                onFavorite={() => { }}
                isFavorite={true}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
        paddingTop: StatusBar.currentHeight || 40,
    },
    header: {
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        backgroundColor: colors.background,
    },
    title: {
        ...typography.h2,
        color: colors.text,
    },
    listContent: {
        padding: spacing.lg,
        paddingBottom: 100,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyState: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 100,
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
        paddingHorizontal: spacing.xl,
    },
});
