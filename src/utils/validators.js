const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email) {
  const trimmed = String(email || '').trim();
  if (!trimmed) return 'Email address is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
  return '';
}

export function validatePassword(password, { minLength = 8, requireComplexity = false } = {}) {
  const value = String(password || '');
  if (!value) return 'Password is required.';
  if (value.length < minLength) {
    return `Password must be at least ${minLength} characters long.`;
  }
  if (requireComplexity) {
    if (!/[A-Z]/.test(value)) return 'Include at least one uppercase letter.';
    if (!/[0-9]/.test(value)) return 'Include at least one number.';
  }
  return '';
}

export function getPasswordStrength(password) {
  const value = String(password || '');
  if (!value) return { score: 0, label: '', color: '#E2E8F0' };
  let score = 0;
  if (value.length >= 6) score += 1;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/[0-9]/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;

  if (score <= 2) return { score: 1, label: 'Weak', color: '#EF4444' };
  if (score === 3) return { score: 2, label: 'Fair', color: '#F59E0B' };
  if (score === 4) return { score: 3, label: 'Good', color: '#3B82F6' };
  return { score: 4, label: 'Strong', color: '#10B981' };
}

export function validateRequired(value, fieldLabel) {
  if (!String(value ?? '').trim()) return `${fieldLabel} is required.`;
  return '';
}

export function validateProductForm(form) {
  const errors = {};
  if (!String(form.name || '').trim()) errors.name = 'Product name is required.';
  if (!String(form.brand || '').trim()) errors.brand = 'Brand name is required.';
  if (!String(form.category || '').trim()) errors.category = 'Category is required.';

  const price = Number(form.price);
  if (Number.isNaN(price) || price <= 0) {
    errors.price = 'Price must be greater than ₹0.';
  }

  const originalPrice = Number(form.originalPrice);
  if (form.originalPrice !== '' && (Number.isNaN(originalPrice) || originalPrice < price)) {
    errors.originalPrice = 'Original price must be greater than or equal to selling price.';
  }

  const stock = Number(form.stock);
  if (form.stock === '' || Number.isNaN(stock) || stock < 0 || !Number.isInteger(stock)) {
    errors.stock = 'Stock must be a whole number (0 or more).';
  }

  if (!String(form.description || '').trim() || String(form.description).trim().length < 15) {
    errors.description = 'Description must be at least 15 characters.';
  }

  return errors;
}
