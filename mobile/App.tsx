import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  Linking,
  useColorScheme,
  StatusBar,
  Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Types
interface Listing {
  id: string;
  title: string;
  price: number;
  currency: string;
  location: string;
  city: string;
  contact: string;
  description: string;
  propertyType: string;
  genderPreference: string;
  facilities: string[];
  postedAt: string;
  userId?: string;
}

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password: string;
  createdAt: string;
}

const CITIES = ['Malabe', 'Kaduwela', 'Athurugiriya', 'Battaramulla', 'Nugegoda', 'Moratuwa', 'Colombo', 'Kandy', 'Gampaha'];
const PROPERTY_TYPES = ['Boarding Room', 'Annex', 'House', 'Apartment', 'Single Room'];
const FACILITIES = ['WiFi', 'Parking', 'Kitchen', 'A/C', 'Hot Water', 'Attached Bath'];
const CURRENCIES = [
  { code: 'LKR', symbol: 'Rs', name: 'Sri Lankan Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
];

// Brand Colors
const COLORS = {
  navy: '#0B1C2D',
  mint: '#2DD4BF',
  sky: '#38BDF8',
  white: '#FFFFFF',
  dark: {
    bg: '#0f172a',
    card: '#1e293b',
    border: '#334155',
    text: '#f1f5f9',
    textSecondary: '#94a3b8',
  },
  light: {
    bg: '#f1f5f9',
    card: '#ffffff',
    border: '#e2e8f0',
    text: '#0B1C2D',
    textSecondary: '#64748b',
  }
};

// Sample data
const SAMPLE_LISTINGS: Listing[] = [
  {
    id: '1',
    title: 'Spacious Boarding Room in Malabe',
    price: 27000,
    currency: 'LKR',
    location: 'Near SLIIT Campus',
    city: 'Malabe',
    contact: '+94771234567',
    description: 'Fully furnished room with attached bathroom. Female only.',
    propertyType: 'Boarding Room',
    genderPreference: 'Female',
    facilities: ['WiFi', 'Parking', 'Kitchen', 'Attached Bath'],
    postedAt: new Date().toISOString(),
  },
  {
    id: '2',
    title: 'Modern Annex for Rent in Nugegoda',
    price: 45000,
    currency: 'LKR',
    location: 'Close to High Level Road',
    city: 'Nugegoda',
    contact: '+94777654321',
    description: 'Brand new annex with 2 bedrooms. Ideal for families.',
    propertyType: 'Annex',
    genderPreference: 'Any',
    facilities: ['WiFi', 'Parking', 'Kitchen', 'A/C', 'Hot Water'],
    postedAt: new Date().toISOString(),
  },
];

const getCurrencySymbol = (code: string) => {
  const currency = CURRENCIES.find(c => c.code === code);
  return currency?.symbol || code;
};

export default function App() {
  // Theme
  const systemColorScheme = useColorScheme();
  const [isDarkMode, setIsDarkMode] = useState(systemColorScheme === 'dark');
  const theme = isDarkMode ? COLORS.dark : COLORS.light;

  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Listings state
  const [listings, setListings] = useState<Listing[]>(SAMPLE_LISTINGS);
  const [filteredListings, setFilteredListings] = useState<Listing[]>(SAMPLE_LISTINGS);
  const [showPostForm, setShowPostForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [toast, setToast] = useState('');

  // Auth form state
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');

  // Profile form state
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [profileTab, setProfileTab] = useState<'profile' | 'password'>('profile');

  // Post form state
  const [formTitle, setFormTitle] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formCurrency, setFormCurrency] = useState('LKR');
  const [formLocation, setFormLocation] = useState('');
  const [formCity, setFormCity] = useState('Malabe');
  const [formContact, setFormContact] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formPropertyType, setFormPropertyType] = useState('Boarding Room');
  const [formGender, setFormGender] = useState('Any');
  const [formFacilities, setFormFacilities] = useState<string[]>([]);

  // Load saved data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('anex_theme');
      if (savedTheme) setIsDarkMode(savedTheme === 'dark');

      const savedUser = await AsyncStorage.getItem('anex_current_user');
      if (savedUser) setUser(JSON.parse(savedUser));

      const savedListings = await AsyncStorage.getItem('anex_listings');
      if (savedListings) {
        const parsed = JSON.parse(savedListings);
        setListings(parsed);
        setFilteredListings(parsed);
      }
    } catch (e) {
      console.log('Error loading data:', e);
    }
  };

  const saveListings = async (newListings: Listing[]) => {
    try {
      await AsyncStorage.setItem('anex_listings', JSON.stringify(newListings));
    } catch (e) {
      console.log('Error saving listings:', e);
    }
  };

  const toggleTheme = async () => {
    const newTheme = !isDarkMode;
    setIsDarkMode(newTheme);
    await AsyncStorage.setItem('anex_theme', newTheme ? 'dark' : 'light');
  };

  // Auth functions
  const handleLogin = async () => {
    if (!authEmail || !authPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    try {
      const usersData = await AsyncStorage.getItem('anex_users');
      const users: User[] = usersData ? JSON.parse(usersData) : [];
      const foundUser = users.find(u => u.email.toLowerCase() === authEmail.toLowerCase());

      if (!foundUser) {
        Alert.alert('Error', 'User not found. Please register first.');
        return;
      }

      if (foundUser.password !== authPassword) {
        Alert.alert('Error', 'Incorrect password');
        return;
      }

      setUser(foundUser);
      await AsyncStorage.setItem('anex_current_user', JSON.stringify(foundUser));
      setShowAuthModal(false);
      resetAuthForm();
      showToast('Welcome back, ' + foundUser.name + '!');
    } catch (e) {
      Alert.alert('Error', 'Failed to login');
    }
  };

  const handleRegister = async () => {
    if (!authName || !authEmail || !authPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (authPassword.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }

    if (authPassword !== authConfirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    try {
      const usersData = await AsyncStorage.getItem('anex_users');
      const users: User[] = usersData ? JSON.parse(usersData) : [];

      if (users.some(u => u.email.toLowerCase() === authEmail.toLowerCase())) {
        Alert.alert('Error', 'An account with this email already exists');
        return;
      }

      const newUser: User = {
        id: Date.now().toString(),
        name: authName,
        email: authEmail,
        password: authPassword,
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);
      await AsyncStorage.setItem('anex_users', JSON.stringify(users));
      await AsyncStorage.setItem('anex_current_user', JSON.stringify(newUser));
      setUser(newUser);
      setShowAuthModal(false);
      resetAuthForm();
      showToast('Welcome to ANEX HUB, ' + newUser.name + '!');
    } catch (e) {
      Alert.alert('Error', 'Failed to register');
    }
  };

  const handleLogout = async () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          setUser(null);
          await AsyncStorage.removeItem('anex_current_user');
          setShowProfileModal(false);
          showToast('Signed out successfully');
        },
      },
    ]);
  };

  const handleUpdateProfile = async () => {
    if (!profileName.trim()) {
      Alert.alert('Error', 'Name is required');
      return;
    }

    try {
      const usersData = await AsyncStorage.getItem('anex_users');
      const users: User[] = usersData ? JSON.parse(usersData) : [];
      const userIndex = users.findIndex(u => u.id === user?.id);

      if (userIndex !== -1) {
        users[userIndex].name = profileName.trim();
        users[userIndex].phone = profilePhone.trim() || undefined;
        await AsyncStorage.setItem('anex_users', JSON.stringify(users));

        const updatedUser = { ...user!, name: profileName.trim(), phone: profilePhone.trim() || undefined };
        setUser(updatedUser);
        await AsyncStorage.setItem('anex_current_user', JSON.stringify(updatedUser));
        showToast('Profile updated successfully');
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to update profile');
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert('Error', 'New password must be at least 6 characters');
      return;
    }

    if (newPassword !== confirmNewPassword) {
      Alert.alert('Error', 'New passwords do not match');
      return;
    }

    try {
      const usersData = await AsyncStorage.getItem('anex_users');
      const users: User[] = usersData ? JSON.parse(usersData) : [];
      const userIndex = users.findIndex(u => u.id === user?.id);

      if (userIndex !== -1) {
        if (users[userIndex].password !== currentPassword) {
          Alert.alert('Error', 'Current password is incorrect');
          return;
        }

        users[userIndex].password = newPassword;
        await AsyncStorage.setItem('anex_users', JSON.stringify(users));
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
        showToast('Password changed successfully');
      }
    } catch (e) {
      Alert.alert('Error', 'Failed to change password');
    }
  };

  const resetAuthForm = () => {
    setAuthName('');
    setAuthEmail('');
    setAuthPassword('');
    setAuthConfirmPassword('');
  };

  const filterListings = (query: string, city: string) => {
    let filtered = [...listings];

    if (query) {
      const q = query.toLowerCase();
      filtered = filtered.filter(l =>
        l.title.toLowerCase().includes(q) ||
        l.location.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q)
      );
    }

    if (city) {
      filtered = filtered.filter(l => l.city === city);
    }

    setFilteredListings(filtered);
  };

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    filterListings(text, selectedCity);
  };

  const handleCityFilter = (city: string) => {
    setSelectedCity(city);
    filterListings(searchQuery, city);
  };

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(''), 3000);
  };

  const handleCall = (phone: string) => {
    Linking.openURL(`tel:${phone}`).catch(() => {
      Alert.alert('Call', `Call ${phone}`);
    });
  };

  const handleWhatsApp = (phone: string, title: string) => {
    const cleanPhone = phone.replace(/\D/g, '');
    const message = `Hi, I'm interested in "${title}" listed on ANEX HUB.`;
    Linking.openURL(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`).catch(() => {
      Alert.alert('WhatsApp', 'Could not open WhatsApp');
    });
  };

  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete Listing',
      'Are you sure you want to delete this listing?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            const updated = listings.filter(l => l.id !== id);
            setListings(updated);
            saveListings(updated);
            filterListings(searchQuery, selectedCity);
            showToast('Listing deleted');
          },
        },
      ]
    );
  };

  const toggleFacility = (facility: string) => {
    if (formFacilities.includes(facility)) {
      setFormFacilities(formFacilities.filter(f => f !== facility));
    } else {
      setFormFacilities([...formFacilities, facility]);
    }
  };

  const resetForm = () => {
    setFormTitle('');
    setFormPrice('');
    setFormCurrency('LKR');
    setFormLocation('');
    setFormCity('Malabe');
    setFormContact('');
    setFormDescription('');
    setFormPropertyType('Boarding Room');
    setFormGender('Any');
    setFormFacilities([]);
  };

  const handlePostClick = () => {
    if (!user) {
      setShowAuthModal(true);
    } else {
      setShowPostForm(true);
    }
  };

  const handleSubmit = () => {
    if (!formPrice || !formLocation || !formCity || !formContact) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const newListing: Listing = {
      id: Date.now().toString(),
      title: formTitle || `${formPropertyType} for Rent in ${formCity}`,
      price: Number(formPrice),
      currency: formCurrency,
      location: formLocation,
      city: formCity,
      contact: formContact,
      description: formDescription || 'No description provided',
      propertyType: formPropertyType,
      genderPreference: formGender,
      facilities: formFacilities,
      postedAt: new Date().toISOString(),
      userId: user?.id,
    };

    const updated = [newListing, ...listings];
    setListings(updated);
    setFilteredListings([newListing, ...filteredListings]);
    saveListings(updated);

    resetForm();
    setShowPostForm(false);
    showToast('Listing posted successfully!');
  };

  const openProfileModal = () => {
    setProfileName(user?.name || '');
    setProfilePhone(user?.phone || '');
    setProfileTab('profile');
    setShowProfileModal(true);
  };

  const styles = createStyles(theme, isDarkMode);

  return (
    <View style={styles.container}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={COLORS.navy} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.logoContainer}>
            <View style={styles.logoIcon}>
              <Text style={styles.logoIconText}>A</Text>
            </View>
            <View>
              <Text style={styles.headerTitle}>
                <Text style={styles.headerTitleGradient}>ANEX</Text>
                <Text style={styles.headerTitleDivider}> | </Text>
                <Text style={styles.headerTitleWhite}>HUB</Text>
              </Text>
              <Text style={styles.headerSubtitle}>Find your perfect space</Text>
            </View>
          </View>

          <View style={styles.headerActions}>
            {/* Theme Toggle */}
            <TouchableOpacity style={styles.themeBtn} onPress={toggleTheme}>
              <Text style={styles.themeBtnText}>{isDarkMode ? '☀️' : '🌙'}</Text>
            </TouchableOpacity>

            {/* User Button */}
            {user ? (
              <TouchableOpacity style={styles.userBtn} onPress={openProfileModal}>
                <View style={styles.userAvatar}>
                  <Text style={styles.userAvatarText}>{user.name.charAt(0).toUpperCase()}</Text>
                </View>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity style={styles.loginBtn} onPress={() => setShowAuthModal(true)}>
                <Text style={styles.loginBtnText}>Sign In</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchContainer, { backgroundColor: theme.card }]}>
        <View style={[styles.searchInputWrapper, { backgroundColor: isDarkMode ? COLORS.dark.bg : '#f8fafc' }]}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={[styles.searchInput, { color: theme.text }]}
            placeholder="Search location, city..."
            placeholderTextColor={theme.textSecondary}
            value={searchQuery}
            onChangeText={handleSearch}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => handleSearch('')}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* City Chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.cityScroll, { backgroundColor: theme.card }]}>
        <TouchableOpacity
          style={[styles.cityChip, !selectedCity && styles.cityChipActive]}
          onPress={() => handleCityFilter('')}
        >
          <Text style={[styles.cityChipText, !selectedCity && styles.cityChipTextActive]}>All</Text>
        </TouchableOpacity>
        {CITIES.map(city => (
          <TouchableOpacity
            key={city}
            style={[styles.cityChip, selectedCity === city && styles.cityChipActive]}
            onPress={() => handleCityFilter(city)}
          >
            <Text style={[styles.cityChipText, selectedCity === city && styles.cityChipTextActive]}>
              {city}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Listings */}
      <ScrollView style={styles.content} contentContainerStyle={styles.contentContainer}>
        <Text style={[styles.resultsText, { color: theme.textSecondary }]}>
          {filteredListings.length} {filteredListings.length === 1 ? 'place' : 'places'} found
        </Text>

        {filteredListings.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🏠</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>No listings found</Text>
            <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
              Try adjusting your search or post a new listing
            </Text>
            <TouchableOpacity style={styles.emptyBtn} onPress={handlePostClick}>
              <Text style={styles.emptyBtnText}>+ Post Listing</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredListings.map(listing => (
            <View key={listing.id} style={[styles.card, { backgroundColor: theme.card, borderColor: theme.border }]}>
              {/* Image */}
              <View style={styles.cardImage}>
                <Text style={styles.cardImageText}>
                  {listing.propertyType === 'Annex' ? '🏢' : listing.propertyType === 'House' ? '🏡' : '🏠'}
                </Text>
                <View style={styles.typeBadge}>
                  <Text style={styles.typeBadgeText}>{listing.propertyType}</Text>
                </View>
                <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDelete(listing.id)}>
                  <Text style={styles.deleteBtnText}>🗑️</Text>
                </TouchableOpacity>
              </View>

              {/* Content */}
              <View style={styles.cardContent}>
                <Text style={[styles.cardPrice, { color: theme.text }]}>
                  <Text style={{ color: COLORS.sky }}>{getCurrencySymbol(listing.currency)} </Text>
                  {listing.price.toLocaleString()}
                  <Text style={{ color: theme.textSecondary, fontSize: 14 }}> / month</Text>
                </Text>
                <Text style={[styles.cardTitle, { color: theme.text }]}>{listing.title}</Text>
                <Text style={[styles.cardLocation, { color: theme.textSecondary }]}>
                  📍 {listing.location}, {listing.city}
                </Text>
                <Text style={[styles.cardContact, { color: theme.textSecondary }]}>
                  📞 {listing.contact}
                </Text>

                {/* Info Row */}
                <View style={styles.infoRow}>
                  <Text style={[styles.infoItem, { color: theme.textSecondary }]}>
                    {listing.genderPreference === 'Male' ? '👨' : listing.genderPreference === 'Female' ? '👩' : '👥'}
                    {' '}{listing.genderPreference}
                  </Text>
                </View>

                {/* Facilities */}
                <View style={styles.cardTags}>
                  {listing.facilities.slice(0, 4).map((f, i) => (
                    <View key={i} style={styles.tag}>
                      <Text style={styles.tagText}>{f}</Text>
                    </View>
                  ))}
                  {listing.facilities.length > 4 && (
                    <View style={styles.tagMore}>
                      <Text style={styles.tagMoreText}>+{listing.facilities.length - 4}</Text>
                    </View>
                  )}
                </View>

                {/* Description */}
                <Text style={[styles.cardDesc, { color: theme.textSecondary }]} numberOfLines={2}>
                  {listing.description}
                </Text>

                {/* Buttons */}
                <View style={styles.cardButtons}>
                  <TouchableOpacity
                    style={styles.whatsappBtn}
                    onPress={() => handleWhatsApp(listing.contact, listing.title)}
                  >
                    <Text style={styles.whatsappBtnText}>💬 WhatsApp</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.callButton}
                    onPress={() => handleCall(listing.contact)}
                  >
                    <Text style={styles.callButtonText}>📞 Call</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={handlePostClick}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      {/* Auth Modal */}
      <Modal visible={showAuthModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.authModal, { backgroundColor: theme.card }]}>
            <View style={styles.authHeader}>
              <Text style={[styles.authTitle, { color: theme.text }]}>
                {authMode === 'login' ? 'Welcome Back!' : 'Create Account'}
              </Text>
              <TouchableOpacity onPress={() => { setShowAuthModal(false); resetAuthForm(); }}>
                <Text style={[styles.modalClose, { color: theme.textSecondary }]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {authMode === 'register' && (
                <>
                  <Text style={[styles.formLabel, { color: theme.textSecondary }]}>Full Name</Text>
                  <TextInput
                    style={[styles.authInput, { backgroundColor: isDarkMode ? COLORS.dark.bg : '#f8fafc', color: theme.text, borderColor: theme.border }]}
                    placeholder="John Doe"
                    placeholderTextColor={theme.textSecondary}
                    value={authName}
                    onChangeText={setAuthName}
                  />
                </>
              )}

              <Text style={[styles.formLabel, { color: theme.textSecondary }]}>Email</Text>
              <TextInput
                style={[styles.authInput, { backgroundColor: isDarkMode ? COLORS.dark.bg : '#f8fafc', color: theme.text, borderColor: theme.border }]}
                placeholder="you@example.com"
                placeholderTextColor={theme.textSecondary}
                keyboardType="email-address"
                autoCapitalize="none"
                value={authEmail}
                onChangeText={setAuthEmail}
              />

              <Text style={[styles.formLabel, { color: theme.textSecondary }]}>Password</Text>
              <TextInput
                style={[styles.authInput, { backgroundColor: isDarkMode ? COLORS.dark.bg : '#f8fafc', color: theme.text, borderColor: theme.border }]}
                placeholder="••••••••"
                placeholderTextColor={theme.textSecondary}
                secureTextEntry
                value={authPassword}
                onChangeText={setAuthPassword}
              />

              {authMode === 'register' && (
                <>
                  <Text style={[styles.formLabel, { color: theme.textSecondary }]}>Confirm Password</Text>
                  <TextInput
                    style={[styles.authInput, { backgroundColor: isDarkMode ? COLORS.dark.bg : '#f8fafc', color: theme.text, borderColor: theme.border }]}
                    placeholder="••••••••"
                    placeholderTextColor={theme.textSecondary}
                    secureTextEntry
                    value={authConfirmPassword}
                    onChangeText={setAuthConfirmPassword}
                  />
                </>
              )}

              <TouchableOpacity
                style={styles.authSubmitBtn}
                onPress={authMode === 'login' ? handleLogin : handleRegister}
              >
                <Text style={styles.authSubmitBtnText}>
                  {authMode === 'login' ? 'Sign In' : 'Create Account'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.authToggle}
                onPress={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
              >
                <Text style={[styles.authToggleText, { color: theme.textSecondary }]}>
                  {authMode === 'login' ? "Don't have an account? " : 'Already have an account? '}
                  <Text style={{ color: COLORS.mint }}>
                    {authMode === 'login' ? 'Sign up' : 'Sign in'}
                  </Text>
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Profile Modal */}
      <Modal visible={showProfileModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.authModal, { backgroundColor: theme.card }]}>
            <View style={styles.authHeader}>
              <Text style={[styles.authTitle, { color: theme.text }]}>My Profile</Text>
              <TouchableOpacity onPress={() => setShowProfileModal(false)}>
                <Text style={[styles.modalClose, { color: theme.textSecondary }]}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* User Info */}
            <View style={styles.profileHeader}>
              <View style={styles.profileAvatar}>
                <Text style={styles.profileAvatarText}>{user?.name?.charAt(0).toUpperCase()}</Text>
              </View>
              <View>
                <Text style={[styles.profileName, { color: theme.text }]}>{user?.name}</Text>
                <Text style={[styles.profileEmail, { color: theme.textSecondary }]}>{user?.email}</Text>
              </View>
            </View>

            {/* Tabs */}
            <View style={styles.profileTabs}>
              <TouchableOpacity
                style={[styles.profileTab, profileTab === 'profile' && styles.profileTabActive]}
                onPress={() => setProfileTab('profile')}
              >
                <Text style={[styles.profileTabText, profileTab === 'profile' && styles.profileTabTextActive]}>
                  Profile
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.profileTab, profileTab === 'password' && styles.profileTabActive]}
                onPress={() => setProfileTab('password')}
              >
                <Text style={[styles.profileTabText, profileTab === 'password' && styles.profileTabTextActive]}>
                  Password
                </Text>
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {profileTab === 'profile' ? (
                <>
                  <Text style={[styles.formLabel, { color: theme.textSecondary }]}>Full Name</Text>
                  <TextInput
                    style={[styles.authInput, { backgroundColor: isDarkMode ? COLORS.dark.bg : '#f8fafc', color: theme.text, borderColor: theme.border }]}
                    value={profileName}
                    onChangeText={setProfileName}
                  />

                  <Text style={[styles.formLabel, { color: theme.textSecondary }]}>Phone (Optional)</Text>
                  <TextInput
                    style={[styles.authInput, { backgroundColor: isDarkMode ? COLORS.dark.bg : '#f8fafc', color: theme.text, borderColor: theme.border }]}
                    placeholder="+94 77 123 4567"
                    placeholderTextColor={theme.textSecondary}
                    value={profilePhone}
                    onChangeText={setProfilePhone}
                  />

                  <TouchableOpacity style={styles.authSubmitBtn} onPress={handleUpdateProfile}>
                    <Text style={styles.authSubmitBtnText}>Save Changes</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <Text style={[styles.formLabel, { color: theme.textSecondary }]}>Current Password</Text>
                  <TextInput
                    style={[styles.authInput, { backgroundColor: isDarkMode ? COLORS.dark.bg : '#f8fafc', color: theme.text, borderColor: theme.border }]}
                    secureTextEntry
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                  />

                  <Text style={[styles.formLabel, { color: theme.textSecondary }]}>New Password</Text>
                  <TextInput
                    style={[styles.authInput, { backgroundColor: isDarkMode ? COLORS.dark.bg : '#f8fafc', color: theme.text, borderColor: theme.border }]}
                    secureTextEntry
                    value={newPassword}
                    onChangeText={setNewPassword}
                  />

                  <Text style={[styles.formLabel, { color: theme.textSecondary }]}>Confirm New Password</Text>
                  <TextInput
                    style={[styles.authInput, { backgroundColor: isDarkMode ? COLORS.dark.bg : '#f8fafc', color: theme.text, borderColor: theme.border }]}
                    secureTextEntry
                    value={confirmNewPassword}
                    onChangeText={setConfirmNewPassword}
                  />

                  <TouchableOpacity style={styles.authSubmitBtn} onPress={handleChangePassword}>
                    <Text style={styles.authSubmitBtnText}>Change Password</Text>
                  </TouchableOpacity>
                </>
              )}

              <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
                <Text style={styles.logoutBtnText}>🚪 Sign Out</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Post Form Modal */}
      <Modal visible={showPostForm} animationType="slide">
        <View style={[styles.modalContainer, { backgroundColor: theme.bg }]}>
          <View style={[styles.modalHeader, { backgroundColor: theme.card, borderBottomColor: theme.border }]}>
            <TouchableOpacity onPress={() => setShowPostForm(false)}>
              <Text style={[styles.modalClose, { color: theme.text }]}>✕</Text>
            </TouchableOpacity>
            <Text style={[styles.modalTitle, { color: theme.text }]}>Post New Listing</Text>
            <View style={{ width: 30 }} />
          </View>

          <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false}>
            {/* Property Type */}
            <Text style={[styles.formLabel, { color: theme.textSecondary }]}>Property Type</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
              {PROPERTY_TYPES.map(type => (
                <TouchableOpacity
                  key={type}
                  style={[styles.typeChip, formPropertyType === type && styles.typeChipActive]}
                  onPress={() => setFormPropertyType(type)}
                >
                  <Text style={[styles.typeChipText, formPropertyType === type && styles.typeChipTextActive]}>
                    {type}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Currency & Price */}
            <Text style={[styles.formLabel, { color: theme.textSecondary }]}>Price per Month *</Text>
            <View style={styles.priceRow}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.currencyScroll}>
                {CURRENCIES.map(c => (
                  <TouchableOpacity
                    key={c.code}
                    style={[styles.currencyChip, formCurrency === c.code && styles.currencyChipActive]}
                    onPress={() => setFormCurrency(c.code)}
                  >
                    <Text style={[styles.currencyChipText, formCurrency === c.code && styles.currencyChipTextActive]}>
                      {c.symbol} {c.code}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            <TextInput
              style={[styles.formInput, { backgroundColor: isDarkMode ? COLORS.dark.bg : '#f8fafc', color: theme.text, borderColor: theme.border }]}
              placeholder="e.g., 25000"
              placeholderTextColor={theme.textSecondary}
              keyboardType="numeric"
              value={formPrice}
              onChangeText={setFormPrice}
            />

            {/* Location */}
            <Text style={[styles.formLabel, { color: theme.textSecondary }]}>Location *</Text>
            <TextInput
              style={[styles.formInput, { backgroundColor: isDarkMode ? COLORS.dark.bg : '#f8fafc', color: theme.text, borderColor: theme.border }]}
              placeholder="e.g., Near SLIIT Campus"
              placeholderTextColor={theme.textSecondary}
              value={formLocation}
              onChangeText={setFormLocation}
            />

            {/* City */}
            <Text style={[styles.formLabel, { color: theme.textSecondary }]}>City *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll}>
              {CITIES.map(city => (
                <TouchableOpacity
                  key={city}
                  style={[styles.typeChip, formCity === city && styles.typeChipActive]}
                  onPress={() => setFormCity(city)}
                >
                  <Text style={[styles.typeChipText, formCity === city && styles.typeChipTextActive]}>
                    {city}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Contact */}
            <Text style={[styles.formLabel, { color: theme.textSecondary }]}>Contact Number *</Text>
            <TextInput
              style={[styles.formInput, { backgroundColor: isDarkMode ? COLORS.dark.bg : '#f8fafc', color: theme.text, borderColor: theme.border }]}
              placeholder="+94 77 123 4567"
              placeholderTextColor={theme.textSecondary}
              keyboardType="phone-pad"
              value={formContact}
              onChangeText={setFormContact}
            />

            {/* Gender Preference */}
            <Text style={[styles.formLabel, { color: theme.textSecondary }]}>Gender Preference</Text>
            <View style={styles.genderRow}>
              {['Any', 'Male', 'Female'].map(g => (
                <TouchableOpacity
                  key={g}
                  style={[styles.genderChip, formGender === g && styles.genderChipActive]}
                  onPress={() => setFormGender(g)}
                >
                  <Text style={[styles.genderChipText, formGender === g && styles.genderChipTextActive]}>
                    {g === 'Male' ? '👨 ' : g === 'Female' ? '👩 ' : '👥 '}{g}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Facilities */}
            <Text style={[styles.formLabel, { color: theme.textSecondary }]}>Facilities</Text>
            <View style={styles.facilitiesGrid}>
              {FACILITIES.map(f => (
                <TouchableOpacity
                  key={f}
                  style={[styles.facilityChip, formFacilities.includes(f) && styles.facilityChipActive]}
                  onPress={() => toggleFacility(f)}
                >
                  <Text style={[styles.facilityChipText, formFacilities.includes(f) && styles.facilityChipTextActive]}>
                    {f}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Description */}
            <Text style={[styles.formLabel, { color: theme.textSecondary }]}>Description</Text>
            <TextInput
              style={[styles.formInputMulti, { backgroundColor: isDarkMode ? COLORS.dark.bg : '#f8fafc', color: theme.text, borderColor: theme.border }]}
              placeholder="Describe your property..."
              placeholderTextColor={theme.textSecondary}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              value={formDescription}
              onChangeText={setFormDescription}
            />

            {/* Submit */}
            <TouchableOpacity style={styles.submitBtn} onPress={handleSubmit}>
              <Text style={styles.submitBtnText}>📤 Post Listing</Text>
            </TouchableOpacity>

            <View style={{ height: 40 }} />
          </ScrollView>
        </View>
      </Modal>

      {/* Toast */}
      {toast ? (
        <View style={styles.toast}>
          <Text style={styles.toastText}>✓ {toast}</Text>
        </View>
      ) : null}
    </View>
  );
}

const createStyles = (theme: typeof COLORS.light, isDark: boolean) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.bg,
  },
  header: {
    backgroundColor: COLORS.navy,
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  logoIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: COLORS.mint,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoIconText: {
    color: COLORS.navy,
    fontSize: 22,
    fontWeight: '900',
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
  },
  headerTitleGradient: {
    color: COLORS.mint,
  },
  headerTitleDivider: {
    color: COLORS.sky,
  },
  headerTitleWhite: {
    color: COLORS.white,
  },
  headerSubtitle: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  themeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  themeBtnText: {
    fontSize: 20,
  },
  userBtn: {
    padding: 4,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.mint,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userAvatarText: {
    color: COLORS.navy,
    fontSize: 16,
    fontWeight: '700',
  },
  loginBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  loginBtnText: {
    color: COLORS.white,
    fontWeight: '600',
    fontSize: 14,
  },
  searchContainer: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  searchInputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
  },
  clearIcon: {
    fontSize: 16,
    color: '#94a3b8',
    padding: 4,
  },
  cityScroll: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  cityChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: isDark ? COLORS.dark.bg : '#f1f5f9',
    marginRight: 8,
    borderWidth: 1,
    borderColor: theme.border,
  },
  cityChipActive: {
    backgroundColor: COLORS.mint,
    borderColor: COLORS.mint,
  },
  cityChipText: {
    fontSize: 14,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  cityChipTextActive: {
    color: COLORS.navy,
    fontWeight: '600',
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: 16,
  },
  resultsText: {
    fontSize: 14,
    marginBottom: 12,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 60,
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    marginBottom: 24,
    textAlign: 'center',
  },
  emptyBtn: {
    backgroundColor: COLORS.mint,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyBtnText: {
    color: COLORS.navy,
    fontWeight: '700',
    fontSize: 15,
  },
  card: {
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
  },
  cardImage: {
    height: 140,
    backgroundColor: isDark ? '#1e293b' : '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  cardImageText: {
    fontSize: 50,
  },
  typeBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: COLORS.navy,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  typeBadgeText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '600',
  },
  deleteBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: 'rgba(255,255,255,0.9)',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteBtnText: {
    fontSize: 16,
  },
  cardContent: {
    padding: 16,
  },
  cardPrice: {
    fontSize: 22,
    fontWeight: '800',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 4,
  },
  cardLocation: {
    fontSize: 14,
    marginTop: 6,
  },
  cardContact: {
    fontSize: 13,
    marginTop: 4,
  },
  infoRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  infoItem: {
    fontSize: 13,
  },
  cardTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 6,
  },
  tag: {
    backgroundColor: `${COLORS.sky}20`,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagText: {
    color: COLORS.sky,
    fontSize: 12,
    fontWeight: '500',
  },
  tagMore: {
    backgroundColor: theme.border,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  tagMoreText: {
    color: theme.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },
  cardDesc: {
    fontSize: 14,
    marginTop: 12,
    lineHeight: 20,
  },
  cardButtons: {
    flexDirection: 'row',
    marginTop: 16,
    gap: 10,
  },
  whatsappBtn: {
    flex: 1,
    backgroundColor: '#25D366',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  whatsappBtnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
  },
  callButton: {
    flex: 1,
    backgroundColor: COLORS.mint,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  callButtonText: {
    color: COLORS.navy,
    fontWeight: '700',
    fontSize: 14,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.mint,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.mint,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  fabText: {
    fontSize: 32,
    color: COLORS.navy,
    fontWeight: '600',
    lineHeight: 34,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  authModal: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '85%',
  },
  authHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  authTitle: {
    fontSize: 22,
    fontWeight: '800',
  },
  authInput: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
    marginBottom: 16,
    borderWidth: 1,
  },
  authSubmitBtn: {
    backgroundColor: COLORS.mint,
    height: 50,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  authSubmitBtnText: {
    color: COLORS.navy,
    fontSize: 16,
    fontWeight: '700',
  },
  authToggle: {
    marginTop: 20,
    alignItems: 'center',
  },
  authToggleText: {
    fontSize: 14,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
    paddingBottom: 24,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  profileAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.mint,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileAvatarText: {
    color: COLORS.navy,
    fontSize: 24,
    fontWeight: '700',
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
  },
  profileEmail: {
    fontSize: 14,
    marginTop: 2,
  },
  profileTabs: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  profileTab: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: isDark ? COLORS.dark.bg : '#f1f5f9',
    alignItems: 'center',
  },
  profileTabActive: {
    backgroundColor: `${COLORS.mint}30`,
  },
  profileTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.textSecondary,
  },
  profileTabTextActive: {
    color: COLORS.navy,
  },
  logoutBtn: {
    marginTop: 24,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#ef4444',
    alignItems: 'center',
  },
  logoutBtnText: {
    color: '#ef4444',
    fontWeight: '600',
    fontSize: 15,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 50,
    paddingBottom: 16,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  modalClose: {
    fontSize: 24,
    fontWeight: '300',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  formScroll: {
    padding: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 16,
  },
  formInput: {
    height: 48,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
    borderWidth: 1,
  },
  formInputMulti: {
    height: 100,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    fontSize: 15,
    borderWidth: 1,
  },
  typeScroll: {
    marginBottom: 8,
  },
  typeChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: isDark ? COLORS.dark.bg : '#f1f5f9',
    marginRight: 8,
    borderWidth: 1,
    borderColor: theme.border,
  },
  typeChipActive: {
    backgroundColor: COLORS.mint,
    borderColor: COLORS.mint,
  },
  typeChipText: {
    fontSize: 14,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  typeChipTextActive: {
    color: COLORS.navy,
    fontWeight: '600',
  },
  priceRow: {
    marginBottom: 8,
  },
  currencyScroll: {
    marginBottom: 8,
  },
  currencyChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: isDark ? COLORS.dark.bg : '#f1f5f9',
    marginRight: 8,
    borderWidth: 1,
    borderColor: theme.border,
  },
  currencyChipActive: {
    backgroundColor: COLORS.sky,
    borderColor: COLORS.sky,
  },
  currencyChipText: {
    fontSize: 13,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  currencyChipTextActive: {
    color: COLORS.white,
    fontWeight: '600',
  },
  genderRow: {
    flexDirection: 'row',
    gap: 8,
  },
  genderChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: isDark ? COLORS.dark.bg : '#f1f5f9',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.border,
  },
  genderChipActive: {
    backgroundColor: COLORS.mint,
    borderColor: COLORS.mint,
  },
  genderChipText: {
    fontSize: 14,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  genderChipTextActive: {
    color: COLORS.navy,
    fontWeight: '600',
  },
  facilitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  facilityChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: isDark ? COLORS.dark.bg : '#f1f5f9',
    borderWidth: 1,
    borderColor: theme.border,
  },
  facilityChipActive: {
    backgroundColor: `${COLORS.sky}30`,
    borderColor: COLORS.sky,
  },
  facilityChipText: {
    fontSize: 13,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  facilityChipTextActive: {
    color: COLORS.sky,
    fontWeight: '600',
  },
  submitBtn: {
    backgroundColor: COLORS.mint,
    height: 54,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  submitBtnText: {
    color: COLORS.navy,
    fontSize: 16,
    fontWeight: '700',
  },
  toast: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: COLORS.navy,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  toastText: {
    color: COLORS.mint,
    fontWeight: '600',
    fontSize: 14,
  },
});
