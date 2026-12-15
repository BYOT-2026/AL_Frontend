/** Rebuild upload file when a blob preview exists but the pending ref was cleared. */
export async function fileFromAvatarBlobUrl(
  url: string | null | undefined
): Promise<File | null> {
  if (!url?.startsWith("blob:")) return null;
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    const type = blob.type.startsWith("image/") ? blob.type : "image/png";
    return new File([blob], "avatar.png", { type });
  } catch {
    return null;
  }
}