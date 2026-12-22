/**
 * Phone numbers are UAE mobiles. Forms take the local part ("50 123 4567",
 * "0501234567") and the API gets the international form ("+971501234567").
 */
export const PHONE_DIAL_CODE = "+971";
export const PHONE_PREFIX_LABEL = `AE ${PHONE_DIAL_CODE}`;

/** Local part without spaces, dashes or the trunk "0": "050 123-4567" → "501234567". */
export function normalizeLocalPhone(phone: string): string {
  return phone.replace(/[\s-]/g, "").replace(/^0/, "");
}

/** UAE mobile: 5 followed by an operator digit and 7 more digits. */
export function isValidLocalPhone(phone: string): boolean {
  return /^5[024568]\d{7}$/.test(normalizeLocalPhone(phone));
}

/** "050 123 4567" → "+971501234567". */
export function toInternationalPhone(phone: string): string {
  return PHONE_DIAL_CODE + normalizeLocalPhone(phone);
}

/** "+971501234567" → "501234567". Numbers from another country are kept whole. */
export function toLocalPhone(phone?: string | null): string {
  if (!phone) return "";
  return phone.startsWith(PHONE_DIAL_CODE)
    ? phone.slice(PHONE_DIAL_CODE.length)
    : phone;
}
