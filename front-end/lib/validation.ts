/**
 * Standard email format validator (name@domain.tld)
 */
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email.trim());
}

/**
 * Indian mobile number validator.
 * Valid formats: exactly 10 digits, optional prefix of +91 or 0.
 */
export function isValidIndianPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return true;
  }
  if (cleaned.length === 12 && cleaned.startsWith('91')) {
    return true;
  }
  if (cleaned.length === 11 && cleaned.startsWith('0')) {
    return true;
  }
  return false;
}

/**
 * Indian PIN code validator.
 * Must be exactly 6 digits, first digit cannot be 0.
 */
export function isValidPincode(pincode: string): boolean {
  const cleaned = pincode.replace(/\D/g, '');
  if (cleaned.length !== 6) {
    return false;
  }
  return cleaned[0] !== '0';
}

/**
 * Required text field validator.
 * Checks for non-empty and non-whitespace, and minimum length.
 */
export function isValidRequiredText(text: string, minLength = 1): boolean {
  const cleaned = text.trim();
  return cleaned.length >= minLength;
}

/**
 * List of actual Indian States & Union Territories
 */
export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry"
];

/**
 * Validates if the input string is a legitimate Indian State or Union Territory.
 */
export function isValidIndianState(state: string): boolean {
  if (!state || !state.trim()) return false;
  const normalized = state.trim().toLowerCase();
  return INDIAN_STATES.some((s) => s.toLowerCase() === normalized);
}

/**
 * Validates if the color name is legitimate (words/letters like Red, Gold, Navy Blue, etc.).
 * Rejects pure numbers, symbols, or gibberish.
 */
export function isValidColorName(color: string): boolean {
  if (!color || !color.trim()) return false;
  const cleaned = color.trim();
  // Must be at least 2 characters, contain letters, and allow spaces/hyphens/slashes (e.g., "Crimson Red", "Black/Gold")
  const colorRegex = /^[a-zA-Z\s\-\/]{2,40}$/;
  return colorRegex.test(cleaned);
}

/**
 * Validates if the URL is a real, legitimate HTTP/HTTPS URL or root-relative path (/static/..., /products/...).
 */
export function isValidImageUrl(url: string): boolean {
  if (!url || !url.trim()) return false;
  const cleaned = url.trim();

  // Root relative path starting with /
  if (cleaned.startsWith('/')) {
    return cleaned.length > 1 && !/\s/.test(cleaned);
  }

  // Absolute HTTP/HTTPS URL
  try {
    const parsed = new URL(cleaned);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

