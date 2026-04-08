import React, { useState, useEffect } from 'react';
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
    Alert,
    ActivityIndicator,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { spacing, borderRadius, typography, shadows } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { BodimListing, PROPERTY_TYPE_LABELS } from '../types';
import { incrementListingViews } from '../services/listings.service';
import { useRewardedAd } from '../hooks/useRewardedAd';
import { useStripe } from '@stripe/stripe-react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';

const { width } = Dimensions.get('window');

interface ListingDetailModalProps {
    listing: BodimListing | null;
    visible: boolean;
    onClose: () => void;
    onFavorite?: (id: string) => void;
    isFavorite?: boolean;
    currentUserId?: string;
    onEdit?: (listing: BodimListing) => void;
    onDelete?: (id: string) => void;
}

// ── Full-screen image zoom modal ─────────────────────────────
function ImageZoomModal({ uri, visible, onClose }: { uri: string; visible: boolean; onClose: () => void }) {
    return (
        <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
            <View style={zoomStyles.overlay}>
                <TouchableOpacity style={zoomStyles.closeBtn} onPress={onClose}>
                    <Ionicons name="close" size={28} color="#fff" />
                </TouchableOpacity>
                <Image source={{ uri }} style={zoomStyles.image} resizeMode="contain" />
            </View>
        </Modal>
    );
}

const zoomStyles = StyleSheet.create({
    overlay: {
        flex: 1, backgroundColor: 'rgba(0,0,0,0.95)',
        alignItems: 'center', justifyContent: 'center',
    },
    closeBtn: {
        position: 'absolute', top: 48, right: 20, zIndex: 10,
        backgroundColor: 'rgba(255,255,255,0.15)',
        borderRadius: 20, padding: 8,
    },
    image: { width, height: width * 1.2 },
});

// ── Facility Icon Map ─────────────────────────────────────────
const FACILITY_ICONS: Record<string, { icon: string; label: string; color: string }> = {
    wifi:             { icon: 'wifi',            label: 'WiFi',         color: '#3B82F6' },
    parking:          { icon: 'car',             label: 'Parking',      color: '#6366F1' },
    kitchen:          { icon: 'restaurant',      label: 'Kitchen',      color: '#F59E0B' },
    attachedBathroom: { icon: 'water',           label: 'Bathroom',     color: '#0EA5E9' },
    hotWater:         { icon: 'thermometer',     label: 'Hot Water',    color: '#EF4444' },
    airConditioning:  { icon: 'snow',            label: 'A/C',          color: '#06B6D4' },
    washingMachine:   { icon: 'shirt',           label: 'Washing',      color: '#8B5CF6' },
    tv:               { icon: 'tv',              label: 'TV',           color: '#10B981' },
    fridge:           { icon: 'cube-outline',    label: 'Fridge',       color: '#64748B' },
    security:         { icon: 'shield-checkmark',label: 'Security',     color: '#22C55E' },
    cctv:             { icon: 'videocam',        label: 'CCTV',         color: '#F97316' },
    privateEntrance:  { icon: 'key',             label: 'Pvt Entry',    color: '#A855F7' },
};

