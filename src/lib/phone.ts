const PK_MOBILE_REGEX = /^03\d{2}-?\d{7}$/;

export function isValidPakistanPhone(phone: string): boolean {
  const cleaned = phone.trim().replace(/\s+/g, '');
  if (PK_MOBILE_REGEX.test(cleaned)) return true;
  return false;
}

/**
 * Normalizes a Pakistani mobile number (e.g. "0300-1234567", "03001234567", "+92 300 1234567")
 * to canonical WhatsApp international digits "923001234567".
 */
export function normalizePakistanPhone(phone: string | null | undefined): string {
  const digits = (phone || '').replace(/\D/g, '');
  if (digits.startsWith('0092')) {
    return digits.slice(2);
  }
  if (digits.startsWith('92') && digits.length === 12) {
    return digits;
  }
  if (digits.startsWith('03') && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  if (digits.startsWith('3') && digits.length === 10) {
    return `92${digits}`;
  }
  return digits;
}

export function formatPakistanPhoneDisplay(phone: string | null | undefined): string {
  const digits = normalizePakistanPhone(phone);
  if (digits.startsWith('92') && digits.length === 12) {
    return `0${digits.slice(2, 5)}-${digits.slice(5)}`;
  }
  return phone || '';
}
