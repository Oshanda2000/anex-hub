import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Animated,
    Easing,
    Dimensions,
    StatusBar,
    Image,
} from 'react-native';

const { width, height } = Dimensions.get('window');

export function SplashScreen() {
    // Animations for Background Orbs
    const orb1Anim = useRef(new Animated.Value(0)).current;
    const orb2Anim = useRef(new Animated.Value(0)).current;

    // Phase 1 — logo entrance
    const logoScale = useRef(new Animated.Value(0.3)).current;
    const logoOpacity = useRef(new Animated.Value(0)).current;

    // Phase 2 — text slide-up & fade
    const titleY = useRef(new Animated.Value(40)).current;
    const titleOpacity = useRef(new Animated.Value(0)).current;
    const taglineOpacity = useRef(new Animated.Value(0)).current;
    const taglineY = useRef(new Animated.Value(30)).current;

    // Credit at the bottom
    const creditOpacity = useRef(new Animated.Value(0)).current;
    const creditY = useRef(new Animated.Value(20)).current;

    // Continuous slight floating motion for logo
    const floatAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        // Slow ambient orb animation
        const animateOrbs = () => {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(orb1Anim, { toValue: 1, duration: 6000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
                    Animated.timing(orb1Anim, { toValue: 0, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
                ])
            ).start();

            Animated.loop(
                Animated.sequence([
                    Animated.timing(orb2Anim, { toValue: 1, duration: 5000, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
                    Animated.timing(orb2Anim, { toValue: 0, duration: 5500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
                ])
            ).start();
        };

        const floatLoop = () => {
            Animated.loop(
                Animated.sequence([
                    Animated.timing(floatAnim, { toValue: -8, duration: 2500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
                    Animated.timing(floatAnim, { toValue: 0, duration: 2500, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
                ])
            ).start();
        };

        animateOrbs();

        // Main Entrance Sequence
        Animated.sequence([
            // 1. Logo fades and springs in
            Animated.delay(100),
            Animated.parallel([
                Animated.spring(logoScale, {
                    toValue: 1,
                    friction: 6,
                    tension: 50,
                    useNativeDriver: true,
                }),
                Animated.timing(logoOpacity, {
                    toValue: 1,
                    duration: 600,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
            ]),

            // 2. Title slides up smoothly
            Animated.stagger(150, [
                Animated.parallel([
                    Animated.timing(titleOpacity, {
                        toValue: 1, duration: 700,
                        easing: Easing.out(Easing.cubic),
                        useNativeDriver: true,
                    }),
                    Animated.timing(titleY, {
                        toValue: 0, duration: 700,
                        easing: Easing.out(Easing.cubic),
                        useNativeDriver: true,
                    }),
                ]),
                Animated.parallel([
                    Animated.timing(taglineOpacity, {
                        toValue: 1, duration: 600,
                        useNativeDriver: true,
                    }),
                    Animated.timing(taglineY, {
                        toValue: 0, duration: 600,
                        easing: Easing.out(Easing.quad),
                        useNativeDriver: true,
                    }),
                ]),
            ]),

            // 3. Bottom credit line
            Animated.delay(300),
            Animated.parallel([
                Animated.timing(creditOpacity, {
                    toValue: 1, duration: 800,
                    useNativeDriver: true,
                }),
                Animated.timing(creditY, {
                    toValue: 0, duration: 800,
                    easing: Easing.out(Easing.cubic),
                    useNativeDriver: true,
                }),
            ]),
        ]).start(() => {
            floatLoop();
        });

    }, []);

    // Orb Interpolations
    const orb1Scale = orb1Anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.4] });
    const orb1TransY = orb1Anim.interpolate({ inputRange: [0, 1], outputRange: [0, -30] });
    const orb2Scale = orb2Anim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.3] });
    const orb2TransY = orb2Anim.interpolate({ inputRange: [0, 1], outputRange: [0, 40] });

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#0B132B" translucent />

            {/* Ambient Background Orbs */}
            <Animated.View style={[
                styles.orb1,
                { transform: [{ scale: orb1Scale }, { translateY: orb1TransY }] }
            ]} />
            <Animated.View style={[
                styles.orb2,
                { transform: [{ scale: orb2Scale }, { translateY: orb2TransY }] }
            ]} />

            {/* Glass Blur Overlay */}
            <View style={styles.glassOverlay} />

            <Animated.View style={[styles.centerContent, { transform: [{ translateY: floatAnim }] }]}>
                {/* Modern Logo Card */}
                <Animated.View style={[
                    styles.logoWrapper,
                    {
                        opacity: logoOpacity,
                        transform: [{ scale: logoScale }],
                    }
                ]}>
                    <View style={styles.logoCard}>
                        <Image
                            source={require('../../assets/logo-new.png')}
                            style={styles.logoImage}
                            resizeMode="contain"
                        />
                    </View>
                </Animated.View>

                {/* Typography */}
                <Animated.View style={[styles.textBlock, { opacity: titleOpacity, transform: [{ translateY: titleY }] }]}>
                    <Text style={styles.title}>ANEX HUB</Text>

                    <Animated.View style={[styles.taglineRow, { opacity: taglineOpacity, transform: [{ translateY: taglineY }] }]}>
                        <View style={styles.taglineLine} />
                        <Text style={styles.tagline}>PREMIUM RENTALS</Text>
                        <View style={styles.taglineLine} />
                    </Animated.View>
                </Animated.View>
            </Animated.View>

            {/* Pinned Credit */}
            <Animated.View style={[styles.credit, { opacity: creditOpacity, transform: [{ translateY: creditY }] }]}>
                <Text style={styles.creditText}>Built with ♥ by </Text>
                <Text style={styles.creditName}>Oshanda Indeewara</Text>
            </Animated.View>
        </View>
    );
}

const LOGO_SIZE = 110;

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#0B132B',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
    },
    // Background Orbs for Premium glowing look
    orb1: {
        position: 'absolute',
        top: height * 0.15,
        left: -width * 0.2,
        width: width * 0.8,
        height: width * 0.8,
        borderRadius: width * 0.4,
        backgroundColor: 'rgba(56, 189, 248, 0.15)', // Neon Cyan
    },
    orb2: {
        position: 'absolute',
        bottom: height * 0.1,
        right: -width * 0.3,
        width: width * 0.9,
        height: width * 0.9,
        borderRadius: width * 0.45,
        backgroundColor: 'rgba(124, 58, 237, 0.15)', // Deep Purple
    },
    glassOverlay: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(11, 19, 43, 0.65)',
    },

    // Center content
    centerContent: {
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: -60, // Slight upward shift
    },
    logoWrapper: {
        marginBottom: 35,
        alignItems: 'center',
        justifyContent: 'center',
    },
    logoCard: {
        width: LOGO_SIZE,
        height: LOGO_SIZE,
        borderRadius: LOGO_SIZE / 2,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
        // Premium soft shadow
        shadowColor: '#38BDF8',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.3,
        shadowRadius: 24,
        elevation: 20,
        borderWidth: 1,
        borderColor: 'rgba(255, 255, 255, 0.8)',
    },
    logoImage: {
        width: LOGO_SIZE * 0.65,
        height: LOGO_SIZE * 0.65,
    },

    // Text styling
    textBlock: {
        alignItems: 'center',
    },
    title: {
        fontSize: 42,
        fontWeight: '900',
        color: '#FFFFFF',
        letterSpacing: 4,
        textAlign: 'center',
    },
    taglineRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 12,
        gap: 12,
    },
    taglineLine: {
        width: 30,
        height: 1,
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
    },
    tagline: {
        fontSize: 12,
        color: '#93C5FD',
        letterSpacing: 6,
        textAlign: 'center',
        fontWeight: '700',
        textTransform: 'uppercase',
    },

    // Credit styling
    credit: {
        position: 'absolute',
        bottom: 45,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
    },
    creditText: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.5)',
        letterSpacing: 0.5,
    },
    creditName: {
        fontSize: 13,
        color: '#38BDF8',
        fontWeight: '700',
        letterSpacing: 0.5,
    },
});
