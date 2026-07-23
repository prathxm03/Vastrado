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
