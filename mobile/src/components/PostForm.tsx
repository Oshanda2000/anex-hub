import React, { useState } from 'react';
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
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing, borderRadius, typography, shadows } from '../constants/theme';
import { saveListing } from '../utils/storage';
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
}

type FormStep = 'details' | 'price' | 'facilities' | 'images';

export function PostForm({ visible, onClose, onSuccess, userId }: PostFormProps) {
    const [currentStep, setCurrentStep] = useState<FormStep>('details');

    // Basic Details
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('');
    const [city, setCity] = useState('');
    const [contactName, setContactName] = useState('');
    const [contact, setContact] = useState('');

    // Property Info
    const [propertyType, setPropertyType] = useState<PropertyType>('boarding_room');
    const [paymentDuration, setPaymentDuration] = useState<PaymentDuration>('monthly');
    const [furnishingStatus, setFurnishingStatus] = useState<FurnishingStatus>('not_furnished');
    const [genderPreference, setGenderPreference] = useState<GenderPreference>('any');

    // Price
    const [price, setPrice] = useState('');
    const [deposit, setDeposit] = useState('');
    const [waterBill, setWaterBill] = useState<'included' | 'separate'>('separate');
    const [electricityBill, setElectricityBill] = useState<'included' | 'separate'>('separate');

    // Rules & Availability
    const [availableFrom, setAvailableFrom] = useState('');
    const [studentOnly, setStudentOnly] = useState(false);

    // Property Details
    const [details, setDetails] = useState<PropertyDetails>(DEFAULT_DETAILS);

    // Facilities
    const [facilities, setFacilities] = useState<PropertyFacilities>(DEFAULT_FACILITIES);
    const [otherFacilities, setOtherFacilities] = useState('');

    // Images
    const [images, setImages] = useState<string[]>([]);

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isSubmitting, setIsSubmitting] = useState(false);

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

        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ImagePicker.MediaTypeOptions.Images,
            allowsEditing: true,
            aspect: [16, 9],
            quality: 0.7,
            base64: true,
        });

        if (!result.canceled && result.assets[0]?.base64) {
            setImages([...images, `data:image/jpeg;base64,${result.assets[0].base64}`]);
        }
    };

    const removeImage = (index: number) => {
        setImages(images.filter((_, i) => i !== index));
    };

    const validateStep = (): boolean => {
        const newErrors: Record<string, string> = {};

        if (currentStep === 'details') {
            if (!title.trim()) newErrors.title = 'Title is required';
            if (!location.trim()) newErrors.location = 'Location is required';
            if (!city.trim()) newErrors.city = 'City is required';
            if (!contact.trim()) newErrors.contact = 'Contact number is required';
        }

        if (currentStep === 'price') {
            if (!price || Number(price) <= 0) newErrors.price = 'Please enter a valid price';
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
            await saveListing({
                title: title.trim() || `${PROPERTY_TYPE_LABELS[propertyType]} for Rent in ${city}`,
                price: Number(price),
                location: location.trim(),
                city: city.trim(),
                contact: contact.trim(),
                contactName: contactName.trim() || undefined,
                description: description.trim() || 'No description provided',
                images,
                propertyType,
                paymentDuration,
                furnishingStatus,
                availability: 'available',
                genderPreference,
                facilities,
                details,
                additionalInfo: otherFacilities.trim() || undefined,
                deposit: Number(deposit) || 0,
                waterBill,
                electricityBill,
                availableFrom,
                studentOnly,
                userId,
                isFeatured: false,
                isVerified: false,
            });

            resetForm();
            onSuccess();
            onClose();
        } catch (error) {
            Alert.alert('Error', 'Failed to save listing. Please try again.');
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

            {/* City */}
            <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>City *</Text>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.cityScroll}
                >
                    {POPULAR_CITIES.map((c) => (
                        <TouchableOpacity
                            key={c}
                            style={[styles.cityChip, city === c && styles.cityChipActive]}
                            onPress={() => setCity(c)}
                        >
                            <Text style={[styles.cityChipText, city === c && styles.cityChipTextActive]}>{c}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>
                {errors.city && <Text style={styles.errorText}>{errors.city}</Text>}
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
                        onChangeText={(text) => {
                            setLocation(text);
                            // Simple local filtering for demo
                            // In real app, you might query an API or huge list
                        }}
                    />
                    {/* Render suggestions if any match from LOCATIONS constant in App or similar */}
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
                    <Text style={styles.headerTitle}>Post Your Ad</Text>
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
                        style={[styles.nextBtn, currentStep === 'details' && { flex: 1 }]}
                        onPress={isLastStep ? handleSubmit : handleNext}
                        disabled={isSubmitting}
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

const styles = StyleSheet.create({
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
        ...typography.bodySmall,
        color: colors.textMuted,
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
        gap: spacing.sm,
        paddingHorizontal: spacing.xl,
        paddingBottom: spacing.md,
    },
    stepTitle: {
        ...typography.h3,
        color: colors.text,
    },
    stepDescription: {
        ...typography.body,
        color: colors.textSecondary,
        marginBottom: spacing.xl,
    },
    scrollContent: {
        flex: 1,
    },
    stepContent: {
        padding: spacing.xl,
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
        height: 52,
        backgroundColor: colors.surfaceAlt,
        borderRadius: borderRadius.lg,
        paddingHorizontal: spacing.lg,
        ...typography.body,
        color: colors.text,
        borderWidth: 1,
        borderColor: colors.border,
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
        fontWeight: '500',
    },
    optionChipTextActive: {
        color: colors.surface,
    },
    cityScroll: {
        gap: spacing.sm,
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
    nextBtnText: {
        ...typography.body,
        color: colors.surface,
        fontWeight: '600',
    },

    // New Styles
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
});
