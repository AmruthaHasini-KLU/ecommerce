export function formatCurrency(amount) {
  const numeric = Math.round(Number(amount) || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numeric);
}

export function formatDate(dateInput) {
  if (!dateInput) return '—';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function calculateDiscountPercent(price, originalPrice) {
  const current = Number(price);
  const original = Number(originalPrice);
  if (!original || original <= current) return 0;
  return Math.round(((original - current) / original) * 100);
}

export function calculateMonthlyEmi(price, months = 12) {
  const numeric = Number(price) || 0;
  if (numeric < 3000) return 0;
  return Math.round(numeric / months);
}

const CATEGORY_PALETTES = {
  Electronics: ['#1D4ED8', '#0F172A'],
  Audio: ['#6D28D9', '#1E1B4B'],
  Fashion: ['#BE185D', '#4C0519'],
  Home: ['#047857', '#064E3B'],
  Sports: ['#C2410C', '#431407'],
  Accessories: ['#0369A1', '#0C4A6E'],
};

export function getProductFallbackImage(title = 'Product', category = 'Electronics') {
  const [c1, c2] = CATEGORY_PALETTES[category] || ['#1D4ED8', '#0F172A'];
  const safeTitle = String(title).slice(0, 28).replace(/[<>&"']/g, '');
  const safeCategory = String(category).toUpperCase().replace(/[<>&"']/g, '');
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}" />
          <stop offset="100%" stop-color="${c2}" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g)" />
      <circle cx="670" cy="120" r="140" fill="rgba(255,255,255,0.08)" />
      <circle cx="120" cy="520" r="190" fill="rgba(255,255,255,0.06)" />
      <text x="400" y="300" font-family="system-ui, sans-serif" font-size="36" font-weight="700" fill="#FFFFFF" text-anchor="middle">${safeTitle}</text>
      <text x="400" y="346" font-family="system-ui, sans-serif" font-size="16" font-weight="600" fill="rgba(255,255,255,0.8)" text-anchor="middle" letter-spacing="1.5">${safeCategory} · SWIPETRACK</text>
    </svg>
  `;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function handleImageError(event, title, category) {
  const img = event.currentTarget;
  if (img.dataset.fallbackApplied === 'true') return;
  img.dataset.fallbackApplied = 'true';
  img.src = getProductFallbackImage(title, category);
}

export function readFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
