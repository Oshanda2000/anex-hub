import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator, RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';
import { colors, spacing, borderRadius, typography, shadows } from '../constants/theme';
import { User } from '../types';

interface NotificationAlert {
  id: string;
  title: string;
  message: string;
  createdAt: number;
  read: boolean;
  type: 'system' | 'new_listing' | 'message';
}

interface AlertsScreenProps {
  user: User | null;
  onRequestSignIn: () => void;
}

export function AlertsScreen({ user, onRequestSignIn }: AlertsScreenProps) {
  const { theme, colors: themeColors } = useTheme();
  const [alerts, setAlerts] = useState<NotificationAlert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchAlerts = async () => {
    // In a real implementation this would fetch from Firestore: 
    // db.collection('users').doc(user.id).collection('alerts')
    
    // For now, load dummy data
    setAlerts([
      {
        id: '1',
        title: 'Welcome to Bodim!',
        message: 'Complete your profile to start posting listings and messaging property owners.',
        createdAt: Date.now() - 1000 * 60 * 60 * 24,
        read: false,
        type: 'system',
      },
      {
        id: '2',
        title: 'New property near you',
        message: 'A new boarding room was just listed in your preferred area.',
        createdAt: Date.now() - 1000 * 60 * 60 * 48,
        read: true,
        type: 'new_listing',
      }
    ]);
    setIsLoading(false);
    setIsRefreshing(false);
  };

  useEffect(() => {
    if (user) {
      fetchAlerts();
    } else {
      setIsLoading(false);
    }
  }, [user]);

  const onRefresh = () => {
    setIsRefreshing(true);
    fetchAlerts();
  };

  const markAsRead = (id: string) => {
    setAlerts(prev => prev.map(a => a.id === id ? { ...a, read: true } : a));
  };

  if (!user) {
    return (
      <View style={[styles.container, styles.centerAuth]}>
        <Ionicons name="notifications" size={64} color={themeColors.textMuted} style={styles.authIcon} />
        <Text style={[styles.authTitle, { color: themeColors.text }]}>Alerts & Notifications</Text>
        <Text style={[styles.authSubtitle, { color: themeColors.textSecondary }]}>
          Sign in to view your personalized alerts and stay updated.
        </Text>
        <TouchableOpacity style={[styles.authButton, { backgroundColor: themeColors.primary }]} onPress={onRequestSignIn}>
          <Text style={styles.authButtonText}>Sign In</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const renderAlert = ({ item }: { item: NotificationAlert }) => {
    const getIcon = () => {
      switch (item.type) {
        case 'new_listing': return 'home';
        case 'message': return 'chatbubble';
        case 'system': default: return 'information-circle';
      }
    };

    return (
      <TouchableOpacity 
        style={[
          styles.alertCard, 
          { backgroundColor: themeColors.surface },
          !item.read && styles.unreadCard
        ]}
        onPress={() => markAsRead(item.id)}
        activeOpacity={0.7}
      >
        <View style={[styles.iconContainer, { backgroundColor: themeColors.background }]}>
          <Ionicons name={getIcon()} size={24} color={!item.read ? themeColors.primary : themeColors.textMuted} />
        </View>
        <View style={styles.contentContainer}>
          <Text style={[styles.alertTitle, { color: themeColors.text }]} numberOfLines={1}>
            {item.title}
          </Text>
          <Text style={[styles.alertMessage, { color: themeColors.textSecondary }]} numberOfLines={2}>
            {item.message}
          </Text>
          <Text style={[styles.alertTime, { color: themeColors.textMuted }]}>
            {new Date(item.createdAt).toLocaleDateString()}
          </Text>
        </View>
        {!item.read && <View style={[styles.unreadDot, { backgroundColor: themeColors.primary }]} />}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: themeColors.surface, borderBottomColor: themeColors.borderLight }]}>
        <Text style={[styles.headerTitle, { color: themeColors.text }]}>Alerts</Text>
      </View>

      {/* Content */}
      {isLoading ? (
        <View style={styles.centerAuth}>
          <ActivityIndicator size="large" color={themeColors.primary} />
        </View>
      ) : alerts.length === 0 ? (
        <View style={styles.centerAuth}>
          <Ionicons name="notifications-off-outline" size={64} color={themeColors.border} />
          <Text style={[styles.emptyText, { color: themeColors.textMuted }]}>No new alerts</Text>
        </View>
      ) : (
        <FlatList
          data={alerts}
          renderItem={renderAlert}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={onRefresh}
              colors={[themeColors.primary]}
              tintColor={themeColors.primary}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: spacing.xl,
    paddingBottom: spacing.lg,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...shadows.sm,
    zIndex: 10,
  },
  headerTitle: {
    ...typography.h2,
    fontSize: 24,
    fontWeight: '800',
  },
  centerAuth: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.xl,
  },
  authIcon: {
    marginBottom: spacing.lg,
    opacity: 0.5,
  },
  authTitle: {
    ...typography.h3,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  authSubtitle: {
    ...typography.bodyMedium,
    textAlign: 'center',
    marginBottom: spacing.xl,
    lineHeight: 22,
  },
  authButton: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.full,
    ...shadows.md,
  },
  authButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
  },
  listContainer: {
    padding: spacing.md,
    gap: spacing.sm,
  },
  alertCard: {
    flexDirection: 'row',
    padding: spacing.md,
    borderRadius: borderRadius.lg,
    ...shadows.sm,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  unreadCard: {
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  contentContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  alertTitle: {
    ...typography.bodyMedium,
    fontWeight: '700',
    marginBottom: 2,
  },
  alertMessage: {
    fontSize: 13,
    marginBottom: 6,
    lineHeight: 18,
  },
  alertTime: {
    fontSize: 11,
    fontWeight: '500',
  },
  unreadDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    position: 'absolute',
    top: spacing.md,
    right: spacing.md,
  },
  emptyText: {
    ...typography.bodyMedium,
    marginTop: spacing.md,
    fontWeight: '600',
  }
});
