import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    ScrollView,
    Image,
    Modal,
    KeyboardAvoidingView,
    Platform,
    Alert,
    Switch,
    FlatList,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { spacing, borderRadius, typography, shadows } from '../constants/theme';
import { useTheme } from '../context/ThemeContext';
import { createListing, updateListing } from '../utils/../services/listings.service';
import { uploadListingImages } from '../utils/../services/storage.service';
import { sanitizeText, sanitizePhone, isValidPhone } from '../utils/sanitize';
import { sriLankaCities } from '../utils/cities';
import {
    PropertyType,
    PaymentDuration,
    FurnishingStatus,
    GenderPreference,
    PropertyFacilities,
    PropertyDetails,
    POPULAR_CITIES,
    PROPERTY_TYPE_LABELS,
    DEFAULT_FACILITIES,
    DEFAULT_DETAILS,
} from '../types';

interface PostFormProps {
    visible: boolean;
    onClose: () => void;
    onSuccess: () => void;
    userId: string;
    /** Pass an existing listing to enable edit mode */
    editListing?: import('../types').BodimListing | null;
}

type FormStep = 'details' | 'price' | 'facilities' | 'images';

export function PostForm({ visible, onClose, onSuccess, userId, editListing }: PostFormProps) {
    const { colors } = useTheme();
    const [currentStep, setCurrentStep] = useState<FormStep>('details');
    const scrollRef = useRef<ScrollView>(null);

    useEffect(() => {
        // Reset scroll position to top when step changes
        setTimeout(() => {
            scrollRef.current?.scrollTo({ y: 0, animated: false });
        }, 10);
    }, [currentStep]);

    // Basic Details
    const [title, setTitle] = useState(editListing?.title ?? '');
    const [description, setDescription] = useState(editListing?.description ?? '');
    const [location, setLocation] = useState(editListing?.location ?? '');
    const [city, setCity] = useState(editListing?.city ?? '');
    const [contactName, setContactName] = useState(editListing?.contactName ?? '');
    const [contact, setContact] = useState(editListing?.contact ?? '');
    const [coordinates, setCoordinates] = useState<{latitude: number; longitude: number} | null>(editListing?.coordinates ?? null);

    // Property Info
    const [propertyType, setPropertyType] = useState<PropertyType>(editListing?.propertyType ?? 'boarding_room');
    const [paymentDuration, setPaymentDuration] = useState<PaymentDuration>(editListing?.paymentDuration ?? 'monthly');
    const [furnishingStatus, setFurnishingStatus] = useState<FurnishingStatus>(editListing?.furnishingStatus ?? 'not_furnished');
    const [genderPreference, setGenderPreference] = useState<GenderPreference>(editListing?.genderPreference ?? 'any');

    // Price
    const [price, setPrice] = useState(editListing?.price ? String(editListing.price) : '');
    const [deposit, setDeposit] = useState(editListing?.deposit ? String(editListing.deposit) : '');
    const [waterBill, setWaterBill] = useState<'included' | 'separate'>(editListing?.waterBill ?? 'separate');
    const [electricityBill, setElectricityBill] = useState<'included' | 'separate'>(editListing?.electricityBill ?? 'separate');

    // Rules & Availability
    const [availableFrom, setAvailableFrom] = useState(editListing?.availableFrom ?? '');
    const [studentOnly, setStudentOnly] = useState(editListing?.studentOnly ?? false);

    // Property Details
    const [details, setDetails] = useState<PropertyDetails>(editListing?.details ?? DEFAULT_DETAILS);

    // Facilities
    const [facilities, setFacilities] = useState<PropertyFacilities>(editListing?.facilities ?? DEFAULT_FACILITIES);
    const [otherFacilities, setOtherFacilities] = useState(editListing?.additionalInfo ?? '');

    // Images (existing URLs shown in edit mode)
    const [images, setImages] = useState<string[]>(editListing?.images ?? []);

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [cityInputFocused, setCityInputFocused] = useState(false);
    const isEditMode = !!editListing;

    // City suggestions based on user input
    const citySuggestions = useMemo(() => {
        if (!city.trim() || sriLankaCities.includes(city)) return [];
        return sriLankaCities
            .filter(c => c.toLowerCase().includes(city.toLowerCase()))
            .slice(0, 5); // Limit to 5 suggestions
    }, [city]);

    const steps: { key: FormStep; label: string; icon: string }[] = [
        { key: 'details', label: 'Details', icon: 'document-text' },
        { key: 'price', label: 'Price', icon: 'cash' },
        { key: 'facilities', label: 'Facilities', icon: 'list' },
        { key: 'images', label: 'Images', icon: 'camera' },
    ];

    const propertyTypes: { value: PropertyType; label: string }[] = [
        { value: 'boarding_room', label: 'Boarding Room' },
        { value: 'annex', label: 'Annex' },
        { value: 'house', label: 'House' },
        { value: 'apartment', label: 'Apartment' },
        { value: 'single_room', label: 'Single Room' },
    ];

    const facilitiesList: { key: keyof PropertyFacilities; label: string; icon: string }[] = [
        { key: 'wifi', label: 'WiFi', icon: 'wifi' },
        { key: 'parking', label: 'Vehicle Parking', icon: 'car' },
        { key: 'kitchen', label: 'Kitchen', icon: 'restaurant' },
        { key: 'attachedBathroom', label: 'Attached Bathroom', icon: 'water' },
        { key: 'hotWater', label: 'Hot Water', icon: 'thermometer' },
        { key: 'airConditioning', label: 'Air Conditioning', icon: 'snow' },
        { key: 'washingMachine', label: 'Washing Machine', icon: 'shirt' },
        { key: 'tv', label: 'TV', icon: 'tv' },
        { key: 'fridge', label: 'Fridge', icon: 'cube' },
        { key: 'security', label: 'Security', icon: 'shield' },
        { key: 'cctv', label: 'CCTV', icon: 'videocam' },
        { key: 'privateEntrance', label: 'Private Entrance', icon: 'enter' },
    ];

    const pickImage = async () => {
        if (images.length >= 6) {
            Alert.alert('Limit Reached', 'You can upload maximum 6 images.');
            return;
        }

        const remainingSlots = 6 - images.length;

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsMultipleSelection: true, // Enable multiple selection
            selectionLimit: remainingSlots, // Limit to available slots
            quality: 0.7,
            base64: true,
        });

        if (!result.canceled && result.assets && result.assets.length > 0) {
            // Process all selected images
            const newImages: string[] = [];
            for (const asset of result.assets) {
                if (asset.base64) {
                    newImages.push(`data:image/jpeg;base64,${asset.base64}`);
                }
            }
            setImages([...images, ...newImages]);
        }
    };

    const removeImage = (index: number) => {
        setImages(images.filter((_, i) => i !== index));
    };

    const validateStep = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (currentStep === 'details') {
            if (!title.trim()) newErrors.title = 'Title is required';
            if (!location.trim()) newErrors.location = 'Location / address is required';
            if (!city.trim()) newErrors.city = 'City is required';
            if (!contact.trim()) newErrors.contact = 'Contact number is required';
            else if (!isValidPhone(contact)) newErrors.contact = 'Enter a valid Sri Lankan number (e.g. 077 123 4567)';
            if (!coordinates) newErrors.coordinates = 'Please pin the exact location on the map';
        }

        if (currentStep === 'price') {
            if (!price || Number(price) <= 0) newErrors.price = 'Please enter a valid price greater than 0';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNext = () => {
        if (!validateStep()) return;

        const stepIndex = steps.findIndex(s => s.key === currentStep);
        if (stepIndex < steps.length - 1) {
            setCurrentStep(steps[stepIndex + 1].key);
        }
    };

    const handleBack = () => {
        const stepIndex = steps.findIndex(s => s.key === currentStep);
        if (stepIndex > 0) {
            setCurrentStep(steps[stepIndex - 1].key);
        }
    };

    const handleSubmit = async () => {
        if (!validateStep()) return;

        setIsSubmitting(true);
        try {
            // Sanitize all text inputs
            const sanitizedTitle = sanitizeText(title) || `${PROPERTY_TYPE_LABELS[propertyType]} for Rent in ${city}`;
            const sanitizedLocation = sanitizeText(location);
            const sanitizedCity = sanitizeText(city);
            const sanitizedContact = sanitizePhone(contact);
            const sanitizedContactName = contactName ? sanitizeText(contactName) : null;
            const sanitizedDescription = sanitizeText(description) || 'No description provided';
            const sanitizedAdditionalInfo = otherFacilities ? sanitizeText(otherFacilities) : null;

            // 1. Upload NEW images to Cloudinary
            // In edit mode, keep existing URLs, only upload new base64 ones
            let imageUrls: string[] = [];
            const existingUrls = images.filter(img => img.startsWith('http'));
            const newBase64 = images.filter(img => img.startsWith('data:'));

            if (newBase64.length > 0) {
                const tempId = editListing?.id ?? Date.now().toString();
                const uploaded = await uploadListingImages(tempId, newBase64);
                imageUrls = [...existingUrls, ...uploaded];
            } else {
                imageUrls = existingUrls;
            }

            const listingData = {
                title: sanitizedTitle,
                price: Number(price),
                location: sanitizedLocation,
                city: sanitizedCity,
                contact: sanitizedContact,
                contactName: sanitizedContactName,
                description: sanitizedDescription,
                images: imageUrls,
                propertyType,
                paymentDuration,
                furnishingStatus,
                availability: (editListing?.availability ?? 'available') as import('../types').AvailabilityStatus,
                genderPreference,
                facilities,
                details,
                additionalInfo: sanitizedAdditionalInfo,
                deposit: Number(deposit) || 0,
                waterBill,
                electricityBill,
                availableFrom: availableFrom.trim() || null,
                studentOnly,
                userId,
                isFeatured: editListing?.isFeatured ?? false,
                isVerified: editListing?.isVerified ?? false,
                coordinates: coordinates ? {
                    latitude: coordinates.latitude,
                    longitude: coordinates.longitude
                } : undefined,
            };

            if (isEditMode && editListing?.id) {
                // 2a. Update existing listing
                await updateListing(editListing.id, listingData);
            } else {
                // 2b. Create new listing
                await createListing(listingData);
            }

            resetForm();
            onSuccess();
            onClose();
        } catch (error: any) {
            const msg = error?.message || JSON.stringify(error) || 'Unknown error';
            console.error('❌ Save listing error:', msg);
            Alert.alert('Error', `Failed to save listing:\n\n${msg}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setCurrentStep('details');
        setTitle('');
        setDescription('');
        setLocation('');
        setCity('');
        setContactName('');
        setContact('');
        setPropertyType('boarding_room');
        setPaymentDuration('monthly');
        setFurnishingStatus('not_furnished');
        setGenderPreference('any');
        setPrice('');
        setPrice('');
        setDeposit('');
        setWaterBill('separate');
        setElectricityBill('separate');
        setAvailableFrom('');
        setStudentOnly(false);
        setDetails(DEFAULT_DETAILS);
        setFacilities(DEFAULT_FACILITIES);
        setOtherFacilities('');
        setImages([]);
        setCoordinates(null);
        setErrors({});
    };

    const toggleFacility = (key: keyof PropertyFacilities) => {
        setFacilities({ ...facilities, [key]: !facilities[key] });
    };

    const renderStepIndicator = () => (
        <View style={styles.stepIndicator}>
            {steps.map((step, index) => (
                <React.Fragment key={step.key}>
                    <TouchableOpacity
                        style={[
                            styles.stepDot,
                            currentStep === step.key && styles.stepDotActive,
                            steps.findIndex(s => s.key === currentStep) > index && styles.stepDotCompleted,
                        ]}
                        onPress={() => {
                            const currentIndex = steps.findIndex(s => s.key === currentStep);
                            if (index < currentIndex) setCurrentStep(step.key);
                        }}
                    >
                        {steps.findIndex(s => s.key === currentStep) > index ? (
                            <Ionicons name="checkmark" size={14} color={colors.surface} />
                        ) : (
                            <Text style={[
                                styles.stepNumber,
                                (currentStep === step.key || steps.findIndex(s => s.key === currentStep) > index)
                                && styles.stepNumberActive
                            ]}>
                                {index + 1}
                            </Text>
                        )}
                    </TouchableOpacity>
                    {index < steps.length - 1 && (
                        <View style={[
                            styles.stepLine,
                            steps.findIndex(s => s.key === currentStep) > index && styles.stepLineCompleted,
                        ]} />
                    )}
                </React.Fragment>
            ))}
        </View>
    );

    const renderDetailsStep = () => (
        <View style={styles.stepContent}>
            {/* Property Type */}
            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Property Type *</Text>
                <View style={styles.optionsGrid}>
                    {propertyTypes.map((type) => (
                        <TouchableOpacity
                            key={type.value}
                            style={[styles.optionChip, propertyType === type.value && styles.optionChipActive]}
                            onPress={() => setPropertyType(type.value)}
                        >
                            <Text style={[styles.optionChipText, propertyType === type.value && styles.optionChipTextActive]}>
                                {type.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Title */}
            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Ad Title</Text>
                <TextInput
                    style={[styles.textInput, errors.title && styles.inputError]}
                    placeholder={`e.g., Spacious ${PROPERTY_TYPE_LABELS[propertyType]} in ${city || 'Malabe'}`}
                    placeholderTextColor={colors.textMuted}
                    value={title}
                    onChangeText={setTitle}
                />
                {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}
            </View>

            {/* City with Autocomplete */}
            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>City *</Text>
                <TextInput
                    style={[styles.textInput, errors.city && styles.inputError]}
                    placeholder="Type city name (e.g., Malabe, Colombo)"
                    placeholderTextColor={colors.textMuted}
                    value={city}
                    onChangeText={setCity}
                    onFocus={() => setCityInputFocused(true)}
                />
                {errors.city && <Text style={styles.errorText}>{errors.city}</Text>}

                {/* City Suggestions Dropdown */}
                {cityInputFocused && citySuggestions.length > 0 && (
                    <View style={styles.suggestionsContainer}>
                        <FlatList
                            data={citySuggestions}
                            keyExtractor={(item) => item}
                            renderItem={({ item }) => (
                                <TouchableOpacity
                                    style={styles.suggestionItem}
                                    onPress={() => {
                                        setCity(item);
                                        setCityInputFocused(false);
                                    }}
                                >
                                    <Ionicons name="location" size={16} color={colors.primary} />
                                    <Text style={styles.suggestionText}>{item}</Text>
                                </TouchableOpacity>
                            )}
                            scrollEnabled={false}
                        />
                    </View>
                )}
            </View>

            {/* Simple Location Input with Autocomplete Logic (Using City List for now or expand LOCATIONS) */}
            <View style={[styles.fieldGroup, { zIndex: 10 }]}>
                <Text style={styles.fieldLabel}>Address / Nearby Landmark *</Text>
                <View>
                    <TextInput
                        style={[styles.textInput, errors.location && styles.inputError]}
                        placeholder="e.g., Near SLIIT Campus, Malabe"
                        placeholderTextColor={colors.textMuted}
                        value={location}
                        onChangeText={setLocation}
                    />
                </View>
                {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}
            </View>

            {/* Description */}
            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Description</Text>
                <TextInput
                    style={[styles.textInput, styles.textArea]}
                    placeholder="Describe your property, rules, and other details..."
                    placeholderTextColor={colors.textMuted}
                    value={description}
                    onChangeText={setDescription}
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                />
            </View>

            {/* Map Location Picker */}
            <View style={[styles.fieldGroup, { zIndex: 9 }]}>
                <Text style={styles.fieldLabel}>Pin Location on Map *</Text>
                <Text style={styles.subLabel}>Tap on the map to set exact property coordinates</Text>
                <View style={styles.mapContainer}>
                    <MapView
                        style={styles.map}
                        provider={PROVIDER_GOOGLE}
                        initialRegion={{
                            latitude: coordinates?.latitude ?? 6.9271,
                            longitude: coordinates?.longitude ?? 79.8612,
                            latitudeDelta: 0.1,
                            longitudeDelta: 0.1,
                        }}
                        onPress={(e) => setCoordinates(e.nativeEvent.coordinate)}
                    >
                        {coordinates && (
                            <Marker coordinate={coordinates} />
                        )}
                    </MapView>
                </View>
                {errors.coordinates && <Text style={styles.errorText}>{errors.coordinates}</Text>}
            </View>

            {/* Gender Preference */}
            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Listed For</Text>
                <View style={styles.genderRow}>
                    {(['any', 'male', 'female'] as GenderPreference[]).map((g) => (
                        <TouchableOpacity
                            key={g}
                            style={[styles.genderBtn, genderPreference === g && styles.genderBtnActive]}
                            onPress={() => setGenderPreference(g)}
                        >
                            <Ionicons
                                name={g === 'male' ? 'male' : g === 'female' ? 'female' : 'people'}
                                size={20}
                                color={genderPreference === g ? colors.surface : colors.textSecondary}
                            />
                            <Text style={[styles.genderBtnText, genderPreference === g && styles.genderBtnTextActive]}>
                                {g === 'any' ? 'Anyone' : g}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Contact */}
            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Your Name</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="Your name"
                    placeholderTextColor={colors.textMuted}
                    value={contactName}
                    onChangeText={setContactName}
                />
            </View>

            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Contact Number *</Text>
                <TextInput
                    style={[styles.textInput, errors.contact && styles.inputError]}
                    placeholder="+94 77 123 4567"
                    placeholderTextColor={colors.textMuted}
                    value={contact}
                    onChangeText={setContact}
                    keyboardType="phone-pad"
                />
                {errors.contact && <Text style={styles.errorText}>{errors.contact}</Text>}
            </View>

            {/* Availability & Rules */}
            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Available From</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={colors.textMuted}
                    value={availableFrom}
                    onChangeText={setAvailableFrom}
                />
            </View>

            <View style={styles.rowCenter}>
                <Text style={styles.fieldLabel}>Student Only?</Text>
                <Switch
                    value={studentOnly}
                    onValueChange={setStudentOnly}
                    trackColor={{ false: colors.border, true: colors.primary }}
                    thumbColor={colors.surface}
                />
            </View>
        </View>
    );

    const renderPriceStep = () => (
        <View style={styles.stepContent}>
            {/* Price */}
            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Rent Price (LKR) *</Text>
                <View style={[styles.priceInputWrapper, errors.price && styles.inputError]}>
                    <Text style={styles.currencyText}>LKR</Text>
                    <TextInput
                        style={styles.priceInput}
                        placeholder="25000"
                        placeholderTextColor={colors.textMuted}
                        value={price}
                        onChangeText={setPrice}
                        keyboardType="numeric"
                    />
                </View>
                {errors.price && <Text style={styles.errorText}>{errors.price}</Text>}
            </View>

            {/* Payment Duration */}
            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Payment Duration</Text>
                <View style={styles.optionsRow}>
                    {(['monthly', 'daily', 'weekly'] as PaymentDuration[]).map((d) => (
                        <TouchableOpacity
                            key={d}
                            style={[styles.durationBtn, paymentDuration === d && styles.durationBtnActive]}
                            onPress={() => setPaymentDuration(d)}
                        >
                            <Text style={[styles.durationBtnText, paymentDuration === d && styles.durationBtnTextActive]}>
                                {d.charAt(0).toUpperCase() + d.slice(1)}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Deposit */}
            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Key Money / Deposit (LKR)</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="e.g. 50000"
                    placeholderTextColor={colors.textMuted}
                    value={deposit}
                    onChangeText={setDeposit}
                    keyboardType="numeric"
                />
            </View>

            {/* Bills */}
            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Utility Bills</Text>

                <View style={styles.rowSpaceBetween}>
                    <Text style={styles.subLabel}>Water Bill</Text>
                    <View style={styles.toggleRow}>
                        <TouchableOpacity
                            style={[styles.toggleBtn, waterBill === 'included' && styles.toggleBtnActive]}
                            onPress={() => setWaterBill('included')}
                        >
                            <Text style={[styles.toggleText, waterBill === 'included' && styles.toggleTextActive]}>Included</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.toggleBtn, waterBill === 'separate' && styles.toggleBtnActive]}
                            onPress={() => setWaterBill('separate')}
                        >
                            <Text style={[styles.toggleText, waterBill === 'separate' && styles.toggleTextActive]}>Separate</Text>
                        </TouchableOpacity>
                    </View>
                </View>

                <View style={[styles.rowSpaceBetween, { marginTop: 12 }]}>
                    <Text style={styles.subLabel}>Electricity Bill</Text>
                    <View style={styles.toggleRow}>
                        <TouchableOpacity
                            style={[styles.toggleBtn, electricityBill === 'included' && styles.toggleBtnActive]}
                            onPress={() => setElectricityBill('included')}
                        >
                            <Text style={[styles.toggleText, electricityBill === 'included' && styles.toggleTextActive]}>Included</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[styles.toggleBtn, electricityBill === 'separate' && styles.toggleBtnActive]}
                            onPress={() => setElectricityBill('separate')}
                        >
                            <Text style={[styles.toggleText, electricityBill === 'separate' && styles.toggleTextActive]}>Separate</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {/* Furnishing Status */}
            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Furnishing Status</Text>
                <View style={styles.optionsGrid}>
                    {([
                        { value: 'furnished', label: 'Furnished' },
                        { value: 'semi_furnished', label: 'Semi-Furnished' },
                        { value: 'not_furnished', label: 'Not Furnished' },
                    ] as { value: FurnishingStatus; label: string }[]).map((f) => (
                        <TouchableOpacity
                            key={f.value}
                            style={[styles.optionChip, furnishingStatus === f.value && styles.optionChipActive]}
                            onPress={() => setFurnishingStatus(f.value)}
                        >
                            <Text style={[styles.optionChipText, furnishingStatus === f.value && styles.optionChipTextActive]}>
                                {f.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>
            </View>

            {/* Property Details */}
            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>Property Details</Text>
                <View style={styles.detailsGrid}>
                    <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Bedrooms</Text>
                        <View style={styles.counterRow}>
                            <TouchableOpacity
                                style={styles.counterBtn}
                                onPress={() => setDetails({ ...details, bedrooms: Math.max(1, details.bedrooms - 1) })}
                            >
                                <Ionicons name="remove" size={20} color={colors.primary} />
                            </TouchableOpacity>
                            <Text style={styles.counterValue}>{details.bedrooms}</Text>
                            <TouchableOpacity
                                style={styles.counterBtn}
                                onPress={() => setDetails({ ...details, bedrooms: details.bedrooms + 1 })}
                            >
                                <Ionicons name="add" size={20} color={colors.primary} />
                            </TouchableOpacity>
                        </View>
                    </View>
                    <View style={styles.detailItem}>
                        <Text style={styles.detailLabel}>Bathrooms</Text>
                        <View style={styles.counterRow}>
                            <TouchableOpacity
                                style={styles.counterBtn}
                                onPress={() => setDetails({ ...details, bathrooms: Math.max(1, details.bathrooms - 1) })}
                            >
                                <Ionicons name="remove" size={20} color={colors.primary} />
                            </TouchableOpacity>
                            <Text style={styles.counterValue}>{details.bathrooms}</Text>
                            <TouchableOpacity
                                style={styles.counterBtn}
                                onPress={() => setDetails({ ...details, bathrooms: details.bathrooms + 1 })}
                            >
                                <Ionicons name="add" size={20} color={colors.primary} />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </View>
        </View>
    );

    const renderFacilitiesStep = () => (
        <View style={styles.stepContent}>
            <Text style={styles.stepDescription}>
                Select the facilities available at your property
            </Text>
            <View style={styles.facilitiesGrid}>
                {facilitiesList.map((facility) => (
                    <TouchableOpacity
                        key={facility.key}
                        style={[styles.facilityItem, facilities[facility.key] && styles.facilityItemActive]}
                        onPress={() => toggleFacility(facility.key)}
                    >
                        <View style={[styles.facilityIcon, facilities[facility.key] && styles.facilityIconActive]}>
                            <Ionicons
                                name={facility.icon as any}
                                size={24}
                                color={facilities[facility.key] ? colors.surface : colors.textSecondary}
                            />
                        </View>
                        <Text style={[styles.facilityLabel, facilities[facility.key] && styles.facilityLabelActive]}>
                            {facility.label}
                        </Text>
                        {facilities[facility.key] && (
                            <View style={styles.facilityCheck}>
                                <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                            </View>
                        )}
                    </TouchableOpacity>
                ))}
            </View>

            <View style={{ marginTop: 24 }}>
                <Text style={styles.fieldLabel}>Other Facilities / Amenities</Text>
                <TextInput
                    style={styles.textInput}
                    placeholder="e.g., Near Bus Stand, Quiet Environment"
                    placeholderTextColor={colors.textMuted}
                    value={otherFacilities}
                    onChangeText={setOtherFacilities}
                />
            </View>
        </View>
    );

    const renderImagesStep = () => (
        <View style={styles.stepContent}>
            <Text style={styles.stepDescription}>
                Add up to 6 photos to showcase your property
            </Text>

            <View style={styles.imagesGrid}>
                {images.map((img, index) => (
                    <View key={index} style={styles.imageThumb}>
                        <Image source={{ uri: img }} style={styles.thumbImage} />
                        <TouchableOpacity style={styles.removeImageBtn} onPress={() => removeImage(index)}>
                            <Ionicons name="close-circle" size={24} color={colors.error} />
                        </TouchableOpacity>
                        {index === 0 && (
                            <View style={styles.mainImageBadge}>
                                <Text style={styles.mainImageText}>Main</Text>
                            </View>
                        )}
                    </View>
                ))}
                {images.length < 6 && (
                    <TouchableOpacity style={styles.addImageBtn} onPress={pickImage}>
                        <Ionicons name="camera" size={32} color={colors.textMuted} />
                        <Text style={styles.addImageText}>Add Photo</Text>
                    </TouchableOpacity>
                )}
            </View>
        </View>
    );

    const renderCurrentStep = () => {
        switch (currentStep) {
            case 'details': return renderDetailsStep();
            case 'price': return renderPriceStep();
            case 'facilities': return renderFacilitiesStep();
            case 'images': return renderImagesStep();
        }
    };

    const isLastStep = currentStep === 'images';

    // Create theme-aware styles
    const styles = useMemo(() => StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: colors.surface,
        },
        header: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.xxxl,
            paddingBottom: spacing.md,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
        },
        closeBtn: {
            width: 40,
            height: 40,
            alignItems: 'center',
            justifyContent: 'center',
        },
        headerTitle: {
            ...typography.h3,
            color: colors.text,
        },
        stepIndicator: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            paddingVertical: spacing.xl,
            paddingHorizontal: spacing.xxxl,
        },
        stepDot: {
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: colors.surfaceAlt,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 2,
            borderColor: colors.border,
        },
        stepDotActive: {
            backgroundColor: colors.primary,
            borderColor: colors.primary,
        },
        stepDotCompleted: {
            backgroundColor: colors.primary,
            borderColor: colors.primary,
        },
        stepNumber: {
            ...typography.caption,
            color: colors.textSecondary,
            fontWeight: '600',
        },
        stepNumberActive: {
            color: colors.surface,
        },
        stepLine: {
            flex: 1,
            height: 2,
            backgroundColor: colors.border,
            marginHorizontal: spacing.sm,
        },
        stepLineCompleted: {
            backgroundColor: colors.primary,
        },
        stepHeader: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            paddingHorizontal: spacing.xl,
            marginBottom: spacing.md,
        },
        stepTitle: {
            ...typography.h3,
            color: colors.text,
        },
        scrollContent: {
            flex: 1,
        },
        stepContent: {
            paddingHorizontal: spacing.xl,
            paddingBottom: spacing.xxl,
        },
        stepDescription: {
            ...typography.body,
            color: colors.textSecondary,
            marginBottom: spacing.lg,
            textAlign: 'center',
        },
        fieldGroup: {
            marginBottom: spacing.xl,
        },
        fieldLabel: {
            ...typography.label,
            color: colors.text,
            marginBottom: spacing.sm,
        },
        textInput: {
            height: 56,
            backgroundColor: colors.surfaceAlt,
            borderRadius: borderRadius.lg,
            paddingHorizontal: spacing.md,
            borderWidth: 1,
            borderColor: colors.border,
            color: colors.text,
            ...typography.body,
        },
        textArea: {
            height: 120,
            paddingTop: spacing.md,
            textAlignVertical: 'top',
        },
        inputError: {
            borderColor: colors.error,
        },
        errorText: {
            ...typography.caption,
            color: colors.error,
            marginTop: spacing.xs,
        },
        optionsGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: spacing.sm,
        },
        optionChip: {
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.sm,
            borderRadius: borderRadius.full,
            backgroundColor: colors.surfaceAlt,
            borderWidth: 1,
            borderColor: colors.border,
        },
        optionChipActive: {
            backgroundColor: colors.primary,
            borderColor: colors.primary,
        },
        optionChipText: {
            ...typography.bodySmall,
            color: colors.textSecondary,
        },
        optionChipTextActive: {
            color: colors.surface,
        },
        cityScroll: {
            paddingVertical: spacing.sm,
        },
        cityChip: {
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            borderRadius: borderRadius.full,
            backgroundColor: colors.surfaceAlt,
            marginRight: spacing.sm,
        },
        cityChipActive: {
            backgroundColor: colors.primary,
        },
        cityChipText: {
            ...typography.bodySmall,
            color: colors.textSecondary,
        },
        cityChipTextActive: {
            color: colors.surface,
        },
        // City Autocomplete Suggestions
        suggestionsContainer: {
            position: 'absolute',
            top: 70, // Position below the input
            left: 0,
            right: 0,
            backgroundColor: colors.surface,
            borderRadius: borderRadius.lg,
            borderWidth: 1,
            borderColor: colors.border,
            maxHeight: 200,
            zIndex: 1000,
            ...shadows.lg,
        },
        suggestionItem: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.sm,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.md,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
        },
        suggestionText: {
            ...typography.body,
            color: colors.text,
            flex: 1,
        },
        genderRow: {
            flexDirection: 'row',
            gap: spacing.sm,
        },
        genderBtn: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.sm,
            paddingVertical: spacing.md,
            borderRadius: borderRadius.lg,
            backgroundColor: colors.surfaceAlt,
            borderWidth: 1,
            borderColor: colors.border,
        },
        genderBtnActive: {
            backgroundColor: colors.primary,
            borderColor: colors.primary,
        },
        genderBtnText: {
            ...typography.bodySmall,
            color: colors.textSecondary,
            fontWeight: '500',
            textTransform: 'capitalize',
        },
        genderBtnTextActive: {
            color: colors.surface,
        },
        priceInputWrapper: {
            flexDirection: 'row',
            alignItems: 'center',
            height: 60,
            backgroundColor: colors.surfaceAlt,
            borderRadius: borderRadius.lg,
            paddingHorizontal: spacing.lg,
            borderWidth: 1,
            borderColor: colors.border,
        },
        currencyText: {
            ...typography.h4,
            color: colors.textSecondary,
            marginRight: spacing.sm,
        },
        priceInput: {
            flex: 1,
            ...typography.price,
            color: colors.text,
        },
        optionsRow: {
            flexDirection: 'row',
            gap: spacing.sm,
        },
        durationBtn: {
            flex: 1,
            paddingVertical: spacing.md,
            borderRadius: borderRadius.lg,
            backgroundColor: colors.surfaceAlt,
            alignItems: 'center',
            borderWidth: 1,
            borderColor: colors.border,
        },
        durationBtnActive: {
            backgroundColor: colors.primary,
            borderColor: colors.primary,
        },
        durationBtnText: {
            ...typography.bodySmall,
            color: colors.textSecondary,
            fontWeight: '500',
        },
        durationBtnTextActive: {
            color: colors.surface,
        },
        detailsGrid: {
            flexDirection: 'row',
            gap: spacing.lg,
        },
        detailItem: {
            flex: 1,
            backgroundColor: colors.surfaceAlt,
            borderRadius: borderRadius.lg,
            padding: spacing.md,
            alignItems: 'center',
        },
        detailLabel: {
            ...typography.bodySmall,
            color: colors.textSecondary,
            marginBottom: spacing.sm,
        },
        counterRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
        },
        counterBtn: {
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
            ...shadows.sm,
        },
        counterValue: {
            ...typography.h3,
            color: colors.text,
            minWidth: 24,
            textAlign: 'center',
        },
        facilitiesGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: spacing.md,
        },
        facilityItem: {
            width: '47%',
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.sm,
            padding: spacing.md,
            borderRadius: borderRadius.lg,
            backgroundColor: colors.surfaceAlt,
            borderWidth: 1,
            borderColor: colors.border,
        },
        facilityItemActive: {
            borderColor: colors.primary,
            backgroundColor: colors.primaryLighter,
        },
        facilityIcon: {
            width: 40,
            height: 40,
            borderRadius: borderRadius.md,
            backgroundColor: colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
        },
        facilityIconActive: {
            backgroundColor: colors.primary,
        },
        facilityLabel: {
            flex: 1,
            ...typography.bodySmall,
            color: colors.textSecondary,
        },
        facilityLabelActive: {
            color: colors.primary,
            fontWeight: '500',
        },
        facilityCheck: {
            position: 'absolute',
            top: spacing.sm,
            right: spacing.sm,
        },
        imagesGrid: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            gap: spacing.md,
        },
        imageThumb: {
            width: '47%',
            aspectRatio: 16 / 9,
            borderRadius: borderRadius.lg,
            overflow: 'hidden',
            backgroundColor: colors.surfaceAlt,
        },
        thumbImage: {
            width: '100%',
            height: '100%',
        },
        removeImageBtn: {
            position: 'absolute',
            top: spacing.sm,
            right: spacing.sm,
        },
        mainImageBadge: {
            position: 'absolute',
            bottom: spacing.sm,
            left: spacing.sm,
            backgroundColor: colors.primary,
            paddingHorizontal: spacing.sm,
            paddingVertical: spacing.xxs,
            borderRadius: borderRadius.sm,
        },
        mainImageText: {
            ...typography.caption,
            color: colors.surface,
            fontWeight: '600',
        },
        addImageBtn: {
            width: '47%',
            aspectRatio: 16 / 9,
            borderRadius: borderRadius.lg,
            borderWidth: 2,
            borderStyle: 'dashed',
            borderColor: colors.border,
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.sm,
        },
        addImageText: {
            ...typography.bodySmall,
            color: colors.textMuted,
        },
        footer: {
            flexDirection: 'row',
            gap: spacing.md,
            padding: spacing.xl,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            backgroundColor: colors.surface,
            ...shadows.lg,
        },
        backBtn: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.sm,
            height: 56,
            borderRadius: borderRadius.lg,
            backgroundColor: colors.surfaceAlt,
        },
        backBtnText: {
            ...typography.body,
            color: colors.textSecondary,
            fontWeight: '600',
        },
        nextBtn: {
            flex: 2,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.sm,
            height: 56,
            borderRadius: borderRadius.lg,
            backgroundColor: colors.primary,
        },
        nextBtnFull: {
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: spacing.sm,
            height: 56,
            borderRadius: borderRadius.lg,
            backgroundColor: colors.primary,
        },
        nextBtnText: {
            ...typography.body,
            color: colors.surface,
            fontWeight: '600',
        },

        // New Styles
        mapContainer: {
            height: 200,
            borderRadius: borderRadius.lg,
            overflow: 'hidden',
            marginTop: spacing.sm,
            borderWidth: 1,
            borderColor: colors.border,
        },
        map: {
            width: '100%',
            height: '100%',
        },
        rowCenter: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: spacing.xl,
        },
        rowSpaceBetween: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: spacing.sm,
        },
        subLabel: {
            ...typography.bodyMedium,
            color: colors.textSecondary,
        },
        toggleRow: {
            flexDirection: 'row',
            backgroundColor: colors.surfaceAlt,
            borderRadius: borderRadius.md,
            padding: 2,
            borderWidth: 1,
            borderColor: colors.border,
        },
        toggleBtn: {
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.xs,
            borderRadius: borderRadius.sm,
        },
        toggleBtnActive: {
            backgroundColor: colors.surface,
            ...shadows.sm,
        },
        toggleText: {
            ...typography.caption,
            color: colors.textSecondary,
        },
        toggleTextActive: {
            color: colors.primary,
            fontWeight: '600',
        },
    }), [colors]);

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
            onRequestClose={onClose}
        >
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
                        <Ionicons name="close" size={28} color={colors.text} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>{isEditMode ? '✏️ Edit Listing' : 'Post Your Ad'}</Text>
                    <View style={{ width: 40 }} />
                </View>

                {/* Step Indicator */}
                {renderStepIndicator()}

                {/* Step Title */}
                <View style={styles.stepHeader}>
                    <Ionicons
                        name={steps.find(s => s.key === currentStep)?.icon as any}
                        size={24}
                        color={colors.primary}
                    />
                    <Text style={styles.stepTitle}>
                        {steps.find(s => s.key === currentStep)?.label}
                    </Text>
                </View>

                {/* Content */}
                <ScrollView
                    ref={scrollRef}
                    style={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {renderCurrentStep()}
                </ScrollView>

                {/* Footer */}
                <View style={styles.footer}>
                    {currentStep !== 'details' && (
                        <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
                            <Ionicons name="arrow-back" size={20} color={colors.textSecondary} />
                            <Text style={styles.backBtnText}>Back</Text>
                        </TouchableOpacity>
                    )}
                    <TouchableOpacity
                        style={currentStep === 'details' ? styles.nextBtnFull : styles.nextBtn}
                        onPress={isLastStep ? handleSubmit : handleNext}
                        disabled={isSubmitting}
                        activeOpacity={0.7}
                    >
                        <Text style={styles.nextBtnText}>
                            {isSubmitting ? 'Posting...' : isLastStep ? 'Post Ad' : 'Continue'}
                        </Text>
                        {!isLastStep && <Ionicons name="arrow-forward" size={20} color={colors.surface} />}
                    </TouchableOpacity>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}
