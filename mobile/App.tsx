import React, { useState, useEffect } from 'react';
import {
  View, Text, StatusBar, Alert, ActivityIndicator,
  TouchableOpacity, StyleSheet, BackHandler,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { HomeScreen } from './src/screens/HomeScreen';
import { FavoritesScreen } from './src/screens/FavoritesScreen';
import { AlertsScreen } from './src/screens/AlertsScreen';
import { SplashScreen } from './src/screens/SplashScreen';
import { PostForm } from './src/components/PostForm';
import { AuthModal } from './src/components/AuthModal';
import { ProfileModal } from './src/components/ProfileModal';
import { AdBanner } from './src/components/AdBanner';

import { getUser, clearUser } from './src/utils/storage';
import { User } from './src/types';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { colors, spacing, shadows, borderRadius, typography } from './src/constants/theme';
import { subscribeToAuthState, logoutUser } from './src/services/auth.service';
import { StripeProvider } from '@stripe/stripe-react-native';

type Tab = 'home' | 'saved' | 'alerts' | 'profile';

function AppContent() {
  const { theme, colors: themeColors } = useTheme();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('home');

  // Modals
  const [showPostForm, setShowPostForm] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editingListing, setEditingListing] = useState<import('./src/types').BodimListing | null>(null);

  // ── Hardware back button ─────────────────────────────────────
  useEffect(() => {
    const backAction = () => {
      if (showPostForm) { setShowPostForm(false); return true; }
      if (showProfileModal) { setShowProfileModal(false); return true; }
      if (showAuthModal) { setShowAuthModal(false); return true; }
      if (activeTab !== 'home') { setActiveTab('home'); return true; }
      return false;
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);
    return () => backHandler.remove();
  }, [showPostForm, showProfileModal, showAuthModal, activeTab]);

  // ── Firebase auth state listener ─────────────────────────────
  useEffect(() => {
    const splashTimer = setTimeout(() => {
      setIsLoading(false);
      setShowSplash(false);
    }, 3500);

    const unsubscribe = subscribeToAuthState((firebaseUser) => {
      setUser(firebaseUser);
    });

    return () => { clearTimeout(splashTimer); unsubscribe(); };
  }, []);

  // ── Event Handlers ───────────────────────────────────────────
  const handleAuthSuccess = (authUser: User) => {
    setUser(authUser);
    setShowAuthModal(false);
  };

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
    setShowProfileModal(false);
  };

  const handlePostListing = () => {
    if (!user) {
      Alert.alert(
        'Sign In Required',
        'You need to be signed in to post a listing.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Sign In', onPress: () => setShowAuthModal(true) },
        ]
      );
      return;
    }
    setShowPostForm(true);
  };

  const handleEditListing = (listing: import('./src/types').BodimListing) => {
    setEditingListing(listing);
    setShowPostForm(true);
  };

  const handleUpdateProfile = async (name: string, phone: string, photoUrl?: string) => {
    if (!user) return;
    const { updateUserProfile } = await import('./src/services/auth.service');
    await updateUserProfile(user.id, name, phone, photoUrl);
    setUser({ ...user, name, phone, ...(photoUrl !== undefined ? { photoUrl } : {}) });
    setShowProfileModal(false);
  };

  const handleProfilePress = () => {
    if (user) { setShowProfileModal(true); }
    else      { setShowAuthModal(true); }
  };

  const handleTabPress = (tab: Tab) => {
    if (tab === 'profile') { handleProfilePress(); return; }
    setActiveTab(tab);
  };

  if (showSplash) return <SplashScreen />;

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: themeColors.background }]}>
        <ActivityIndicator size="large" color={themeColors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: themeColors.background }]}>
      <StatusBar
        barStyle={theme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={themeColors.background}
      />

      {/* Screen Content */}
      <View style={styles.content}>
        {activeTab === 'home' && (
          <HomeScreen
            onPostListing={handlePostListing}
            onProfile={handleProfilePress}
            onEditListing={handleEditListing}
            onRequestSignIn={() => setShowAuthModal(true)}
            user={user}
          />
        )}
        {activeTab === 'saved' && (
          <FavoritesScreen user={user} />
        )}
        {activeTab === 'alerts' && (
          <AlertsScreen 
            user={user} 
            onRequestSignIn={() => setShowAuthModal(true)} 
          />
        )}
      </View>

      {/* ── Bottom Navigation ───────────────────────────────── */}
      <View style={[styles.bottomTab, { backgroundColor: themeColors.surface, borderTopColor: themeColors.borderLight }]}>

        {/* Home */}
        <TouchableOpacity style={styles.tabItem} onPress={() => handleTabPress('home')}>
          <Ionicons
            name={activeTab === 'home' ? 'home' : 'home-outline'}
            size={24}
            color={activeTab === 'home' ? themeColors.secondary : themeColors.textMuted}
          />
          <Text style={[styles.tabLabel, activeTab === 'home' && { color: themeColors.secondary, fontWeight: '700' }]}>
            Explore
          </Text>
        </TouchableOpacity>

        {/* Saved */}
        <TouchableOpacity style={styles.tabItem} onPress={() => handleTabPress('saved')}>
          <Ionicons
            name={activeTab === 'saved' ? 'heart' : 'heart-outline'}
            size={24}
            color={activeTab === 'saved' ? themeColors.secondary : themeColors.textMuted}
          />
          <Text style={[styles.tabLabel, activeTab === 'saved' && { color: themeColors.secondary, fontWeight: '700' }]}>
            Saved
          </Text>
        </TouchableOpacity>

        {/* Post (Center) */}
        <TouchableOpacity style={styles.tabCenter} onPress={handlePostListing} activeOpacity={0.8}>
          <View style={[styles.tabCenterBtn, { backgroundColor: themeColors.secondary }]}>
            <Ionicons name="add" size={30} color="#fff" />
          </View>
        </TouchableOpacity>

        {/* Notifications */}
        <TouchableOpacity style={styles.tabItem} onPress={() => handleTabPress('alerts')}>
          <Ionicons
            name={activeTab === 'alerts' ? 'notifications' : 'notifications-outline'}
            size={24}
            color={activeTab === 'alerts' ? themeColors.secondary : themeColors.textMuted}
          />
          <Text style={[styles.tabLabel, activeTab === 'alerts' && { color: themeColors.secondary, fontWeight: '700' }]}>Alerts</Text>
        </TouchableOpacity>

        {/* Profile */}
        <TouchableOpacity style={styles.tabItem} onPress={() => handleTabPress('profile')}>
          <Ionicons
            name={user ? 'person' : 'person-outline'}
            size={24}
            color={activeTab === 'profile' ? themeColors.secondary : themeColors.textMuted}
          />
          <Text style={[styles.tabLabel, activeTab === 'profile' && { color: themeColors.secondary, fontWeight: '700' }]}>
            {user ? 'Profile' : 'Sign In'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* ── Banner Ad (Home only) ───────────────────────────── */}
      {activeTab === 'home' && <AdBanner />}

      {/* ── Modals ─────────────────────────────────────────── */}
      <PostForm
        visible={showPostForm}
        onClose={() => { setShowPostForm(false); setEditingListing(null); }}
        onSuccess={() => {
          Alert.alert(
            editingListing ? '✅ Listing Updated' : '🎉 Listing Posted',
            editingListing
              ? 'Your listing has been updated successfully!'
              : 'Your listing is now live!'
          );
          setEditingListing(null);
        }}
        userId={user?.id || ''}
        editListing={editingListing}
      />

      <AuthModal
        visible={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      <ProfileModal
        visible={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        user={user}
        onLogout={handleLogout}
        onUpdateProfile={handleUpdateProfile}
      />
    </View>
  );
}

export default function App() {
  return (
    <StripeProvider publishableKey="pk_test_TYooMQauvdEDq54NiTphI7jx">
      <ThemeProvider>
        <AppContent />
      </ThemeProvider>
    </StripeProvider>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content:   { flex: 1 },
  loadingContainer: {
    flex: 1, justifyContent: 'center', alignItems: 'center',
    backgroundColor: colors.background,
  },
  bottomTab: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    height: 62,
    paddingBottom: 4,
    alignItems: 'center',
    ...shadows.lg,
  },
  tabItem: {
    flex: 1, alignItems: 'center', justifyContent: 'center', height: '100%',
  },
  tabLabel: {
    ...typography.caption,
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  tabCenter: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    marginBottom: 28,
    zIndex: 10,
  },
  tabCenterBtn: {
    width: 54, height: 54, borderRadius: 27,
    backgroundColor: colors.secondary,
    alignItems: 'center', justifyContent: 'center',
    ...shadows.lg, elevation: 6,
  },
});
