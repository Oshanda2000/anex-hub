/**
 * FeaturedCarousel.tsx
 * Horizontal auto-scrolling carousel for featured/promoted listings.
 * Shown at the top of the Home feed, above regular listing cards.
 *
 * Features:
 * - Auto-advances every 4s
 * - Pagination dots
 * - Gradient overlay for text legibility
 * - Tappable → opens ListingDetailModal via onPress
 */
import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';
import { spacing, borderRadius, typography, shadows } from '../constants/theme';
import { BodimListing, PROPERTY_TYPE_LABELS } from '../types';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH  = SCREEN_WIDTH - spacing.lg * 2;
const CARD_HEIGHT = 200;
const AUTO_SCROLL_INTERVAL = 4000;

interface FeaturedCarouselProps {
  listings: BodimListing[];
  onPress: (listing: BodimListing) => void;
}

export function FeaturedCarousel({ listings, onPress }: FeaturedCarouselProps) {
  const { colors } = useTheme();
  const [activeIndex, setActiveIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const timerRef    = useRef<ReturnType<typeof setInterval> | null>(null);


  const scrollTo = useCallback((index: number) => {
    if (flatListRef.current && listings.length > 0) {
      flatListRef.current.scrollToIndex({ index, animated: true });
    }
    setActiveIndex(index);
  }, [listings.length]);

  // Auto-advance
  useEffect(() => {
    if (listings.length <= 1) return;
    timerRef.current = setInterval(() => {
      setActiveIndex(prev => {
        const next = (prev + 1) % listings.length;
        flatListRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, AUTO_SCROLL_INTERVAL);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [listings.length]);

  if (!listings.length) return null;

  const formatPrice = (price: number) =>
    price > 0 ? `LKR ${price.toLocaleString()}` : 'Contact for Price';

  return (
    <View style={styles.wrapper}>
      <View style={styles.titleRow}>
        <View style={styles.titleLeft}>
          <Ionicons name="star" size={16} color="#F59E0B" />
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Featured</Text>
        </View>
        <Text style={[styles.seeAll, { color: colors.primary }]}>See all</Text>
      </View>

      <FlatList
        ref={flatListRef}
        data={listings}
        keyExtractor={item => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        snapToInterval={CARD_WIDTH + spacing.md}
        decelerationRate="fast"
        onMomentumScrollEnd={e => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / (CARD_WIDTH + spacing.md));
          setActiveIndex(idx);
        }}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => onPress(item)}
            activeOpacity={0.92}
          >
            {/* Image */}
            {item.images?.length > 0 ? (
              <Image source={{ uri: item.images[0] }} style={styles.image} resizeMode="cover" />
            ) : (
              <View style={[styles.imagePlaceholder, { backgroundColor: colors.surfaceAlt }]}>
                <Ionicons name="home" size={48} color={colors.textMuted} />
              </View>
            )}

            {/* Gradient overlay */}
            <LinearGradient
              colors={['transparent', 'rgba(0,0,0,0.72)']}
              style={styles.gradient}
            >
              {/* Badges */}
              <View style={styles.badges}>
                <View style={styles.featuredBadge}>
                  <Ionicons name="star" size={10} color="#fff" />
                  <Text style={styles.badgeText}>Featured</Text>
                </View>
                <View style={[styles.typeBadge]}>
                  <Text style={styles.badgeText}>
                    {PROPERTY_TYPE_LABELS[item.propertyType as keyof typeof PROPERTY_TYPE_LABELS]}
                  </Text>
                </View>
              </View>

              {/* Info */}
              <View>
                <Text style={styles.cardPrice}>{formatPrice(item.price)}/mo</Text>
                <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                <View style={styles.locationRow}>
                  <Ionicons name="location-sharp" size={12} color="rgba(255,255,255,0.8)" />
                  <Text style={styles.cardLocation} numberOfLines={1}>
                    {item.location}, {item.city}
                  </Text>
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.flatListContent}
        getItemLayout={(_, index) => ({
          length: CARD_WIDTH + spacing.md,
          offset: (CARD_WIDTH + spacing.md) * index,
          index,
        })}
      />

      {/* Pagination dots */}
      {listings.length > 1 && (
        <View style={styles.pagination}>
          {listings.map((_, i) => (
            <TouchableOpacity key={i} onPress={() => scrollTo(i)}>
              <View
                style={[
                  styles.dot,
                  i === activeIndex && styles.dotActive,
                  { backgroundColor: i === activeIndex ? colors.primary : colors.border },
                ]}
              />
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: spacing.lg,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  titleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  sectionTitle: {
    ...typography.h4,
    fontWeight: '700',
  },
  seeAll: {
    ...typography.bodySmall,
    fontWeight: '600',
  },
  flatListContent: {
    paddingHorizontal: spacing.lg,
    gap: spacing.md,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
    ...shadows.lg,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: CARD_HEIGHT * 0.7,
    justifyContent: 'flex-end',
    padding: spacing.md,
    gap: 4,
  },
  badges: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  featuredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#F59E0B',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  typeBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  badgeText: {
    ...typography.caption,
    color: '#fff',
    fontWeight: '700',
    fontSize: 10,
  },
  cardPrice: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    marginTop: 2,
  },
  cardLocation: {
    color: 'rgba(255,255,255,0.8)',
    fontSize: 12,
    flex: 1,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: spacing.sm,
    gap: spacing.xs,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  dotActive: {
    width: 20,
    borderRadius: 3,
  },
});
