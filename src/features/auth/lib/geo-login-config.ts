/**
 * Login audit geolocation — BigDataCloud client IP API when configured.
 */

export function getBigDataCloudApiKey(): string | undefined {
  const value = process.env.NEXT_PUBLIC_BIGDATACLOUD_API_KEY?.trim();
  return value && value.length > 0 ? value : undefined;
}