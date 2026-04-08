import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    Modal, StyleSheet, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography, shadows } from '../constants/theme';
import { User } from '../types';
import { registerUser, loginUser, resetPassword } from '../services/auth.service';
import { isValidEmail, sanitizeText, sanitizePhone } from '../utils/sanitize';

interface AuthModalProps {
    visible: boolean;
    onClose: () => void;
    onAuthSuccess: (user: User) => void;
}

type AuthMode = 'login' | 'register' | 'forgot';

export function AuthModal({ visible, onClose, onAuthSuccess }: AuthModalProps) {
    const [authMode, setAuthMode] = useState<AuthMode>('login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const resetForm = () => {
        setName(''); setEmail(''); setPassword(''); setConfirmPassword('');
        setShowPassword(false);
        setAuthMode('login');
    };

    // ── Forgot Password ──────────────────────────────────────
    const handleForgotPassword = async () => {
        if (!email.trim()) {
            Alert.alert('Enter Email', 'Please enter your email address first.');
            return;
        }
        if (!isValidEmail(email)) {
            Alert.alert('Invalid Email', 'Please enter a valid email address.');
            return;
        }
        setIsLoading(true);
        try {
            await resetPassword(email.trim());
            Alert.alert(
                'Email Sent ✉️',
                `Password reset link sent to ${email.trim()}. Check your inbox.`,
                [{ text: 'OK', onPress: () => setAuthMode('login') }]
            );
        } catch (e: any) {
            const msg = e.code === 'auth/user-not-found'
                ? 'No account found with this email.'
                : 'Failed to send reset email. Try again.';
            Alert.alert('Error', msg);
        } finally {
            setIsLoading(false);
        }
    };

    // ── Login ─────────────────────────────────────────────────
    const handleLogin = async () => {
        if (!email.trim() || !password) {
            Alert.alert('Missing Fields', 'Please enter your email and password.');
            return;
        }
        if (!isValidEmail(email)) {
            Alert.alert('Invalid Email', 'Please enter a valid email address.');
            return;
        }
        setIsLoading(true);
        try {
            const user = await loginUser(email.trim().toLowerCase(), password);
            onAuthSuccess(user);
            onClose();
            resetForm();
        } catch (e: any) {
            const msg =
                e.code === 'auth/user-not-found' ? 'No account found with this email.' :
                    e.code === 'auth/wrong-password' || e.code === 'auth/invalid-credential' ? 'Incorrect password. Try again.' :
                        e.code === 'auth/invalid-email' ? 'Invalid email address.' :
                            e.code === 'auth/too-many-requests' ? 'Too many attempts. Try again later.' :
                                'Login failed. Please try again.';
            Alert.alert('Sign In Failed', msg);
        } finally {
            setIsLoading(false);
        }
    };

    // ── Register ──────────────────────────────────────────────
    const handleRegister = async () => {
        const trimmedName = sanitizeText(name);
        const trimmedEmail = email.trim().toLowerCase();

        if (!trimmedName || !trimmedEmail || !password) {
            Alert.alert('Missing Fields', 'Please fill in all fields.');
            return;
        }
        if (trimmedName.length < 2) {
            Alert.alert('Invalid Name', 'Name must be at least 2 characters.');
            return;
        }
        if (!isValidEmail(trimmedEmail)) {
            Alert.alert('Invalid Email', 'Please enter a valid email address.');
            return;
        }
        if (password.length < 8) {
            Alert.alert('Weak Password', 'Password must be at least 8 characters.');
            return;
        }
        if (!/[A-Z]/.test(password)) {
            Alert.alert('Weak Password', 'Password must contain at least one uppercase letter.');
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('Password Mismatch', 'Passwords do not match.');
            return;
        }

        setIsLoading(true);
        try {
            const user = await registerUser(trimmedName, trimmedEmail, password);
            onAuthSuccess(user);
            Alert.alert(
                'Welcome to ANEX HUB! 🎉',
                `Hi ${trimmedName}! Your account has been created successfully.`,
                [{ text: 'Get Started', onPress: onClose }]
            );
            resetForm();
        } catch (e: any) {
            const msg =
                e.code === 'auth/email-already-in-use' ? 'An account with this email already exists.' :
                    e.code === 'auth/invalid-email' ? 'Invalid email address.' :
                        e.code === 'auth/weak-password' ? 'Password is too weak. Use at least 8 characters.' :
                            'Registration failed. Please try again.';
            Alert.alert('Sign Up Failed', msg);
        } finally {
            setIsLoading(false);
        }
    };

    const getTitle = () => {
        if (authMode === 'forgot') return 'Reset Password';
        if (authMode === 'register') return 'Create Account';
        return 'Welcome Back!';
    };

    return (
        <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
            <View style={styles.modalOverlay}>
                <View style={styles.container}>
                    {/* Header */}
                    <View style={styles.header}>
                        <View>
                            <Text style={styles.title}>{getTitle()}</Text>
                            <Text style={styles.subtitle}>
                                {authMode === 'forgot' ? 'We\'ll send a reset link to your email' :
                                    authMode === 'register' ? 'Join ANEX HUB today' :
                                        'Sign in to your account'}
                            </Text>
                        </View>
                        <TouchableOpacity onPress={() => { onClose(); resetForm(); }}>
                            <Ionicons name="close" size={24} color={colors.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">

                        {/* Name (register only) */}
                        {authMode === 'register' && (
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Full Name</Text>
                                <View style={styles.inputRow}>
                                    <Ionicons name="person-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Oshanda Indeewara"
                                        placeholderTextColor={colors.textMuted}
                                        value={name}
                                        onChangeText={setName}
                                        autoCapitalize="words"
                                    />
                                </View>
                            </View>
                        )}

                        {/* Email */}
                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Email Address</Text>
                            <View style={styles.inputRow}>
                                <Ionicons name="mail-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                                <TextInput
                                    style={styles.input}
                                    placeholder="you@example.com"
                                    placeholderTextColor={colors.textMuted}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    autoCorrect={false}
                                    value={email}
                                    onChangeText={setEmail}
                                />
                            </View>
                        </View>

                        {/* Password (not on forgot) */}
                        {authMode !== 'forgot' && (
                            <View style={styles.inputGroup}>
                                <View style={styles.labelRow}>
                                    <Text style={styles.label}>Password</Text>
                                    {authMode === 'login' && (
                                        <TouchableOpacity onPress={() => setAuthMode('forgot')}>
                                            <Text style={styles.forgotLink}>Forgot password?</Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                                <View style={styles.inputRow}>
                                    <Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                                    <TextInput
                                        style={styles.input}
                                        placeholder={authMode === 'register' ? 'Min. 8 chars, 1 uppercase' : '••••••••'}
                                        placeholderTextColor={colors.textMuted}
                                        secureTextEntry={!showPassword}
                                        value={password}
                                        onChangeText={setPassword}
                                    />
                                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.eyeBtn}>
                                        <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.textMuted} />
                                    </TouchableOpacity>
                                </View>
                            </View>
                        )}

                        {/* Confirm Password (register only) */}
                        {authMode === 'register' && (
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Confirm Password</Text>
                                <View style={styles.inputRow}>
                                    <Ionicons name="lock-closed-outline" size={18} color={colors.textMuted} style={styles.inputIcon} />
                                    <TextInput
                                        style={styles.input}
                                        placeholder="Re-enter password"
                                        placeholderTextColor={colors.textMuted}
                                        secureTextEntry={!showPassword}
                                        value={confirmPassword}
                                        onChangeText={setConfirmPassword}
                                    />
                                </View>
                                {/* Password strength hint */}
                                {password.length > 0 && (
                                    <View style={styles.strengthRow}>
                                        <View style={[styles.strengthBar, { backgroundColor: password.length >= 8 && /[A-Z]/.test(password) ? '#22c55e' : password.length >= 6 ? '#f59e0b' : '#ef4444' }]} />
                                        <Text style={styles.strengthText}>
                                            {password.length >= 8 && /[A-Z]/.test(password) ? '✅ Strong' :
                                                password.length >= 6 ? '⚠️ Medium' : '❌ Weak'}
                                        </Text>
                                    </View>
                                )}
                            </View>
                        )}

                        {/* Submit Button */}
                        <TouchableOpacity
                            style={[styles.submitBtn, isLoading && { opacity: 0.7 }]}
                            onPress={
                                authMode === 'forgot' ? handleForgotPassword :
                                    authMode === 'login' ? handleLogin : handleRegister
                            }
                            disabled={isLoading}
                        >
                            {isLoading ? (
                                <ActivityIndicator color="#fff" />
                            ) : (
                                <Text style={styles.submitBtnText}>
                                    {authMode === 'forgot' ? 'Send Reset Link' :
                                        authMode === 'login' ? 'Sign In' : 'Create Account'}
                                </Text>
                            )}
                        </TouchableOpacity>

                        {/* Toggle between login/register */}
                        {authMode === 'forgot' ? (
                            <TouchableOpacity style={styles.toggleBtn} onPress={() => setAuthMode('login')}>
                                <Text style={styles.toggleText}>
                                    ← <Text style={styles.toggleTextHighlight}>Back to Sign In</Text>
                                </Text>
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity
                                style={styles.toggleBtn}
                                onPress={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                            >
                                <Text style={styles.toggleText}>
                                    {authMode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                                    <Text style={styles.toggleTextHighlight}>
                                        {authMode === 'login' ? 'Sign up free' : 'Sign in'}
                                    </Text>
                                </Text>
                            </TouchableOpacity>
                        )}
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
        backgroundColor: colors.surface, borderRadius: borderRadius.xl,
        padding: spacing.xl, ...shadows.lg, maxHeight: '90%',
    },
    header: {
        flexDirection: 'row', justifyContent: 'space-between',
        alignItems: 'flex-start', marginBottom: spacing.xl,
    },
    title: { ...typography.h3, color: colors.text },
    subtitle: { ...typography.bodySmall, color: colors.textSecondary, marginTop: 2 },
    inputGroup: { marginBottom: spacing.md },
    label: { ...typography.label, color: colors.textSecondary, marginBottom: spacing.xs },
    labelRow: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        marginBottom: spacing.xs,
    },
    forgotLink: { ...typography.bodySmall, color: colors.primary, fontWeight: '600' },
    inputRow: {
        flexDirection: 'row', alignItems: 'center',
        backgroundColor: colors.surfaceAlt,
        borderRadius: borderRadius.lg,
        borderWidth: 1, borderColor: colors.border,
        paddingHorizontal: spacing.md, height: 50,
    },
    inputIcon: { marginRight: spacing.sm },
    input: { flex: 1, height: '100%', color: colors.text, fontSize: 15 },
    eyeBtn: { padding: spacing.xs },
    strengthRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: 6 },
    strengthBar: { height: 4, width: 60, borderRadius: 2 },
    strengthText: { ...typography.caption, color: colors.textSecondary },
    submitBtn: {
        backgroundColor: colors.primary, height: 52,
        borderRadius: borderRadius.lg, alignItems: 'center', justifyContent: 'center',
        marginTop: spacing.md, marginBottom: spacing.lg,
    },
    submitBtnText: { color: colors.textInverse, fontWeight: '700', fontSize: 16 },
    toggleBtn: { alignItems: 'center', paddingBottom: spacing.md },
    toggleText: { ...typography.bodySmall, color: colors.textSecondary },
    toggleTextHighlight: { color: colors.primary, fontWeight: '700' },
});
