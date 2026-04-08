import React, { useState, useEffect } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    Modal, StyleSheet, ScrollView, Linking,
    Alert, ActivityIndicator, Image,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { spacing, borderRadius, typography, shadows } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { User } from '../types';
import { changeUserPassword, updateUserProfile, updateUserPhoto } from '../services/auth.service';
import { uploadProfilePhoto } from '../services/storage.service';
import { sanitizeText, sanitizePhone } from '../utils/sanitize';

const APP_VERSION = '1.2.0';

interface ProfileModalProps {
    visible: boolean;
    onClose: () => void;
    user: User | null;
    onUpdateProfile: (name: string, phone: string, photoUrl?: string) => void;
    onLogout: () => void;
}

export function ProfileModal({ visible, onClose, user, onUpdateProfile, onLogout }: ProfileModalProps) {
    const { colors } = useTheme();
    const [name, setName] = useState(user?.name || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [photoUri, setPhotoUri] = useState<string | null>(user?.photoUrl || null);
    const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
    const [isSavingProfile, setIsSavingProfile] = useState(false);

    // Password change state
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [showOldPass, setShowOldPass] = useState(false);
    const [showNewPass, setShowNewPass] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);

    const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'support'>('profile');

    // Keep local state in sync when user prop changes
    useEffect(() => {
        setName(user?.name || '');
        setPhone(user?.phone || '');
        setPhotoUri(user?.photoUrl || null);
    }, [user]);

    // ── Pick & Upload Photo ─────────────────────────────────
    const handlePickPhoto = async () => {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            Alert.alert('Permission Required', 'Please allow access to your photo library.');
            return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [1, 1],   // force square crop
            quality: 0.7,
            base64: true,
        });
        if (result.canceled || !result.assets?.[0]) return;

        const asset = result.assets[0];
        setIsUploadingPhoto(true);
        try {
            const base64 = asset.base64
                ? `data:image/jpeg;base64,${asset.base64}`
                : asset.uri;

            const url = await uploadProfilePhoto(base64);
            setPhotoUri(url);

            if (user?.id) {
                await updateUserPhoto(user.id, url);
                onUpdateProfile(name, phone, url);
            }
            Alert.alert('✅ Photo Updated', 'Your profile photo has been updated!');
        } catch (e: any) {
            Alert.alert('Upload Failed', e?.message || 'Could not upload photo. Try again.');
        } finally {
            setIsUploadingPhoto(false);
        }
    };

    // ── Save Profile ─────────────────────────────────────────
    const handleSaveProfile = async () => {
        const trimmedName = sanitizeText(name);
        const trimmedPhone = sanitizePhone(phone);
        if (!trimmedName) {
            Alert.alert('Invalid Name', 'Please enter your name.');
            return;
        }
        setIsSavingProfile(true);
        try {
            onUpdateProfile(trimmedName, trimmedPhone, photoUri ?? undefined);
            Alert.alert('✅ Profile Saved', 'Your changes have been saved.');
        } catch {
            Alert.alert('Error', 'Failed to save profile. Please try again.');
        } finally {
            setIsSavingProfile(false);
        }
    };

    // ── Change Password ──────────────────────────────────────
    const handleChangePassword = async () => {
        if (!oldPassword || !newPassword || !confirmNewPassword) {
            Alert.alert('Missing Fields', 'Please fill in all fields');
            return;
        }
        if (newPassword.length < 8) {
            Alert.alert('Weak Password', 'New password must be at least 8 characters');
            return;
        }
        if (newPassword !== confirmNewPassword) {
            Alert.alert('Mismatch', 'New passwords do not match');
            return;
        }
        setIsChangingPassword(true);
        try {
            await changeUserPassword(oldPassword, newPassword);
            setOldPassword(''); setNewPassword(''); setConfirmNewPassword('');
            Alert.alert('✅ Password Changed', 'Your password has been updated successfully!');
        } catch (e: any) {
            const msg = e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential'
                ? 'Current password is incorrect.'
                : 'Failed to change password. Please try again.';
            Alert.alert('Error', msg);
        } finally {
            setIsChangingPassword(false);
        }
    };

    const handleDonation = (platform: string, url: string) => {
        Linking.openURL(url).catch(() =>
            Alert.alert('Error', `Could not open ${platform}.`)
        );
    };

    const initialsLetter = user?.name?.charAt(0).toUpperCase() ?? '?';

    return (
        <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
            <View style={[styles.modalOverlay]}>
                <View style={[styles.container, { backgroundColor: colors.surface }]}>

                    {/* Header */}
                    <View style={[styles.header, { borderBottomColor: colors.border }]}>
                        <Text style={[styles.title, { color: colors.text }]}>My Profile</Text>
                        <TouchableOpacity onPress={onClose}>
                            <Ionicons name="close" size={24} color={colors.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    {/* Avatar Section */}
                    <View style={styles.avatarSection}>
                        <TouchableOpacity onPress={handlePickPhoto} style={styles.avatarWrapper} disabled={isUploadingPhoto}>
                            {photoUri ? (
                                <Image source={{ uri: photoUri }} style={styles.avatarImage} />
                            ) : (
                                <View style={[styles.avatarPlaceholder, { backgroundColor: colors.primary }]}>
                                    <Text style={[styles.avatarText, { color: colors.surface }]}>{initialsLetter}</Text>
                                </View>
                            )}
                            <View style={[styles.cameraOverlay, { backgroundColor: colors.primary }]}>
                                {isUploadingPhoto
                                    ? <ActivityIndicator size="small" color="#fff" />
                                    : <Ionicons name="camera" size={14} color="#fff" />
                                }
                            </View>
                        </TouchableOpacity>
                        <View style={styles.userInfo}>
                            <Text style={[styles.userName, { color: colors.text }]}>{user?.name}</Text>
                            <Text style={[styles.userEmail, { color: colors.textSecondary }]}>{user?.email}</Text>
                            <View style={styles.versionBadge}>
                                <Ionicons name="information-circle-outline" size={12} color={colors.textMuted} />
                                <Text style={[styles.versionText, { color: colors.textMuted }]}>ANEX HUB v{APP_VERSION}</Text>
                            </View>
                        </View>
                    </View>

                    {/* Tabs */}
                    <View style={[styles.tabs, { backgroundColor: colors.surfaceAlt }]}>
                        {(['profile', 'password', 'support'] as const).map(tab => (
                            <TouchableOpacity
                                key={tab}
                                style={[styles.tab, activeTab === tab && [styles.tabActive, { backgroundColor: colors.surface }]]}
                                onPress={() => setActiveTab(tab)}
                            >
                                <Ionicons
                                    name={tab === 'profile' ? 'person-outline' : tab === 'password' ? 'lock-closed-outline' : 'heart-outline'}
                                    size={14}
                                    color={activeTab === tab ? colors.primary : colors.textSecondary}
                                />
                                <Text style={[styles.tabText, { color: activeTab === tab ? colors.primary : colors.textSecondary },
                                activeTab === tab && styles.tabTextActive]}>
                                    {tab === 'profile' ? 'Profile' : tab === 'password' ? 'Security' : 'Support'}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

                        {/* ── Profile Tab ─────────────────────────────── */}
                        {activeTab === 'profile' && (
                            <View style={styles.tabContent}>
                                <View style={styles.inputGroup}>
                                    <Text style={[styles.label, { color: colors.textSecondary }]}>Full Name</Text>
                                    <View style={[styles.inputRow, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                                        <Ionicons name="person-outline" size={16} color={colors.textMuted} style={styles.inputIcon} />
                                        <TextInput
                                            style={[styles.input, { color: colors.text }]}
                                            value={name}
                                            onChangeText={setName}
                                            placeholder="Your Name"
                                            placeholderTextColor={colors.textMuted}
                                        />
                                    </View>
                                </View>
                                <View style={styles.inputGroup}>
                                    <Text style={[styles.label, { color: colors.textSecondary }]}>Phone Number</Text>
                                    <View style={[styles.inputRow, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                                        <Ionicons name="call-outline" size={16} color={colors.textMuted} style={styles.inputIcon} />
                                        <TextInput
                                            style={[styles.input, { color: colors.text }]}
                                            value={phone}
                                            onChangeText={setPhone}
                                            placeholder="+94 77 123 4567"
                                            placeholderTextColor={colors.textMuted}
                                            keyboardType="phone-pad"
                                        />
                                    </View>
                                </View>
                                <TouchableOpacity
                                    style={[styles.saveBtn, { backgroundColor: colors.primary }, isSavingProfile && { opacity: 0.7 }]}
                                    onPress={handleSaveProfile}
                                    disabled={isSavingProfile}
                                >
                                    {isSavingProfile
                                        ? <ActivityIndicator color="#fff" />
                                        : <Text style={styles.saveBtnText}>Save Changes</Text>
                                    }
                                </TouchableOpacity>
                            </View>
                        )}

                        {/* ── Security Tab ────────────────────────────── */}
                        {activeTab === 'password' && (
                            <View style={styles.tabContent}>
                                {[
                                    { label: 'Current Password', value: oldPassword, setter: setOldPassword, show: showOldPass, toggle: () => setShowOldPass(!showOldPass) },
                                    { label: 'New Password', value: newPassword, setter: setNewPassword, show: showNewPass, toggle: () => setShowNewPass(!showNewPass) },
                                    { label: 'Confirm New Password', value: confirmNewPassword, setter: setConfirmNewPassword, show: showNewPass, toggle: () => setShowNewPass(!showNewPass) },
                                ].map(field => (
                                    <View style={styles.inputGroup} key={field.label}>
                                        <Text style={[styles.label, { color: colors.textSecondary }]}>{field.label}</Text>
                                        <View style={[styles.inputRow, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                                            <Ionicons name="lock-closed-outline" size={16} color={colors.textMuted} style={styles.inputIcon} />
                                            <TextInput
                                                style={[styles.input, { color: colors.text }]}
                                                value={field.value}
                                                onChangeText={field.setter}
                                                placeholder="••••••••"
                                                placeholderTextColor={colors.textMuted}
                                                secureTextEntry={!field.show}
                                            />
                                            <TouchableOpacity onPress={field.toggle}>
                                                <Ionicons name={field.show ? 'eye-off-outline' : 'eye-outline'} size={16} color={colors.textMuted} />
                                            </TouchableOpacity>
                                        </View>
                                    </View>
                                ))}
                                <TouchableOpacity
                                    style={[styles.saveBtn, { backgroundColor: colors.primary }, isChangingPassword && { opacity: 0.6 }]}
                                    onPress={handleChangePassword}
                                    disabled={isChangingPassword}
                                >
                                    {isChangingPassword
                                        ? <ActivityIndicator color="#fff" />
                                        : <Text style={styles.saveBtnText}>Change Password</Text>
                                    }
                                </TouchableOpacity>
                            </View>
                        )}

                        {/* ── Support Tab ──────────────────────────────── */}
                        {activeTab === 'support' && (
                            <View style={styles.tabContent}>
                                <View style={[styles.appreciationSection, { backgroundColor: colors.surfaceAlt }]}>
                                    <Ionicons name="heart" size={32} color="#ef4444" />
                                    <Text style={[styles.appreciationTitle, { color: colors.text }]}>Support the Developer</Text>
                                    <Text style={[styles.appreciationText, { color: colors.textSecondary }]}>
                                        If you find ANEX HUB helpful, consider supporting its development!
                                    </Text>
                                </View>

                                <View style={styles.donationSection}>
                                    {[
                                        { name: 'PayPal', icon: 'logo-paypal' as const, color: '#0070BA', url: 'https://paypal.me/yourusername', subtitle: 'One-time donation' },
                                        { name: 'Buy Me a Coffee', icon: 'cafe' as const, color: '#FFDD00', iconColor: '#000', url: 'https://buymeacoffee.com/yourusername', subtitle: 'Support with a coffee ☕' },
                                        { name: 'Ko-fi', icon: 'gift' as const, color: '#13C3FF', url: 'https://ko-fi.com/yourusername', subtitle: 'Monthly or one-time' },
                                    ].map(d => (
                                        <TouchableOpacity
                                            key={d.name}
                                            style={[styles.donationCard, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}
                                            onPress={() => handleDonation(d.name, d.url)}
                                        >
                                            <View style={[styles.donationIcon, { backgroundColor: d.color }]}>
                                                <Ionicons name={d.icon} size={22} color={d.iconColor || '#fff'} />
                                            </View>
                                            <View style={{ flex: 1 }}>
                                                <Text style={[styles.donationTitle, { color: colors.text }]}>{d.name}</Text>
                                                <Text style={[styles.donationSubtitle, { color: colors.textSecondary }]}>{d.subtitle}</Text>
                                            </View>
                                            <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                                        </TouchableOpacity>
                                    ))}
                                </View>

                                {/* Bank Transfer */}
                                <View style={[styles.bankCard, { backgroundColor: colors.surfaceAlt, borderColor: colors.border }]}>
                                    <Text style={[styles.bankTitle, { color: colors.text }]}>🏦 Bank Transfer</Text>
                                    {[
                                        ['Bank', 'Commercial Bank'],
                                        ['Account Name', 'J.M.Oshanda Indeewara'],
                                        ['Account No', '8006347716'],
                                        ['Branch', 'Anuradhapura New Branch'],
                                    ].map(([label, val]) => (
                                        <View key={label} style={styles.bankRow}>
                                            <Text style={[styles.bankLabel, { color: colors.textSecondary }]}>{label}</Text>
                                            <Text style={[styles.bankValue, { color: colors.text }]}>{val}</Text>
                                        </View>
                                    ))}
                                </View>

                                <View style={[styles.thankYouRow, { backgroundColor: colors.surfaceAlt }]}>
                                    <Ionicons name="sparkles" size={14} color="#f59e0b" />
                                    <Text style={[styles.thankYouText, { color: colors.textSecondary }]}>Every contribution is deeply appreciated! 🙏</Text>
                                </View>
                            </View>
                        )}

                        {/* Sign Out */}
                        <TouchableOpacity style={[styles.logoutBtn, { borderTopColor: colors.border }]} onPress={onLogout}>
                            <Ionicons name="log-out-outline" size={20} color="#ef4444" />
                            <Text style={styles.logoutBtnText}>Sign Out</Text>
                        </TouchableOpacity>

                        <View style={{ height: 24 }} />
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    modalOverlay: {
        flex: 1, backgroundColor: 'rgba(0,0,0,0.6)',
        justifyContent: 'center', padding: spacing.lg,
    },
    container: {
        borderRadius: borderRadius.xl,
        ...shadows.lg, maxHeight: '92%', overflow: 'hidden',
    },
    header: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'center', padding: spacing.xl,
        paddingBottom: spacing.md, borderBottomWidth: 1,
    },
    title: { ...typography.h3 },
    avatarSection: {
        flexDirection: 'row', alignItems: 'center',
        gap: spacing.md, padding: spacing.xl, paddingTop: spacing.lg,
    },
    avatarWrapper: { position: 'relative' },
    avatarImage: { width: 72, height: 72, borderRadius: 36 },
    avatarPlaceholder: {
        width: 72, height: 72, borderRadius: 36,
        alignItems: 'center', justifyContent: 'center',
    },
    avatarText: { ...typography.h2 },
    cameraOverlay: {
        position: 'absolute', bottom: 0, right: 0,
        width: 24, height: 24, borderRadius: 12,
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderColor: '#fff',
    },
    userInfo: { flex: 1 },
    userName: { ...typography.h4 },
    userEmail: { ...typography.bodySmall, marginTop: 2 },
    versionBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 },
    versionText: { ...typography.caption },
    tabs: {
        flexDirection: 'row', marginHorizontal: spacing.xl,
        marginBottom: spacing.md, padding: 3,
        borderRadius: borderRadius.lg,
    },
    tab: {
        flex: 1, flexDirection: 'row', alignItems: 'center',
        justifyContent: 'center', paddingVertical: spacing.sm,
        borderRadius: borderRadius.md, gap: 4,
    },
    tabActive: { ...shadows.sm },
    tabText: { ...typography.caption, fontWeight: '500' },
    tabTextActive: { fontWeight: '700' },
    tabContent: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm },
    inputGroup: { marginBottom: spacing.md },
    label: { ...typography.label, marginBottom: spacing.xs },
    inputRow: {
        flexDirection: 'row', alignItems: 'center',
        borderRadius: borderRadius.lg, borderWidth: 1,
        paddingHorizontal: spacing.md, height: 50,
    },
    inputIcon: { marginRight: spacing.sm },
    input: { flex: 1, height: '100%', fontSize: 15 },
    saveBtn: {
        height: 50, borderRadius: borderRadius.lg,
        alignItems: 'center', justifyContent: 'center',
        marginTop: spacing.sm,
    },
    saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
    appreciationSection: {
        alignItems: 'center', padding: spacing.lg,
        borderRadius: borderRadius.lg, gap: spacing.sm, marginBottom: spacing.lg,
    },
    appreciationTitle: { ...typography.h4 },
    appreciationText: { ...typography.bodySmall, textAlign: 'center', lineHeight: 20 },
    donationSection: { gap: spacing.sm, marginBottom: spacing.lg },
    donationCard: {
        flexDirection: 'row', alignItems: 'center',
        padding: spacing.md, borderRadius: borderRadius.lg,
        gap: spacing.md, borderWidth: 1,
    },
    donationIcon: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
    donationTitle: { ...typography.bodyMedium, fontWeight: '600' },
    donationSubtitle: { ...typography.caption, marginTop: 2 },
    bankCard: {
        padding: spacing.md, borderRadius: borderRadius.lg,
        borderWidth: 1, marginBottom: spacing.md, gap: spacing.xs,
    },
    bankTitle: { ...typography.bodyMedium, fontWeight: '700', marginBottom: spacing.xs },
    bankRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 2 },
    bankLabel: { ...typography.bodySmall },
    bankValue: { ...typography.bodySmall, fontWeight: '600' },
    thankYouRow: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        gap: spacing.xs, padding: spacing.md, borderRadius: borderRadius.lg,
        marginBottom: spacing.lg,
    },
    thankYouText: { ...typography.bodySmall, fontStyle: 'italic' },
    logoutBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        gap: spacing.sm, marginTop: spacing.md, marginHorizontal: spacing.xl,
        paddingVertical: spacing.md, borderTopWidth: 1,
    },
    logoutBtnText: { color: '#ef4444', fontWeight: '700', fontSize: 15 },
});
