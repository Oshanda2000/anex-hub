// ─────────────────────────────────────────────────────────────
// 📸 Cloudinary Image Upload Service
// Free tier: 25GB storage, 25GB/month bandwidth, NO credit card
//
// Setup: paste your Cloudinary credentials below after following
// the setup guide (see artifact).
// ─────────────────────────────────────────────────────────────

const CLOUDINARY_CLOUD_NAME = 'dvdhjeljp';             // ← your cloud name
const CLOUDINARY_UPLOAD_PRESET = 'anex_hub_unsigned';  // ← your preset name


const CLOUDINARY_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;

// ─── Upload a single image (base64 string) ───────────────────
// Returns the secure HTTPS URL of the uploaded image
export const uploadImage = async (base64: string): Promise<string> => {
    // Strip data URI prefix if present (e.g. "data:image/jpeg;base64,")
    const base64Data = base64.includes(',') ? base64.split(',')[1] : base64;

    const body = new FormData();
    body.append('file', `data:image/jpeg;base64,${base64Data}`);
    body.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    body.append('folder', 'anex_hub/listings');

    const response = await fetch(CLOUDINARY_URL, {
        method: 'POST',
        body,
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Image upload failed');
    }

    const data = await response.json();
    return data.secure_url as string;  // HTTPS URL ready to use
};

// ─── Upload multiple listing images ──────────────────────────
// Uploads all images in parallel, returns array of HTTPS URLs
export const uploadListingImages = async (
    _listingId: string,      // kept for API compatibility
    base64Images: string[]
): Promise<string[]> => {
    if (base64Images.length === 0) return [];

    return Promise.all(
        base64Images.map(img => {
            // Already an HTTPS URL (already uploaded) — skip
            if (img.startsWith('http')) return Promise.resolve(img);
            return uploadImage(img);
        })
    );
};

// ─── Delete image ─────────────────────────────────────────────
// Note: Cloudinary deletion requires a signed request (server-side).
// For a free client-only app, we skip deletion — Cloudinary's free
// tier has 25GB so old images won't cause issues for a long time.
export const deleteImage = async (_url: string): Promise<void> => {
    // No-op for client-only Cloudinary setup
    console.log('Image deletion skipped (requires server-side signing)');
};

// ─── Upload profile avatar ─────────────────────────────────────
export const uploadProfilePhoto = async (base64: string): Promise<string> => {
    const base64Data = base64.includes(',') ? base64.split(',')[1] : base64;

    const body = new FormData();
    body.append('file', `data:image/jpeg;base64,${base64Data}`);
    body.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    body.append('folder', 'anex_hub/avatars');

    const response = await fetch(CLOUDINARY_URL, { method: 'POST', body });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error?.message || 'Avatar upload failed');
    }

    const data = await response.json();
    return data.secure_url as string;
};

