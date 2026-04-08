// ─── Input Sanitization Utility ───────────────────────────────
// Strips dangerous characters, trims whitespace, normalises strings

/** Remove HTML/script tags and trim */
export const sanitizeText = (input: string): string =>
    input.replace(/<[^>]*>/g, '').replace(/[<>]/g, '').trim();

/** Sanitize a phone number — keep only digits, +, spaces, dashes */
export const sanitizePhone = (input: string): string =>
    input.replace(/[^0-9+\s\-()]/g, '').trim();

/** Validate a Sri Lankan phone number format */
export const isValidPhone = (phone: string): boolean =>
    /^(\+94|0)[0-9]{9}$/.test(phone.replace(/[\s\-()]/g, ''));

/** Validate basic email format */
export const isValidEmail = (email: string): boolean =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

/** Clamp a number to min/max range */
export const clampNumber = (value: number, min: number, max: number): number =>
    Math.max(min, Math.min(max, value));

/** Sanitize a price string — digits only, reasonable range */
export const sanitizePrice = (input: string): string =>
    input.replace(/[^0-9]/g, '').slice(0, 8); // max 99,999,999
