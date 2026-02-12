import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Image, Dimensions, Platform } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';

export function SplashScreen() {
    const { colors, theme } = useTheme();
    const logoScale = useRef(new Animated.Value(0)).current;
    const textOpacity = useRef(new Animated.Value(0)).current;
    const footerTranslateY = useRef(new Animated.Value(50)).current;

    useEffect(() => {
        Animated.sequence([
            // Animate Logo
            Animated.spring(logoScale, {
                toValue: 1,
                friction: 6,
                tension: 40,
                useNativeDriver: true,
            }),
            // Animate Text
            Animated.parallel([
                Animated.timing(textOpacity, {
                    toValue: 1,
                    duration: 800,
                    useNativeDriver: true,
                }),
                Animated.spring(footerTranslateY, {
                    toValue: 0,
                    friction: 8,
                    useNativeDriver: true,
                })
            ])
        ]).start();
    }, []);

    return (
        <View style={[styles.container, { backgroundColor: colors.primary }]}>
            <View style={styles.centerContent}>
                <Animated.View style={[styles.logoContainer, { transform: [{ scale: logoScale }] }]}>
                    <View style={styles.iconCircle}>
                        <Ionicons name="home" size={64} color={colors.primary} />
                    </View>
                </Animated.View>

                <Animated.View style={{ opacity: textOpacity }}>
                    <Text style={styles.appName}>
                        ANEX <Text style={{ color: colors.secondary }}>HUB</Text>
                    </Text>
                    <Text style={styles.tagline}>Find your perfect space</Text>
                </Animated.View>
            </View>

            <Animated.View
                style={[
                    styles.footer,
                    {
                        opacity: textOpacity,
                        transform: [{ translateY: footerTranslateY }]
                    }
                ]}
            >
                <Text style={styles.poweredBy}>Powered by</Text>
                <Text style={styles.developerName}>Oshanda Indeewara</Text>
            </Animated.View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    centerContent: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoContainer: {
        marginBottom: 20,
        ...Platform.select({
            ios: {
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.3,
                shadowRadius: 15,
            },
            android: {
                elevation: 10,
            },
        }),
        alignItems: 'center',
    },
    iconCircle: {
        width: 120,
        height: 120,
        borderRadius: 60,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
    },
    appName: {
        fontSize: 42,
        fontWeight: '900',
        color: '#fff',
        letterSpacing: 1,
        textAlign: 'center',
    },
    tagline: {
        fontSize: 16,
        color: 'rgba(255,255,255,0.7)',
        marginTop: 8,
        letterSpacing: 0.5,
        textAlign: 'center',
    },
    footer: {
        position: 'absolute',
        bottom: 50,
        alignItems: 'center',
    },
    poweredBy: {
        fontSize: 12,
        color: 'rgba(255,255,255,0.5)',
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    developerName: {
        fontSize: 16,
        color: '#fff',
        fontWeight: '600',
        marginTop: 4,
        letterSpacing: 0.5,
    }
});
