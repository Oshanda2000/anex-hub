import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Image,
  ActivityIndicator,
  Animated
} from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE, Callout, Region } from 'react-native-maps';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import { BodimListing } from '../types';
import { colors, shadows, borderRadius, typography, spacing } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import MapViewClustering from 'react-native-map-clustering';

const { width } = Dimensions.get('window');

// Fallback Colombo coordinates for listings without exact coordinates
const DEFAULT_LAT = 6.9271;
const DEFAULT_LNG = 79.8612;

interface MapFeedProps {
  listings: BodimListing[];
  onSelectListing: (listing: BodimListing) => void;
  radiusFilter: number | null; // in km
}

export function MapFeed({ listings, onSelectListing, radiusFilter }: MapFeedProps) {
  const { colors: themeColors, theme } = useTheme();
  const mapRef = useRef<any>(null);
  const [userLocation, setUserLocation] = useState<Location.LocationObject | null>(null);
  const [permissionGranted, setPermissionGranted] = useState<boolean | null>(null);
  const [selectedListing, setSelectedListing] = useState<BodimListing | null>(null);
  const [isLocating, setIsLocating] = useState(true);

  // Animated value for the preview card
  const cardAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    (async () => {
      setIsLocating(true);
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setPermissionGranted(false);
        setIsLocating(false);
        return;
      }
      setPermissionGranted(true);

      let location = await Location.getCurrentPositionAsync({});
      setUserLocation(location);
      setIsLocating(false);
      
      // Center map on user location
      if (mapRef.current) {
        mapRef.current.animateToRegion({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        });
      }
    })();
  }, []);

  const handleMarkerPress = (listing: BodimListing) => {
    setSelectedListing(listing);
    Animated.spring(cardAnimation, {
      toValue: 1,
      useNativeDriver: true,
      tension: 50,
      friction: 8
    }).start();

    // Center map slightly above the marker to make room for the bottom card
    const lat = listing.coordinates?.latitude || calculateDummyLat(listing.id);
    const lng = listing.coordinates?.longitude || calculateDummyLng(listing.id);
    
    mapRef.current?.animateToRegion({
      latitude: lat - 0.01,
      longitude: lng,
      latitudeDelta: 0.03,
      longitudeDelta: 0.03,
    }, 500);
  };

  const closePreviewCard = () => {
    Animated.spring(cardAnimation, {
      toValue: 0,
      useNativeDriver: true,
      tension: 50,
      friction: 8
    }).start(() => setSelectedListing(null));
  };

  const handleCenterUserLocation = async () => {
    if (userLocation) {
      mapRef.current?.animateToRegion({
        latitude: userLocation.coords.latitude,
        longitude: userLocation.coords.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
    } else {
      let location = await Location.getCurrentPositionAsync({});
      setUserLocation(location);
      mapRef.current?.animateToRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      });
    }
  };

  // Helper to generate a consistent dummy coordinate for listings without one
  const calculateDummyLat = (id: string) => {
    const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return DEFAULT_LAT + (hash % 100) * 0.0005;
  };

  const calculateDummyLng = (id: string) => {
    const hash = id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return DEFAULT_LNG + ((hash * 3) % 100) * 0.0005;
  };

  // Filter listings by radius
  const getFilteredListings = () => {
    if (!radiusFilter || !userLocation) return listings;
    
    return listings.filter(listing => {
      const lat = listing.coordinates?.latitude || calculateDummyLat(listing.id);
      const lng = listing.coordinates?.longitude || calculateDummyLng(listing.id);
      
      const dist = distanceInKm(
        userLocation.coords.latitude,
        userLocation.coords.longitude,
        lat,
        lng
      );
      return dist <= radiusFilter;
    });
  };

  const displayedListings = getFilteredListings();

  // Dark mode map style
  const mapStyle = theme === 'dark' ? [
    {
      "elementType": "geometry",
      "stylers": [{"color": "#242f3e"}]
    },
    {
      "elementType": "labels.text.fill",
      "stylers": [{"color": "#746855"}]
    },
    {
      "elementType": "labels.text.stroke",
      "stylers": [{"color": "#242f3e"}]
    },
    {
      "featureType": "administrative.locality",
      "elementType": "labels.text.fill",
      "stylers": [{"color": "#d59563"}]
    },
    {
      "featureType": "poi",
      "elementType": "labels.text.fill",
      "stylers": [{"color": "#d59563"}]
    },
    {
      "featureType": "poi.park",
      "elementType": "geometry",
      "stylers": [{"color": "#263c3f"}]
    },
    {
      "featureType": "poi.park",
      "elementType": "labels.text.fill",
      "stylers": [{"color": "#6b9a76"}]
    },
    {
      "featureType": "road",
      "elementType": "geometry",
      "stylers": [{"color": "#38414e"}]
    },
    {
      "featureType": "road",
      "elementType": "geometry.stroke",
      "stylers": [{"color": "#212a37"}]
    },
    {
      "featureType": "road",
      "elementType": "labels.text.fill",
      "stylers": [{"color": "#9ca5b3"}]
    },
    {
      "featureType": "road.highway",
      "elementType": "geometry",
      "stylers": [{"color": "#746855"}]
    },
    {
      "featureType": "road.highway",
      "elementType": "geometry.stroke",
      "stylers": [{"color": "#1f2835"}]
    },
    {
      "featureType": "road.highway",
      "elementType": "labels.text.fill",
      "stylers": [{"color": "#f3d19c"}]
    },
    {
      "featureType": "water",
      "elementType": "geometry",
      "stylers": [{"color": "#17263c"}]
    },
    {
      "featureType": "water",
      "elementType": "labels.text.fill",
      "stylers": [{"color": "#515c6d"}]
    },
    {
      "featureType": "water",
      "elementType": "labels.text.stroke",
      "stylers": [{"color": "#17263c"}]
    }
  ] : [];

  return (
    <View style={styles.container}>
      {isLocating && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={colors.secondary} />
          <Text style={styles.loadingText}>Finding your location...</Text>
        </View>
      )}
      
      {/* 
        Using MapViewClustering component for automatic clustering of markers 
        We cast it to 'any' due to potential type mismatches with different react-native-maps versions
      */}
      <MapViewClustering
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        customMapStyle={mapStyle}
        initialRegion={{
          latitude: DEFAULT_LAT,
          longitude: DEFAULT_LNG,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        }}
        showsUserLocation={true}
        showsMyLocationButton={false} // We provide our own floating button
        onPress={() => {
          if (selectedListing) closePreviewCard();
        }}
        clusterColor={colors.secondary}
        clusterTextColor="#fff"
      >
        {displayedListings.map(listing => {
          const lat = listing.coordinates?.latitude || calculateDummyLat(listing.id);
          const lng = listing.coordinates?.longitude || calculateDummyLng(listing.id);
          
          return (
            <Marker
              key={listing.id}
              coordinate={{ latitude: lat, longitude: lng }}
              onPress={(e) => {
                e.stopPropagation();
                handleMarkerPress(listing);
              }}
              tracksViewChanges={false} // Performance optimization
            >
              <View style={[styles.markerContainer, { backgroundColor: themeColors.surface }]}>
                <Text style={[styles.markerPrice, { color: themeColors.text }]}>
                  Rs {(listing.price / 1000).toFixed(0)}k
                </Text>
              </View>
            </Marker>
          );
        })}
      </MapViewClustering>

      {/* Locate Me Button */}
      <TouchableOpacity 
        style={[styles.locateBtn, { backgroundColor: themeColors.surface }]}
        onPress={handleCenterUserLocation}
      >
        <Ionicons name="navigate" size={24} color={themeColors.primary} />
      </TouchableOpacity>

      {/* Interactive Floating Preview Card */}
      <Animated.View 
        style={[
          styles.previewCardContainer, 
          {
            backgroundColor: themeColors.surface,
            transform: [
              {
                translateY: cardAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [300, 0]
                })
              }
            ]
          }
        ]}
      >
        {selectedListing && (
          <TouchableOpacity 
            activeOpacity={0.9} 
            onPress={() => onSelectListing(selectedListing)}
            style={styles.previewCardInner}
          >
            <TouchableOpacity style={styles.closeBtn} onPress={closePreviewCard}>
              <Ionicons name="close-circle" size={28} color="rgba(0,0,0,0.5)" />
            </TouchableOpacity>
            
            <Image 
              source={{ uri: selectedListing.images[0] || 'https://via.placeholder.com/150' }} 
              style={styles.previewImage}
              resizeMode="cover"
            />
            
            <View style={styles.previewInfo}>
              <View style={styles.previewHeader}>
                <Text style={[styles.previewPrice, { color: themeColors.primary }]}>
                  Rs {selectedListing.price.toLocaleString()}<Text style={styles.previewMonth}>/mo</Text>
                </Text>
                <View style={[styles.previewBadge, { backgroundColor: 'rgba(45, 212, 191, 0.15)' }]}>
                  <Text style={[styles.previewBadgeText, { color: colors.secondary }]}>
                    {selectedListing.propertyType.replace('_', ' ')}
                  </Text>
                </View>
              </View>
              
              <Text style={[styles.previewTitle, { color: themeColors.text }]} numberOfLines={1}>
                {selectedListing.title}
              </Text>
              
              <View style={styles.previewLocation}>
                <Ionicons name="location" size={14} color={themeColors.textSecondary} />
                <Text style={[styles.previewLocationText, { color: themeColors.textSecondary }]} numberOfLines={1}>
                  {selectedListing.location}, {selectedListing.city}
                </Text>
              </View>
              
              <TouchableOpacity 
                style={[styles.viewDetailsBtn, { backgroundColor: themeColors.primary }]}
                onPress={() => onSelectListing(selectedListing)}
              >
                <Text style={styles.viewDetailsText}>View Details</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        )}
      </Animated.View>
    </View>
  );
}

