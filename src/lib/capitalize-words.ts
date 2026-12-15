/** First letter of each letter-run capitalized (splits on spaces, hyphens, etc.). */
export function capitalizeWords(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  return trimmed.replace(/\p{L}+/gu, (word) => {
    return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  });
}