import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Modal,
    StyleSheet,
    ScrollView,
    Alert,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography, shadows } from '../constants/theme';
import { User } from '../types';

interface AuthModalProps {
    visible: boolean;
    onClose: () => void;
    onAuthSuccess: (user: User) => void;
}

export function AuthModal({ visible, onClose, onAuthSuccess }: AuthModalProps) {
    const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const resetForm = () => {
        setName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setAuthMode('login');
    };

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        try {
            const usersData = await AsyncStorage.getItem('anex_users');
            const users: User[] = usersData ? JSON.parse(usersData) : [];
            const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());

            if (!foundUser) {
                Alert.alert('Error', 'User not found. Please register first.');
                return;
            }

            // In a real app, use hashed passwords!
            // This checks a potential password field that might not be on the User type directly 
            // if we follow the strict type, but for now we assume it matches or we store pwd separately
            // The User type in types/index.ts DOES NOT have password. 
            // We'll need to handle this. For now, we'll skip password check validation against the object 
            // or assume it's stored/retrieved differently.
            // *Wait*, existing App.tsx stored password in the User object.
            // I should probably extend the User type locally or just ignore TS for the checking.
            // Or better: update User type to include optional password for local storage auth?
            // Actually, for security, let's just accept the extensive migration might drop old passwords if structure changes.
            // But let's check basic matching if possible.
            // Assuming the stored object has it even if type doesn't definition says so.    

            // Hack for prototype:
            if ((foundUser as any).password !== password) {
                Alert.alert('Error', 'Incorrect password');
                return;
            }

            onAuthSuccess(foundUser);
            onClose();
            resetForm();
        } catch (e) {
            Alert.alert('Error', 'Failed to login');
        }
    };

    const handleRegister = async () => {
        if (!name || !email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        if (password.length < 6) {
            Alert.alert('Error', 'Password must be at least 6 characters');
            return;
        }

        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        try {
            const usersData = await AsyncStorage.getItem('anex_users');
            const users: User[] = usersData ? JSON.parse(usersData) : [];

            if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
                Alert.alert('Error', 'An account with this email already exists');
                return;
            }

            const newUser: User = {
                id: Date.now().toString(),
                name,
                email,
                phone: '', // Default empty
                createdAt: new Date().toISOString(),
                savedListings: [],
                myListings: [],
                // @ts-ignore: Storing password locally for demo
                password: password,
            };

            users.push(newUser);
            await AsyncStorage.setItem('anex_users', JSON.stringify(users));

            onAuthSuccess(newUser);
            onClose();
            resetForm();
        } catch (e) {
            Alert.alert('Error', 'Failed to register');
        }
    };

    return (
        <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
            <View style={styles.modalOverlay}>
                <View style={styles.container}>
                    <View style={styles.header}>
                        <Text style={styles.title}>
                            {authMode === 'login' ? 'Welcome Back!' : 'Create Account'}
                        </Text>
                        <TouchableOpacity onPress={onClose}>
                            <IoniconsIcon name="close" size={24} color={colors.textSecondary} />
                        </TouchableOpacity>
                    </View>

                    <ScrollView showsVerticalScrollIndicator={false}>
                        {authMode === 'register' && (
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Full Name</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="John Doe"
                                    placeholderTextColor={colors.textMuted}
                                    value={name}
                                    onChangeText={setName}
                                />
                            </View>
                        )}

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Email</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="you@example.com"
                                placeholderTextColor={colors.textMuted}
                                keyboardType="email-address"
                                autoCapitalize="none"
                                value={email}
                                onChangeText={setEmail}
                            />
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Password</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="••••••••"
                                placeholderTextColor={colors.textMuted}
                                secureTextEntry
                                value={password}
                                onChangeText={setPassword}
                            />
                        </View>

                        {authMode === 'register' && (
                            <View style={styles.inputGroup}>
                                <Text style={styles.label}>Confirm Password</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="••••••••"
                                    placeholderTextColor={colors.textMuted}
                                    secureTextEntry
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                />
                            </View>
                        )}

                        <TouchableOpacity
                            style={styles.submitBtn}
                            onPress={authMode === 'login' ? handleLogin : handleRegister}
                        >
                            <Text style={styles.submitBtnText}>
                                {authMode === 'login' ? 'Sign In' : 'Create Account'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.toggleBtn}
                            onPress={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                        >
                            <Text style={styles.toggleText}>
                                {authMode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                                <Text style={styles.toggleTextHighlight}>
                                    {authMode === 'login' ? 'Sign up' : 'Sign in'}
                                </Text>
                            </Text>
                        </TouchableOpacity>
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
}

// Temporary Icon component to avoid dependency issues if Ionicons fails import
const IoniconsIcon = ({ name, size, color }: any) => {
    // We can assume it works as used elsewhere, but for cleanliness:
    const { Ionicons } = require('@expo/vector-icons');
    return <Ionicons name={name} size={size} color={color} />;
};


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
        maxHeight: '80%',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: spacing.xl,
    },
    title: {
        ...typography.h3,
        color: colors.text,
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
    submitBtn: {
        backgroundColor: colors.primary,
        height: 50,
        borderRadius: borderRadius.lg,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: spacing.md,
        marginBottom: spacing.lg,
    },
    submitBtnText: {
        color: colors.textInverse,
        fontWeight: '600',
        fontSize: 16,
    },
    toggleBtn: {
        alignItems: 'center',
    },
    toggleText: {
        ...typography.bodySmall,
        color: colors.textSecondary,
    },
    toggleTextHighlight: {
        color: colors.secondaryDark,
        fontWeight: '600',
    },
});