// ── Main Modal ───────────────────────────────────────────────
export function ListingDetailModal({
    listing, visible, onClose, onFavorite, isFavorite,
    currentUserId, onEdit, onDelete,
}: ListingDetailModalProps) {
    const { colors } = useTheme();
    const [activeImageIndex, setActiveImageIndex] = useState(0);
    const [zoomedImage, setZoomedImage] = useState<string | null>(null);
    const [contactRevealed, setContactRevealed] = useState(false);
    const [revealLoading, setRevealLoading] = useState(false);

    const { showRewardedAd, isLoading: adLoading } = useRewardedAd();
    const { initPaymentSheet, presentPaymentSheet } = useStripe();

    // Reset reveal state when a different listing opens
    useEffect(() => {
        setContactRevealed(false);
        setRevealLoading(false);
    }, [listing?.id]);

    // Increment view count when modal opens
    useEffect(() => {
        if (visible && listing?.id) {
            incrementListingViews(listing.id).catch(() => { /* silent */ });
        }
    }, [visible, listing?.id]);

    if (!listing) return null;

    const isOwner = currentUserId && currentUserId === listing.userId;

    const handleCall = () => Linking.openURL(`tel:${listing.contact}`);

    const handleWhatsApp = () => {
        const phone = listing.contact.replace(/\D/g, '');
        const message = `Hi, I'm interested in "${listing.title}" listed on ANEX HUB.`;
        Linking.openURL(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`).catch(() =>
            Alert.alert('Error', 'WhatsApp not available')
        );
    };

    const handleShare = async () => {
        try {
            await Share.share({
                message: `🏠 ${listing.title}\n📍 ${listing.location}, ${listing.city}\n💰 LKR ${listing.price > 0 ? listing.price.toLocaleString() : 'Contact for price'}/month\n\nFound on ANEX HUB`,
            });
        } catch { /* ignore */ }
    };

    const handleDeleteConfirm = () => {
        Alert.alert(
            'Delete Listing',
            'This will permanently remove your listing. Continue?',
            [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Delete', style: 'destructive', onPress: () => { onDelete?.(listing.id); onClose(); } },
            ]
        );
    };

    const handleRevealContact = async () => {
        setRevealLoading(true);
        await showRewardedAd(() => {
            setContactRevealed(true);
        });
        setRevealLoading(false);
    };

    const handleStripePayment = async () => {
        setRevealLoading(true);
        try {
            // In a production app, fetch clientSecret from your backend
            // const response = await fetch('YOUR_BACKEND/create-payment-intent', { method: 'POST' });
            // const { clientSecret } = await response.json();
            
            Alert.alert(
                "Stripe Checkout",
                "Native Payment Gateway UI will appear here.\n(Simulating success for now, as backend clientSecret is needed)",
                [
                    { text: "Cancel", style: "cancel" },
                    { 
                        text: "Simulate Success", 
                        onPress: () => {
                            setContactRevealed(true);
                        }
                    }
                ]
            );
        } catch (error) {
            Alert.alert("Error", "Payment failed");
        } finally {
            setRevealLoading(false);
        }
    };

    const onScroll = (event: any) => {
        const slideSize = event.nativeEvent.layoutMeasurement.width;
        const index = event.nativeEvent.contentOffset.x / slideSize;
        setActiveImageIndex(Math.round(index));
    };

    const priceLabel = listing.price > 0
        ? `LKR ${listing.price.toLocaleString()}`
        : 'Contact for Price';

    const duration = listing.paymentDuration
        ? listing.paymentDuration.charAt(0).toUpperCase() + listing.paymentDuration.slice(1)
        : 'Monthly';

    const activeFacilities = Object.entries(listing.facilities)
        .filter(([, v]) => v)
        .map(([k]) => FACILITY_ICONS[k])
        .filter(Boolean);

    return (
        <>
            <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
                <View style={[styles.container, { backgroundColor: colors.background }]}>

                    {/* Header Overlay — floats above image */}
                    <View style={styles.headerActions}>
                        <TouchableOpacity
                            style={[styles.iconButton, { backgroundColor: 'rgba(0,0,0,0.4)' }]}
                            onPress={onClose}
                        >
                            <Ionicons name="arrow-back" size={22} color="#fff" />
                        </TouchableOpacity>
                        <View style={styles.rightActions}>
                            {isOwner && onEdit && (
                                <TouchableOpacity
                                    style={[styles.iconButton, { backgroundColor: 'rgba(0,0,0,0.4)' }]}
                                    onPress={() => { onClose(); onEdit(listing); }}
                                >
                                    <Ionicons name="create-outline" size={20} color="#fff" />
                                </TouchableOpacity>
                            )}
                            {isOwner && onDelete && (
                                <TouchableOpacity
                                    style={[styles.iconButton, { backgroundColor: 'rgba(0,0,0,0.4)' }]}
                                    onPress={handleDeleteConfirm}
                                >
                                    <Ionicons name="trash-outline" size={20} color="#ff6b6b" />
                                </TouchableOpacity>
                            )}
                            <TouchableOpacity
                                style={[styles.iconButton, { backgroundColor: 'rgba(0,0,0,0.4)' }]}
                                onPress={handleShare}
                            >
                                <Ionicons name="share-social-outline" size={20} color="#fff" />
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.iconButton, { backgroundColor: 'rgba(0,0,0,0.4)' }]}
                                onPress={() => onFavorite && onFavorite(listing.id)}
                            >
                                <Ionicons
                                    name={isFavorite ? 'heart' : 'heart-outline'}
                                    size={20}
                                    color={isFavorite ? '#ef4444' : '#fff'}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {/* Image Gallery */}
                        <View style={styles.galleryContainer}>
                            <ScrollView
                                horizontal pagingEnabled
                                showsHorizontalScrollIndicator={false}
                                onScroll={onScroll}
                                scrollEventThrottle={16}
                            >
                                {listing.images?.length > 0 ? (
                                    listing.images.map((img, i) => (
                                        <TouchableOpacity key={i} onPress={() => setZoomedImage(img)} activeOpacity={0.9}>
                                            <Image source={{ uri: img }} style={styles.galleryImage} resizeMode="cover" />
                                        </TouchableOpacity>
                                    ))
                                ) : (
                                    <View style={[styles.galleryPlaceholder, { backgroundColor: colors.surfaceAlt }]}>
                                        <Ionicons name="home-outline" size={64} color={colors.textMuted} />
                                        <Text style={[styles.noImageText, { color: colors.textMuted }]}>No photos added</Text>
                                    </View>
                                )}
                            </ScrollView>

                            {/* Gradient at bottom of gallery */}
                            <LinearGradient
                                colors={['transparent', 'rgba(0,0,0,0.5)']}
                                style={styles.galleryGradient}
                                pointerEvents="none"
                            />

                            {/* Tap to zoom hint */}
                            {listing.images?.length > 0 && (
                                <View style={styles.zoomHint}>
                                    <Ionicons name="expand-outline" size={11} color="#fff" />
                                    <Text style={styles.zoomHintText}>Tap to zoom</Text>
                                </View>
                            )}

                            {/* Pagination Dots */}
                            {listing.images?.length > 1 && (
                                <View style={styles.pagination}>
                                    {listing.images.map((_, i) => (
                                        <View key={i} style={[
                                            styles.dot,
                                            i === activeImageIndex && styles.dotActive,
                                        ]} />
                                    ))}
                                </View>
                            )}

                            {/* Image count badge */}
                            {listing.images?.length > 1 && (
                                <View style={[styles.imageBadge, { backgroundColor: 'rgba(0,0,0,0.5)' }]}>
                                    <Ionicons name="images-outline" size={12} color="#fff" />
                                    <Text style={styles.imageBadgeText}>
                                        {activeImageIndex + 1}/{listing.images.length}
                                    </Text>
                                </View>
                            )}
                        </View>

                        {/* Content Card */}
                        <View style={[styles.content, { backgroundColor: colors.surface }]}>

                            {/* Price & Title */}
                            <View style={styles.titleSection}>
                                <View style={styles.priceRow}>
                                    <Text style={[styles.price, { color: listing.price > 0 ? colors.primary : '#f59e0b' }]}>
                                        {priceLabel}
                                    </Text>
                                    {listing.price > 0 && (
                                        <Text style={[styles.period, { color: colors.textSecondary }]}>
                                            / {duration}
                                        </Text>
                                    )}
                                    <View style={{ flex: 1 }} />
                                    <View style={[styles.typeBadge, { backgroundColor: colors.primaryLighter }]}>
                                        <Text style={[styles.typeText, { color: colors.primary }]}>
                                            {PROPERTY_TYPE_LABELS[listing.propertyType]}
                                        </Text>
                                    </View>
                                </View>
                                <Text style={[styles.title, { color: colors.text }]}>{listing.title}</Text>

                                <View style={styles.locationRow}>
                                    <Ionicons name="location-sharp" size={15} color={colors.primary} />
                                    <Text style={[styles.locationText, { color: colors.textSecondary }]}>
                                        {listing.location}, {listing.city}
                                    </Text>
                                </View>

                                {listing.views != null && (
                                    <View style={styles.viewsRow}>
                                        <Ionicons name="eye-outline" size={13} color={colors.textMuted} />
                                        <Text style={[styles.viewsText, { color: colors.textMuted }]}>
                                            {(listing.views ?? 0) + 1} views
                                        </Text>
                                    </View>
                                )}
                            </View>

                            <View style={[styles.divider, { backgroundColor: colors.border }]} />

                            {/* Quick Specs */}
                            <View style={[styles.specsGrid, { backgroundColor: colors.surfaceAlt }]}>
                                <View style={styles.specItem}>
                                    <Ionicons name="bed-outline" size={22} color={colors.primary} />
                                    <Text style={[styles.specValue, { color: colors.text }]}>
                                        {listing.details.bedrooms || 1} Beds
                                    </Text>
                                </View>
                                <View style={[styles.specDivider, { backgroundColor: colors.border }]} />
                                <View style={styles.specItem}>
                                    <Ionicons name="water-outline" size={22} color={colors.primary} />
                                    <Text style={[styles.specValue, { color: colors.text }]}>
                                        {listing.details.bathrooms || 1} Baths
                                    </Text>
                                </View>
                                <View style={[styles.specDivider, { backgroundColor: colors.border }]} />
                                <View style={styles.specItem}>
                                    <Ionicons name="calendar-outline" size={22} color={colors.primary} />
                                    <Text style={[styles.specValue, { color: colors.text }]}>{duration}</Text>
                                </View>
                                <View style={[styles.specDivider, { backgroundColor: colors.border }]} />
                                <View style={styles.specItem}>
                                    <Ionicons
                                        name={
                                            listing.genderPreference === 'male'  ? 'male-outline' :
                                            listing.genderPreference === 'female' ? 'female-outline' :
                                                                                    'people-outline'
                                        }
                                        size={22}
                                        color={
                                            listing.genderPreference === 'female' ? '#f472b6' :
                                            listing.genderPreference === 'male'   ? '#60a5fa' :
                                                                                    colors.primary
                                        }
                                    />
                                    <Text style={[styles.specValue, { color: colors.text, textTransform: 'capitalize' }]}>
                                        {listing.genderPreference === 'any' ? 'Anyone' : listing.genderPreference}
                                    </Text>
                                </View>
                            </View>

                            <View style={[styles.divider, { backgroundColor: colors.border }]} />

                            {/* Facilities Icons */}
                            {activeFacilities.length > 0 && (
                                <>
                                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Amenities</Text>
                                    <View style={styles.facilitiesGrid}>
                                        {activeFacilities.map((f, idx) => (
                                            <View key={idx} style={[styles.facilityItem, { backgroundColor: colors.surfaceAlt }]}>
                                                <View style={[styles.facilityIconBg, { backgroundColor: `${f.color}18` }]}>
                                                    <Ionicons name={f.icon as any} size={18} color={f.color} />
                                                </View>
                                                <Text style={[styles.facilityLabel, { color: colors.textSecondary }]}>
                                                    {f.label}
                                                </Text>
                                            </View>
                                        ))}
                                    </View>
                                    <View style={[styles.divider, { backgroundColor: colors.border }]} />
                                </>
                            )}

                            {/* Description */}
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>Description</Text>
                            <Text style={[styles.description, { color: colors.textSecondary }]}>
                                {listing.description || 'No description provided.'}
                            </Text>

                            <View style={[styles.divider, { backgroundColor: colors.border }]} />

                            {/* Details */}
                            <Text style={[styles.sectionTitle, { color: colors.text }]}>Details</Text>

                            {listing.deposit != null && listing.deposit > 0 && (
                                <View style={styles.detailRow}>
                                    <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Deposit</Text>
                                    <Text style={[styles.detailValue, { color: colors.text }]}>
                                        LKR {listing.deposit.toLocaleString()}
                                    </Text>
                                </View>
                            )}

                            {listing.waterBill && (
                                <View style={styles.detailRow}>
                                    <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Water Bill</Text>
                                    <Text style={[styles.detailValue, { color: colors.text }]}>
                                        {listing.waterBill === 'included' ? '✅ Included' : '💰 Separate'}
                                    </Text>
                                </View>
                            )}

                            {listing.electricityBill && (
                                <View style={styles.detailRow}>
                                    <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Electricity</Text>
                                    <Text style={[styles.detailValue, { color: colors.text }]}>
                                        {listing.electricityBill === 'included' ? '✅ Included' : '💰 Separate'}
                                    </Text>
                                </View>
                            )}

                            <View style={styles.detailRow}>
                                <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Furnishing</Text>
                                <Text style={[styles.detailValue, { color: colors.text, textTransform: 'capitalize' }]}>
                                    {(listing.furnishingStatus || 'not_furnished').replace('_', ' ')}
                                </Text>
                            </View>

                            <View style={styles.detailRow}>
                                <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Student Only</Text>
                                <Text style={[styles.detailValue, { color: colors.text }]}>
                                    {listing.studentOnly ? '✅ Yes' : 'No'}
                                </Text>
                            </View>

                            {listing.contactName && (
                                <View style={styles.detailRow}>
                                    <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>Contact Person</Text>
                                    <Text style={[styles.detailValue, { color: colors.text }]}>{listing.contactName}</Text>
                                </View>
                            )}

                            {/* Map Location Preview */}
                            {listing.coordinates && (
                                <>
                                    <View style={[styles.divider, { backgroundColor: colors.border }]} />
                                    <Text style={[styles.sectionTitle, { color: colors.text }]}>Exact Location</Text>
                                    <View style={styles.mapPreviewContainer}>
                                        <MapView
                                            style={styles.mapPreview}
                                            provider={PROVIDER_GOOGLE}
                                            scrollEnabled={false}
                                            zoomEnabled={false}
                                            pitchEnabled={false}
                                            rotateEnabled={false}
                                            initialRegion={{
                                                latitude: listing.coordinates.latitude,
                                                longitude: listing.coordinates.longitude,
                                                latitudeDelta: 0.01,
                                                longitudeDelta: 0.01,
                                            }}
                                        >
                                            <Marker coordinate={listing.coordinates} />
                                        </MapView>
                                    </View>
                                </>
                            )}

                            {/* ── Contact Reveal Section ─────────────────────── */}
                            <View style={[styles.divider, { backgroundColor: colors.border }]} />

                            {!contactRevealed ? (
                                <View style={[styles.revealCard, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                                    <View style={styles.revealLock}>
                                        <Ionicons name="lock-closed" size={28} color={colors.textMuted} />
                                    </View>
                                    <Text style={[styles.revealTitle, { color: colors.text }]}>
                                        Contact Number Hidden
                                    </Text>
                                    <Text style={[styles.revealDesc, { color: colors.textSecondary }]}>
                                        Watch a short ad to reveal the owner's contact number for free.
                                    </Text>
                                    
                                    <View style={{ flexDirection: 'row', gap: spacing.md, width: '100%', marginTop: spacing.xs }}>
                                        <TouchableOpacity
                                            style={[styles.revealBtn, { backgroundColor: colors.primary, flex: 1, paddingHorizontal: 0 }]}
                                            onPress={handleStripePayment}
                                            disabled={revealLoading}
                                            activeOpacity={0.85}
                                        >
                                            <Ionicons name="card" size={18} color="#fff" />
                                            <Text style={styles.revealBtnText}>Pay Rs 50</Text>
                                        </TouchableOpacity>
                                        
                                        <TouchableOpacity
                                            style={[styles.revealBtn, { backgroundColor: '#F59E0B', flex: 1.5, paddingHorizontal: 0 }]}
                                            onPress={handleRevealContact}
                                            disabled={revealLoading || adLoading}
                                            activeOpacity={0.85}
                                        >
                                            {revealLoading || adLoading ? (
                                                <ActivityIndicator size="small" color="#fff" />
                                            ) : (
                                                <>
                                                    <Ionicons name="play-circle" size={18} color="#fff" />
                                                    <Text style={styles.revealBtnText}>
                                                        Watch Ad (Free)
                                                    </Text>
                                                </>
                                            )}
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            ) : (
                                <View style={[styles.contactCard, { backgroundColor: colors.successLight || '#D1FAE5', borderColor: '#10B981' }]}>
                                    <Ionicons name="checkmark-circle" size={22} color="#10B981" />
                                    <View style={{ flex: 1 }}>
                                        <Text style={[styles.contactRevealedLabel, { color: '#10B981' }]}>
                                            Contact Number Revealed
                                        </Text>
                                        <Text style={[styles.contactNumber, { color: colors.text }]}>
                                            {listing.contact}
                                        </Text>
                                    </View>
                                </View>
                            )}

                            <View style={{ height: 120 }} />
                        </View>
                    </ScrollView>

                    {/* Bottom CTA Bar */}
                    <View style={[styles.bottomBar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
                        <TouchableOpacity
                            style={styles.whatsappButton}
                            onPress={contactRevealed ? handleWhatsApp : handleRevealContact}
                            disabled={revealLoading}
                        >
                            <Ionicons name="logo-whatsapp" size={20} color="#fff" />
                            <Text style={styles.whatsappText}>WhatsApp</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.callButton, { backgroundColor: colors.primary }]}
                            onPress={contactRevealed ? handleCall : handleRevealContact}
                            disabled={revealLoading}
                        >
                            <Ionicons name={contactRevealed ? 'call' : 'lock-closed'} size={18} color="#fff" />
                            <Text style={styles.callText}>
                                {contactRevealed ? 'Call Now' : 'Reveal & Call'}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>

            {/* Image Zoom */}
            {zoomedImage && (
                <ImageZoomModal
                    uri={zoomedImage}
                    visible={!!zoomedImage}
                    onClose={() => setZoomedImage(null)}
                />
            )}
        </>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    headerActions: {
        position: 'absolute', top: 44, left: 0, right: 0,
        zIndex: 10, flexDirection: 'row',
        justifyContent: 'space-between', paddingHorizontal: spacing.lg,
    },
    rightActions: { flexDirection: 'row', gap: spacing.sm },
    iconButton: {
        width: 38, height: 38, borderRadius: 19,
        alignItems: 'center', justifyContent: 'center',
    },
    galleryContainer: { height: 310, position: 'relative' },
    galleryImage: { width, height: 310 },
    galleryPlaceholder: { width, height: 310, alignItems: 'center', justifyContent: 'center', gap: 8 },
    noImageText: { fontSize: 13 },
    galleryGradient: {
        position: 'absolute', bottom: 0, left: 0, right: 0, height: 80,
    },
    zoomHint: {
        position: 'absolute', bottom: 40, right: spacing.md,
        flexDirection: 'row', alignItems: 'center', gap: 4,
        backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 12,
        paddingHorizontal: 8, paddingVertical: 4,
    },
    zoomHintText: { color: '#fff', fontSize: 10 },
    pagination: {
        position: 'absolute', bottom: spacing.md, left: 0, right: 0,
        flexDirection: 'row', justifyContent: 'center', gap: spacing.xs,
    },
    dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.5)' },
    dotActive: { backgroundColor: '#fff', width: 18, borderRadius: 3 },
    imageBadge: {
        position: 'absolute', bottom: spacing.md, right: spacing.md,
        flexDirection: 'row', alignItems: 'center', gap: 4,
        paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12,
    },
    imageBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
    mapPreviewContainer: {
        height: 150,
        borderRadius: borderRadius.lg,
        overflow: 'hidden',
        marginTop: spacing.sm,
    },
    mapPreview: {
        flex: 1,
        width: '100%',
    },
    content: {
        padding: spacing.lg,
        borderTopLeftRadius: borderRadius.xxl,
        borderTopRightRadius: borderRadius.xxl,
        marginTop: -borderRadius.xxl,
    },
    titleSection: { marginBottom: spacing.md },
    priceRow: {
        flexDirection: 'row', alignItems: 'baseline',
        gap: spacing.xs, marginBottom: spacing.xs,
    },
    price: { ...typography.h2 },
    period: { ...typography.bodySmall, fontWeight: 'normal' },
    typeBadge: {
        paddingHorizontal: spacing.md, paddingVertical: spacing.xs,
        borderRadius: borderRadius.md,
    },
    typeText: { ...typography.caption, fontWeight: '700' },
    title: { ...typography.h3, marginBottom: spacing.xs },
    locationRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    locationText: { ...typography.bodyMedium, flex: 1 },
    viewsRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
    viewsText: { ...typography.caption },
    divider: { height: 1, marginVertical: spacing.lg },
    specsGrid: {
        flexDirection: 'row', borderRadius: borderRadius.lg,
        padding: spacing.md, alignItems: 'center',
    },
    specItem: { flex: 1, alignItems: 'center', gap: 6 },
    specDivider: { width: 1, height: 36 },
    specValue: { ...typography.caption, fontWeight: '600' },
    sectionTitle: { ...typography.h4, marginBottom: spacing.md },

    // Facilities
    facilitiesGrid: {
        flexDirection: 'row', flexWrap: 'wrap',
        gap: spacing.sm, marginBottom: spacing.md,
    },
    facilityItem: {
        alignItems: 'center', gap: spacing.xs,
        width: 72, paddingVertical: spacing.sm,
        borderRadius: borderRadius.lg,
    },
    facilityIconBg: {
        width: 38, height: 38, borderRadius: 19,
        alignItems: 'center', justifyContent: 'center',
    },
    facilityLabel: { ...typography.caption, textAlign: 'center', fontSize: 10 },

    description: { ...typography.body, lineHeight: 22 },
    detailRow: {
        flexDirection: 'row', justifyContent: 'space-between',
        marginBottom: spacing.sm, alignItems: 'center',
    },
    detailLabel: { ...typography.bodyMedium },
    detailValue: { ...typography.bodyMedium, fontWeight: '600' },

    // Reveal section
    revealCard: {
        borderRadius: borderRadius.xl, borderWidth: 1,
        padding: spacing.lg, alignItems: 'center', gap: spacing.sm,
    },
    revealLock: {
        width: 56, height: 56, borderRadius: 28,
        backgroundColor: 'rgba(0,0,0,0.05)',
        alignItems: 'center', justifyContent: 'center',
    },
    revealTitle: { ...typography.h4, textAlign: 'center' },
    revealDesc: { ...typography.bodySmall, textAlign: 'center', lineHeight: 18 },
    revealBtn: {
        flexDirection: 'row', alignItems: 'center', gap: spacing.sm, justifyContent: 'center',
        paddingVertical: spacing.md,
        borderRadius: borderRadius.xl,
        ...shadows.md,
    },
    revealBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },

    // Revealed contact
    contactCard: {
        flexDirection: 'row', alignItems: 'center', gap: spacing.md,
        padding: spacing.md, borderRadius: borderRadius.xl, borderWidth: 1.5,
    },
    contactRevealedLabel: { ...typography.caption, fontWeight: '600' },
    contactNumber: { ...typography.h4, fontWeight: '800', marginTop: 2 },

    // Bottom bar
    bottomBar: {
        position: 'absolute', bottom: 0, left: 0, right: 0,
        padding: spacing.lg, paddingTop: spacing.md,
        borderTopWidth: 1, flexDirection: 'row', gap: spacing.md,
        ...shadows.lg,
    },
    whatsappButton: {
        flex: 1, backgroundColor: '#25D366', paddingVertical: spacing.md,
        borderRadius: borderRadius.xl, flexDirection: 'row',
        justifyContent: 'center', alignItems: 'center', gap: spacing.sm,
    },
    whatsappText: { color: '#fff', fontWeight: '700', fontSize: 15 },
    callButton: {
        flex: 1, paddingVertical: spacing.md, borderRadius: borderRadius.xl,
        flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.sm,
    },
    callText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
