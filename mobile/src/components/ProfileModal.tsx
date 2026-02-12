import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Modal,
    StyleSheet,
    ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography, shadows } from '../constants/theme';
import { User } from '../types';

interface ProfileModalProps {
    visible: boolean;
    onClose: () => void;
    user: User | null;
    onUpdateProfile: (name: string, phone: string) => void;
    onChangePassword?: (oldP: string, newP: string) => void;
    onLogout: () => void;
}

export function ProfileModal({ visible, onClose, user, onUpdateProfile, onLogout }: ProfileModalProps) {
    const [name, setName] = useState(user?.name || '');
    const [phone, setPhone] = useState(user?.phone || '');

    // Simple state just for UI demo of tabs
    const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.modalOverlay}>
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.title}>My Profile</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color={colors.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    {/* User Header */}
                    <View style={styles.userSummary}>
                        <View style={styles.avatar}>
                            <Text style={styles.avatarText}>{user?.name?.charAt(0).toUpperCase()}</Text>
                        </View>
                        <View>
                            <Text style={styles.userName}>{user?.name}</Text>
                            <Text style={styles.userEmail}>{user?.email}</Text>
                        </View>
                    </View>

                    {/* Tabs */}
                    <View style={styles.tabs}>
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'profile' && styles.tabActive]}
                            onPress={() => setActiveTab('profile')}
                        >
                            <Text style={[styles.tabText, activeTab === 'profile' && styles.tabTextActive]}>Profile</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.tab, activeTab === 'password' && styles.tabActive]}
                            onPress={() => setActiveTab('password')}
                        >
                            <Text style={[styles.tabText, activeTab === 'password' && styles.tabTextActive]}>Security</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {activeTab === 'profile' ? (
                            <View>
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Full Name</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={name}
                                        onChangeText={setName}
                                        placeholder="Your Name"
                                    />
                                </View>
                                <View style={styles.inputGroup}>
                                    <Text style={styles.label}>Phone</Text>
                                    <TextInput
                                        style={styles.input}
                                        value={phone}
                                        onChangeText={setPhone}
                                        placeholder="+94 77 123 4567"
                                        keyboardType="phone-pad"
                                    />
                                </View>
                                <TouchableOpacity
                                    style={styles.saveBtn}
                                    onPress={() => onUpdateProfile(name, phone)}
                                >
                                    <Text style={styles.saveBtnText}>Save Changes</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <View style={styles.emptyTab}>
                                <Ionicons name="shield-checkmark-outline" size={48} color={colors.primary} />
                                <Text style={styles.emptyText}>Password changing is restricted in this demo.</Text>
                            </View>
                        )}

                        <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
                            <Ionicons name="log-out-outline" size={20} color={colors.error} />
                            <Text style={styles.logoutBtnText}>Sign Out</Text>
                        </TouchableOpacity>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: spacing.lg,
    },
    container: {
        backgroundColor: colors.surface,
        borderRadius: borderRadius.xl,
        padding: spacing.xl,
        ...shadows.lg,
        maxHeight: '90%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.lg,
    },
    title: {
        ...typography.h3,
        color: colors.text,
    },
    userSummary: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        marginBottom: spacing.xl,
        paddingBottom: spacing.lg,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
    },
    avatar: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: colors.primary,
        alignItems: 'center',
        justifyContent: 'center',
    },
    avatarText: {
        ...typography.h3,
        color: colors.surface,
    },
    userName: {
        ...typography.h4,
        color: colors.text,
    },
    userEmail: {
        ...typography.bodySmall,
        color: colors.textSecondary,
    },
    tabs: {
        flexDirection: 'row',
        marginBottom: spacing.lg,
        backgroundColor: colors.surfaceAlt,
        padding: 4,
        borderRadius: borderRadius.lg,
    },
    tab: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: spacing.sm,
        borderRadius: borderRadius.md,
    },
    tabActive: {
        backgroundColor: colors.surface,
        ...shadows.sm,
    },
    tabText: {
        ...typography.bodySmall,
        color: colors.textSecondary,
        fontWeight: '500',
    },
    tabTextActive: {
        color: colors.text,
        fontWeight: '600',
    },
    inputGroup: {
        marginBottom: spacing.md,
    },
    label: {
        ...typography.label,
        color: colors.textSecondary,
        marginBottom: spacing.xs,
    },
    input: {
        height: 48,
        backgroundColor: colors.surfaceAlt,
        borderRadius: borderRadius.lg,
        paddingHorizontal: spacing.md,
        borderWidth: 1,
        borderColor: colors.border,
        color: colors.text,
    },
    saveBtn: {
        backgroundColor: colors.primary,
        height: 48,
        borderRadius: borderRadius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: spacing.sm,
    },
    saveBtnText: {
        color: colors.surface,
        fontWeight: '600',
    },
    logoutBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: spacing.sm,
        marginTop: spacing.xl,
        paddingVertical: spacing.md,
        borderTopWidth: 1,
        borderTopColor: colors.border,
    },
    logoutBtnText: {
        color: colors.error,
        fontWeight: '600',
    },
    emptyTab: {
        alignItems: 'center',
        paddingVertical: spacing.xl,
        gap: spacing.md,
    },
    emptyText: {
        textAlign: 'center',
        color: colors.textMuted,
    },
});
