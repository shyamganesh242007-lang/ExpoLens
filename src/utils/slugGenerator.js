/**
 * Generates a clean, unique URL slug from a competition title.
 * Example: "IFET Expo 2026" -> "ifet-expo-2026-x9k2"
 */
export const generateCompetitionSlug = (title) => {
  if (!title) return '';
  
  const baseSlug = title
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const randomSuffix = Math.random().toString(36).substring(2, 6);
  return `${baseSlug}-${randomSuffix}`;
};
