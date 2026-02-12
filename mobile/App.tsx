import React, { useState, useEffect } from 'react';
import { View, Text, StatusBar, Alert, ActivityIndicator, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { HomeScreen } from './src/screens/HomeScreen';
import { FavoritesScreen } from './src/screens/FavoritesScreen';
import { PostForm } from './src/components/PostForm';
import { AuthModal } from './src/components/AuthModal';
import { ProfileModal } from './src/components/ProfileModal';

import { getUser, clearUser, saveUser } from './src/utils/storage';
import { User } from './src/types';
import { colors, spacing, shadows, borderRadius, typography } from './src/constants/theme';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'saved'>('home');

  // Modals
  const [showPostForm, setShowPostForm] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const userData = await getUser();
        setUser(userData);
      } catch (error) {
        console.error('Failed to load user', error);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const handleAuthSuccess = async (authUser: User) => {
    setUser(authUser);
    await saveUser(authUser);
    setShowAuthModal(false);
  };

  const handleLogout = async () => {
    await clearUser();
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
          { text: 'Sign In', onPress: () => setShowAuthModal(true) }
        ]
      );
      return;
    }
    setShowPostForm(true);
  };

  const handleUpdateProfile = async (name: string, phone: string) => {
    if (!user) return;
    const updatedUser = { ...user, name, phone };
    setUser(updatedUser);
    await saveUser(updatedUser);
    Alert.alert('Success', 'Profile updated successfully');
    setShowProfileModal(false);
  };

  const handleProfilePress = () => {
    if (user) {
      setShowProfileModal(true);
    } else {
      setShowAuthModal(true);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

      <View style={styles.content}>
        {activeTab === 'home' ? (
          <HomeScreen
            onPostListing={handlePostListing}
            onProfile={handleProfilePress}
            user={user}
          />
        ) : (
          <FavoritesScreen />
        )}
      </View>

      {/* Bottom Tab Bar */}
      <View style={styles.bottomTab}>
        {/* Home Tab */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('home')}
        >
          <Ionicons
            name={activeTab === 'home' ? 'home' : 'home-outline'}
            size={24}
            color={activeTab === 'home' ? colors.primary : colors.textSecondary}
          />
          <Text style={[styles.tabLabel, activeTab === 'home' && styles.tabLabelActive]}>Explore</Text>
        </TouchableOpacity>

        {/* Center Post Button */}
        <TouchableOpacity
          style={styles.tabCenter}
          onPress={handlePostListing}
          activeOpacity={0.8}
        >
          <View style={styles.tabCenterBtn}>
            <Ionicons name="add" size={32} color={colors.surface} />
          </View>
        </TouchableOpacity>

        {/* Saved Tab */}
        <TouchableOpacity
          style={styles.tabItem}
          onPress={() => setActiveTab('saved')}
        >
          <Ionicons
            name={activeTab === 'saved' ? 'heart' : 'heart-outline'}
            size={24}
            color={activeTab === 'saved' ? colors.primary : colors.textSecondary}
          />
          <Text style={[styles.tabLabel, activeTab === 'saved' && styles.tabLabelActive]}>Saved</Text>
        </TouchableOpacity>
      </View>

      {/* Modals */}
      <PostForm
        visible={showPostForm}
        onClose={() => setShowPostForm(false)}
        onSuccess={() => {
          Alert.alert('Success', 'Your listing has been posted!');
        }}
        userId={user?.id || ''}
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

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  bottomTab: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.borderLight,
    height: 65,
    paddingBottom: 5,
    alignItems: 'center',
    ...shadows.lg,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
  },
  tabLabel: {
    ...typography.caption,
    fontSize: 10,
    color: colors.textSecondary,
    marginTop: 2,
  },
  tabLabelActive: {
    color: colors.primary,
    fontWeight: 'bold',
  },
  tabCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30, // Lift up
    zIndex: 10,
  },
  tabCenterBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.secondary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
    elevation: 5,
  },
});
