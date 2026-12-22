export const isValidEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
export const cleanText = (value, max = 1600) => String(value || '').replace(/<[^>]*>/g, '').trim().slice(0, max);
export const isSafeImageUrl = value => { try { const u = new URL(value); return ['https:'].includes(u.protocol); } catch { return false; } };
export const parseDomains = value => String(value || '').split(',').map(x => x.trim().toLowerCase().replace(/^@/, '')).filter(Boolean);