// Distance calculation for radius filter using Haversine formula
function distanceInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1); 
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) * 
    Math.sin(dLon/2) * Math.sin(dLon/2)
    ; 
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
  const d = R * c; // Distance in km
  return d;
}

function deg2rad(deg: number) {
  return deg * (Math.PI/180);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.7)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  loadingText: {
    marginTop: 10,
    ...typography.bodyMedium,
    fontWeight: '600',
  },
  markerContainer: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 20,
    ...shadows.md,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  markerPrice: {
    fontWeight: '700',
    fontSize: 13,
  },
  locateBtn: {
    position: 'absolute',
    right: 20,
    top: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    ...shadows.lg,
    zIndex: 5,
  },
  previewCardContainer: {
    position: 'absolute',
    bottom: 90, // Accounts for bottom navigation bar space
    left: spacing.lg,
    right: spacing.lg,
    borderRadius: borderRadius.xl,
    ...shadows.xl,
    elevation: 8,
    zIndex: 20,
  },
  previewCardInner: {
    flexDirection: 'row',
    height: 140,
    borderRadius: borderRadius.xl,
    overflow: 'hidden',
  },
  closeBtn: {
    position: 'absolute',
    top: 8,
    left: 8,
    zIndex: 10,
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 15,
  },
  previewImage: {
    width: 130,
    height: '100%',
  },
  previewInfo: {
    flex: 1,
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  previewPrice: {
    ...typography.h3,
    fontSize: 18,
    fontWeight: '800',
  },
  previewMonth: {
    fontSize: 12,
    fontWeight: '500',
    opacity: 0.6,
  },
  previewBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: borderRadius.sm,
  },
  previewBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  previewTitle: {
    ...typography.bodyMedium,
    fontWeight: '600',
    marginTop: 2,
  },
  previewLocation: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  previewLocationText: {
    fontSize: 12,
    fontWeight: '500',
    flex: 1,
  },
  viewDetailsBtn: {
    paddingVertical: 8,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    marginTop: 4,
  },
  viewDetailsText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 13,
  },
});
