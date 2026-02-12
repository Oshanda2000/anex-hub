import React, { useState } from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    Image,
    Dimensions,
    Linking,
    Share,
    Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography, shadows } from '../constants/theme';
import { BodimListing, PROPERTY_TYPE_LABELS } from '../types';

const { width } = Dimensions.get('window');

interface ListingDetailModalProps {
    listing: BodimListing | null;
    visible: boolean;
    onClose: () => void;
    onFavorite?: (id: string) => void;
    isFavorite?: boolean;
}

export function ListingDetailModal({ listing, visible, onClose, onFavorite, isFavorite }: ListingDetailModalProps) {
    if (!listing) return null;

    const [activeImageIndex, setActiveImageIndex] = useState(0);

    const handleCall = () => {
        Linking.openURL(`tel:${listing.contact}`);
    };

    const handleWhatsApp = () => {
        const phone = listing.contact.replace(/\D/g, '');
        const message = `Hi, I'm interested in "${listing.title}" listed on BodimFinder.`;
        Linking.openURL(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`).catch(() => {
            Alert.alert('Error', 'WhatsApp not installed or invalid number');
        });
    };

    const handleShare = async () => {
        try {
            await Share.share({
                message: `Check out this listing: ${listing.title} - LKR ${listing.price.toLocaleString()}/month`,
            });
        } catch (error) {
            console.error(error);
        }
    };

    const onScroll = (event: any) => {
        const slideSize = event.nativeEvent.layoutMeasurement.width;
        const index = event.nativeEvent.contentOffset.x / slideSize;
        setActiveImageIndex(Math.round(index));
    };

    return (
        <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
            <View style={styles.container}>
                {/* Header Actions Overlay */}
                <View style={styles.headerActions}>
                    <TouchableOpacity style={styles.iconButton} onPress={onClose}>
                        <Ionicons name="arrow-back" size={24} color={colors.text} />
                    </TouchableOpacity>
                    <View style={styles.rightActions}>
                        <TouchableOpacity style={styles.iconButton} onPress={handleShare}>
                            <Ionicons name="share-social-outline" size={24} color={colors.text} />
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={styles.iconButton}
                            onPress={() => onFavorite && onFavorite(listing.id)}
                        >
                            <Ionicons
                                name={isFavorite ? 'heart' : 'heart-outline'}
                                size={24}
                                color={isFavorite ? colors.secondary : colors.text}
                            />
                        </TouchableOpacity>
                    </View>
                </View>

                <ScrollView showsVerticalScrollIndicator={false}>
                    {/* Image Gallery */}
                    <View style={styles.galleryContainer}>
                        <ScrollView
                            horizontal
                            pagingEnabled
                            showsHorizontalScrollIndicator={false}
                            onScroll={onScroll}
                            scrollEventThrottle={16}
                        >
                            {listing.images && listing.images.length > 0 ? (
                                listing.images.map((img, i) => (
                                    <Image
                                        key={i}
                                        source={{ uri: img }}
                                        style={styles.galleryImage}
                                        resizeMode="cover"
                                    />
                                ))
                            ) : (
                                <View style={styles.galleryPlaceholder}>
                                    <Ionicons name="image-outline" size={64} color={colors.textMuted} />
                                </View>
                            )}
                        </ScrollView>

                        {/* Pagination Dots */}
                        {listing.images && listing.images.length > 1 && (
                            <View style={styles.pagination}>
                                {listing.images.map((_, i) => (
                                    <View
                                        key={i}
                                        style={[
                                            styles.dot,
                                            i === activeImageIndex && styles.dotActive
                                        ]}
                                    />
                                ))}
                            </View>
                        )}
                    </View>

                    {/* Content */}
                    <View style={styles.content}>
                        <View style={styles.titleRow}>
                            <View>
                                <Text style={styles.price}>LKR {listing.price.toLocaleString()} <Text style={styles.period}>/ month</Text></Text>
                                <Text style={styles.title}>{listing.title}</Text>
                            </View>
                            <View style={styles.typeBadge}>
                                <Text style={styles.typeText}>{PROPERTY_TYPE_LABELS[listing.propertyType]}</Text>
                            </View>
                        </View>

                        <View style={styles.locationRow}>
                            <Ionicons name="location-sharp" size={18} color={colors.primary} />
                            <Text style={styles.locationText}>{listing.location}, {listing.city}</Text>
                        </View>

                        <View style={styles.divider} />

                        {/* Quick Specs */}
                        <View style={styles.specsGrid}>
                            <View style={styles.specItem}>
                                <Ionicons name="bed-outline" size={24} color={colors.textSecondary} />
                                <Text style={styles.specValue}>{listing.details.bedrooms || 1} Beds</Text>
                            </View>
                            <View style={styles.specItem}>
                                <Ionicons name="water-outline" size={24} color={colors.textSecondary} />
                                <Text style={styles.specValue}>{listing.details.bathrooms || 1} Baths</Text>
                            </View>
                            <View style={styles.specItem}>
                                <Ionicons name="calendar-outline" size={24} color={colors.textSecondary} />
                                <Text style={styles.specValue}>{listing.paymentDuration}</Text>
                            </View>
                            <View style={styles.specItem}>
                                <Ionicons
                                    name={listing.genderPreference === 'male' ? 'male-outline' : listing.genderPreference === 'female' ? 'female-outline' : 'people-outline'}
                                    size={24}
                                    color={listing.genderPreference === 'female' ? colors.female : listing.genderPreference === 'male' ? colors.male : colors.textSecondary}
                                />
                                <Text style={styles.specValue}>{listing.genderPreference}</Text>
                            </View>
                        </View>

                        <View style={styles.divider} />

                        {/* Description */}
                        <Text style={styles.sectionTitle}>Description</Text>
                        <Text style={styles.description}>{listing.description}</Text>

                        <View style={styles.divider} />

                        {/* Details */}
                        <Text style={styles.sectionTitle}>Details</Text>
                        {listing.deposit && (
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Deposit Amount</Text>
                                <Text style={styles.detailValue}>LKR {listing.deposit.toLocaleString()}</Text>
                            </View>
                        )}
                        {listing.availableFrom && (
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Available From</Text>
                                <Text style={styles.detailValue}>{new Date(listing.availableFrom).toDateString()}</Text>
                            </View>
                        )}
                        <View style={styles.detailRow}>
                            <Text style={styles.detailLabel}>Student Only</Text>
                            <Text style={styles.detailValue}>{listing.studentOnly ? 'Yes' : 'No'}</Text>
                        </View>
                        {listing.waterBill && (
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Water Bill</Text>
                                <Text style={styles.detailValue}>{listing.waterBill === 'included' ? 'Included' : 'Separate'}</Text>
                            </View>
                        )}
                        {listing.electricityBill && (
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Electricity Bill</Text>
                                <Text style={styles.detailValue}>{listing.electricityBill === 'included' ? 'Included' : 'Separate'}</Text>
                            </View>
                        )}

                        <View style={styles.divider} />

                        {/* Facilities */}
                        <Text style={styles.sectionTitle}>Amenities</Text>
                        <View style={styles.facilitiesGrid}>
                            {Object.entries(listing.facilities).map(([key, value]) => {
                                if (!value) return null;
                                return (
                                    <View key={key} style={styles.facilityItem}>
                                        <Ionicons name="checkmark-circle" size={16} color={colors.success} />
                                        <Text style={styles.facilityLabel}>
                                            {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                        </Text>
                                    </View>
                                );
                            })}
                        </View>

                        <View style={{ height: 100 }} />
                    </View>
                </ScrollView>

                {/* Bottom Bar */}
                <View style={styles.bottomBar}>
                    <TouchableOpacity style={styles.whatsappButton} onPress={handleWhatsApp}>
                        <Ionicons name="logo-whatsapp" size={20} color="#fff" />
                        <Text style={styles.whatsappText}>WhatsApp</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={styles.callActionButton} onPress={handleCall}>
                        <Ionicons name="call" size={20} color="#fff" />
                        <Text style={styles.callActionText}>Call Now</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: colors.background,
    },
    headerActions: {
        position: 'absolute',
        top: 40,
        left: 0,
        right: 0,
        zIndex: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: spacing.lg,
    },
    rightActions: {
        flexDirection: 'row',
        gap: spacing.sm,
    },
    iconButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.9)',
        alignItems: 'center',
        justifyContent: 'center',
        ...shadows.sm,
    },
    galleryContainer: {
        height: 300,
        backgroundColor: colors.surfaceAlt,
    },
    galleryImage: {
        width: width,
        height: 300,
    },
    galleryPlaceholder: {
        width: width,
        height: 300,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: colors.surfaceAlt,
    },
    pagination: {
        position: 'absolute',
        bottom: spacing.lg,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'center',
        gap: spacing.xs,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: 'rgba(255,255,255,0.5)',
    },
    dotActive: {
        backgroundColor: colors.surface,
        width: 20,
    },
    content: {
        padding: spacing.lg,
        backgroundColor: colors.surface,
        borderTopLeftRadius: borderRadius.xl,
        borderTopRightRadius: borderRadius.xl,
        marginTop: -borderRadius.xl,
    },
    titleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: spacing.sm,
    },
    price: {
        ...typography.h2,
        color: colors.primary,
    },
    period: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        fontWeight: 'normal',
    },
    title: {
        ...typography.h3,
        color: colors.text,
        marginTop: spacing.xs,
    },
    typeBadge: {
        backgroundColor: colors.primaryLighter,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.xs,
        borderRadius: borderRadius.md,
    },
    typeText: {
        ...typography.caption,
        color: colors.primary,
        fontWeight: 'bold',
    },
    locationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        marginTop: spacing.xs,
    },
    locationText: {
        ...typography.bodyMedium,
        color: colors.textSecondary,
    },
    divider: {
        height: 1,
        backgroundColor: colors.border,
        marginVertical: spacing.lg,
    },
    specsGrid: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: colors.surfaceAlt,
        padding: spacing.md,
        borderRadius: borderRadius.lg,
    },
    specItem: {
        alignItems: 'center',
        gap: spacing.xs,
    },
    specValue: {
        ...typography.caption,
        color: colors.text,
        marginTop: 4,
        fontWeight: '600',
        textTransform: 'capitalize',
    },
    sectionTitle: {
        ...typography.h4,
        color: colors.text,
        marginBottom: spacing.md,
    },
    description: {
        ...typography.body,
        color: colors.textSecondary,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: spacing.sm,
    },
    detailLabel: {
        ...typography.bodyMedium,
        color: colors.textSecondary,
    },
    detailValue: {
        ...typography.bodyMedium,
        color: colors.text,
        fontWeight: '600',
    },
    facilitiesGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: spacing.md,
    },
    facilityItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.xs,
        width: '45%',
    },
    facilityLabel: {
        ...typography.bodySmall,
        color: colors.text,
    },
    bottomBar: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        padding: spacing.lg,
        paddingTop: spacing.md,
        backgroundColor: colors.surface,
        borderTopWidth: 1,
        borderTopColor: colors.borderLight,
        flexDirection: 'row',
        gap: spacing.md,
        ...shadows.lg,
    },
    whatsappButton: {
        flex: 1,
        backgroundColor: '#25D366',
        paddingVertical: spacing.md,
        borderRadius: borderRadius.lg,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: spacing.sm,
    },
    whatsappText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
    callActionButton: {
        flex: 1,
        backgroundColor: colors.primary,
        paddingVertical: spacing.md,
        borderRadius: borderRadius.lg,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: spacing.sm,
    },
    callActionText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 16,
    },
});
