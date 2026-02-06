import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    Image,
    TouchableOpacity,
    StyleSheet,
    Linking,
    Alert,
    Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography, shadows } from '../constants/theme';
import { BodimListing, PROPERTY_TYPE_LABELS } from '../types';
import { toggleSavedListing, isListingSaved } from '../utils/storage';

interface ListingCardProps {
    listing: BodimListing;
    onPress?: () => void;
    onDelete?: (id: string) => void;
    compact?: boolean;
}

const { width: screenWidth } = Dimensions.get('window');

export function ListingCard({ listing, onPress, onDelete, compact = false }: ListingCardProps) {
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        checkSavedStatus();
    }, [listing.id]);

    const checkSavedStatus = async () => {
        const saved = await isListingSaved(listing.id);
        setIsSaved(saved);
    };

    const handleSave = async () => {
        const newStatus = await toggleSavedListing(listing.id);
        setIsSaved(newStatus);
    };

    const formatDate = (isoString: string): string => {
        const date = new Date(isoString);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    };

    const formatPrice = (price: number): string => {
        return `LKR ${price.toLocaleString()}`;
    };

    const handleCall = () => {
        Linking.openURL(`tel:${listing.contact}`);
    };

    const handleWhatsApp = () => {
        const phone = listing.contact.replace(/\D/g, '');
        const message = `Hi, I'm interested in "${listing.title}" listed on BodimFinder.`;
        Linking.openURL(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`);
    };

    const handleDelete = () => {
        Alert.alert(
            'Delete Listing',
            'Are you sure you want to delete this listing?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => onDelete?.(listing.id)
                },
            ]
        );
    };

    const getGenderColor = () => {
        if (listing.genderPreference === 'male') return colors.male;
        if (listing.genderPreference === 'female') return colors.female;
        return colors.primary;
    };

    const facilityIcons = [
        { key: 'wifi', icon: 'wifi', label: 'WiFi' },
        { key: 'parking', icon: 'car', label: 'Parking' },
        { key: 'kitchen', icon: 'restaurant', label: 'Kitchen' },
        { key: 'attachedBathroom', icon: 'water', label: 'Attached Bath' },
        { key: 'hotWater', icon: 'thermometer', label: 'Hot Water' },
        { key: 'airConditioning', icon: 'snow', label: 'A/C' },
    ];

    const activeFacilities = facilityIcons.filter(
        f => listing.facilities[f.key as keyof typeof listing.facilities]
    );

    if (compact) {
        return (
            <TouchableOpacity
                style={styles.compactCard}
                onPress={onPress}
                activeOpacity={0.9}
            >
                <View style={styles.compactImageContainer}>
                    {listing.images?.length > 0 ? (
                        <Image source={{ uri: listing.images[0] }} style={styles.compactImage} />
                    ) : (
                        <View style={styles.compactPlaceholder}>
                            <Ionicons name="home" size={32} color={colors.primaryLight} />
                        </View>
                    )}
                    {listing.isFeatured && (
                        <View style={styles.featuredBadgeSmall}>
                            <Ionicons name="star" size={10} color={colors.surface} />
                        </View>
                    )}
                </View>
                <View style={styles.compactContent}>
                    <Text style={styles.compactPrice}>{formatPrice(listing.price)}/mo</Text>
                    <Text style={styles.compactLocation} numberOfLines={1}>{listing.city}</Text>
                </View>
            </TouchableOpacity>
        );
    }

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={onPress}
            activeOpacity={0.95}
        >
            {/* Image Section */}
            <View style={styles.imageContainer}>
                {listing.images?.length > 0 ? (
                    <Image source={{ uri: listing.images[0] }} style={styles.image} resizeMode="cover" />
                ) : (
                    <View style={styles.placeholderImage}>
                        <Ionicons name="home" size={56} color={colors.primaryLight} />
                    </View>
                )}

                {/* Overlays */}
                <View style={styles.imageOverlay}>
                    {/* Top badges */}
                    <View style={styles.topBadges}>
                        {listing.isFeatured && (
                            <View style={styles.featuredBadge}>
                                <Ionicons name="star" size={12} color={colors.surface} />
                                <Text style={styles.featuredText}>Featured</Text>
                            </View>
                        )}
                        {listing.isVerified && (
                            <View style={styles.verifiedBadge}>
                                <Ionicons name="shield-checkmark" size={12} color={colors.surface} />
                                <Text style={styles.verifiedText}>Verified</Text>
                            </View>
                        )}
                    </View>

                    {/* Save Button */}
                    <TouchableOpacity
                        style={styles.saveButton}
                        onPress={handleSave}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                    >
                        <Ionicons
                            name={isSaved ? 'heart' : 'heart-outline'}
                            size={24}
                            color={isSaved ? colors.secondary : colors.surface}
                        />
                    </TouchableOpacity>
                </View>

                {/* Property Type Badge */}
                <View style={styles.typeBadge}>
                    <Text style={styles.typeBadgeText}>
                        {PROPERTY_TYPE_LABELS[listing.propertyType]}
                    </Text>
                </View>
            </View>

            {/* Content */}
            <View style={styles.content}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.headerLeft}>
                        <Text style={styles.price}>{formatPrice(listing.price)}</Text>
                        <Text style={styles.paymentDuration}>/ {listing.paymentDuration}</Text>
                    </View>
                    {onDelete && (
                        <TouchableOpacity style={styles.deleteButton} onPress={handleDelete}>
                            <Ionicons name="trash-outline" size={20} color={colors.error} />
                        </TouchableOpacity>
                    )}
                </View>

                {/* Title & Location */}
                <Text style={styles.title} numberOfLines={2}>{listing.title}</Text>
                <View style={styles.locationRow}>
                    <Ionicons name="location" size={14} color={colors.textMuted} />
                    <Text style={styles.location} numberOfLines={1}>
                        {listing.location}, {listing.city}
                    </Text>
                </View>

                {/* Quick Info */}
                <View style={styles.quickInfo}>
                    <View style={styles.infoItem}>
                        <Ionicons name="bed" size={16} color={colors.textSecondary} />
                        <Text style={styles.infoText}>{listing.details.bedrooms} Bed</Text>
                    </View>
                    <View style={styles.infoDivider} />
                    <View style={styles.infoItem}>
                        <Ionicons name="water" size={16} color={colors.textSecondary} />
                        <Text style={styles.infoText}>{listing.details.bathrooms} Bath</Text>
                    </View>
                    <View style={styles.infoDivider} />
                    <View style={styles.infoItem}>
                        <Ionicons
                            name={listing.genderPreference === 'male' ? 'male' : listing.genderPreference === 'female' ? 'female' : 'people'}
                            size={16}
                            color={getGenderColor()}
                        />
                        <Text style={[styles.infoText, { color: getGenderColor() }]}>
                            {listing.genderPreference === 'any' ? 'Anyone' : listing.genderPreference}
                        </Text>
                    </View>
                </View>

                {/* Facilities */}
                {activeFacilities.length > 0 && (
                    <View style={styles.facilitiesRow}>
                        {activeFacilities.slice(0, 4).map((facility) => (
                            <View key={facility.key} style={styles.facilityChip}>
                                <Ionicons name={facility.icon as any} size={12} color={colors.primary} />
                                <Text style={styles.facilityText}>{facility.label}</Text>
                            </View>
                        ))}
                        {activeFacilities.length > 4 && (
                            <View style={styles.moreFacilities}>
                                <Text style={styles.moreText}>+{activeFacilities.length - 4}</Text>
                            </View>
                        )}
                    </View>
                )}

                {/* Footer */}
                <View style={styles.footer}>
                    <View style={styles.footerLeft}>
                        <Ionicons name="time-outline" size={14} color={colors.textMuted} />
                        <Text style={styles.timeText}>{formatDate(listing.postedAt)}</Text>
                        {listing.views !== undefined && listing.views > 0 && (
                            <>
                                <Text style={styles.dotSeparator}>•</Text>
                                <Ionicons name="eye-outline" size={14} color={colors.textMuted} />
                                <Text style={styles.viewsText}>{listing.views}</Text>
                            </>
                        )}
                    </View>
                    <View style={styles.contactButtons}>
                        <TouchableOpacity style={styles.whatsappButton} onPress={handleWhatsApp}>
                            <Ionicons name="logo-whatsapp" size={18} color="#25D366" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.callButton} onPress={handleCall}>
                            <Ionicons name="call" size={16} color={colors.surface} />
                            <Text style={styles.callButtonText}>Call</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    card: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.xl,
        overflow: 'hidden',
        marginBottom: spacing.lg,
        ...shadows.md,
    },
    imageContainer: {
        height: 200,
        backgroundColor: colors.surfaceAlt,
    },
    image: {
        width: '100%',
        height: '100%',
    },
    placeholderImage: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.primaryLighter,
    },
    imageOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: spacing.md,
    },
    topBadges: {
        flexDirection: 'row',
        gap: spacing.xs,
    },
    featuredBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        backgroundColor: colors.featured,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.sm,
    },
    featuredText: {
        ...typography.caption,
        color: colors.surface,
        fontWeight: '600',
    },
    verifiedBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        backgroundColor: colors.verified,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.sm,
    },
    verifiedText: {
        ...typography.caption,
        color: colors.surface,
        fontWeight: '600',
    },
    saveButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(0,0,0,0.3)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    typeBadge: {
        position: 'absolute',
        bottom: spacing.md,
        left: spacing.md,
        backgroundColor: colors.surface,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.sm,
        ...shadows.sm,
    },
    typeBadgeText: {
        ...typography.caption,
        color: colors.text,
        fontWeight: '600',
    },
    content: {
        padding: spacing.lg,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.sm,
    },
    headerLeft: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    price: {
        ...typography.price,
        color: colors.primary,
    },
    paymentDuration: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        marginLeft: spacing.xs,
    },
    deleteButton: {
        padding: spacing.sm,
        marginRight: -spacing.sm,
    },
    title: {
        ...typography.h4,
        color: colors.text,
        marginBottom: spacing.xs,
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        marginBottom: spacing.md,
    },
    location: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        flex: 1,
    },
    quickInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: colors.surfaceAlt,
        padding: spacing.md,
        borderRadius: borderRadius.lg,
        marginBottom: spacing.md,
    },
    infoItem: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.xs,
    },
    infoText: {
        ...typography.bodySmall,
        fontWeight: '500',
        color: colors.textSecondary,
        textTransform: 'capitalize',
    },
    infoDivider: {
        width: 1,
        height: 20,
        backgroundColor: colors.border,
    },
    facilitiesRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.sm,
        marginBottom: spacing.md,
    },
    facilityChip: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        backgroundColor: colors.primaryLighter,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.full,
    },
    facilityText: {
        ...typography.caption,
        color: colors.primary,
        fontWeight: '500',
    },
    moreFacilities: {
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        backgroundColor: colors.surfaceAlt,
        borderRadius: borderRadius.full,
    },
    moreText: {
        ...typography.caption,
        color: colors.textSecondary,
        fontWeight: '600',
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingTop: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.borderLight,
    },
    footerLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
    },
    timeText: {
        ...typography.caption,
        color: colors.textMuted,
    },
    dotSeparator: {
        color: colors.textMuted,
        marginHorizontal: spacing.xs,
    },
    viewsText: {
        ...typography.caption,
        color: colors.textMuted,
    },
    contactButtons: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    whatsappButton: {
        width: 40,
        height: 40,
        borderRadius: borderRadius.md,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
    },
    callButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        backgroundColor: colors.primary,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.md,
    },
    callButtonText: {
        ...typography.bodySmall,
        color: colors.surface,
        fontWeight: '600',
    },
    // Compact styles
    compactCard: {
        width: (screenWidth - spacing.lg * 3) / 2,
        backgroundColor: colors.surface,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        marginBottom: spacing.md,
        ...shadows.sm,
    },
    compactImageContainer: {
        height: 100,
        backgroundColor: colors.surfaceAlt,
    },
    compactImage: {
        width: '100%',
        height: '100%',
    },
    compactPlaceholder: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.primaryLighter,
    },
    featuredBadgeSmall: {
        position: 'absolute',
        top: spacing.sm,
        left: spacing.sm,
        backgroundColor: colors.featured,
        padding: spacing.xs,
        borderRadius: borderRadius.full,
    },
    compactContent: {
        padding: spacing.sm,
    },
    compactPrice: {
        ...typography.bodyMedium,
        color: colors.primary,
        fontWeight: '700',
    },
    compactLocation: {
        ...typography.caption,
        color: colors.textSecondary,
        marginTop: spacing.xxs,
    },
});
