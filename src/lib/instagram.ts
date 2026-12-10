/** Instagram username from a profile URL such as https://www.instagram.com/marca/ ("marca"). */
export function instagramHandle(profileUrl: string): string | undefined {
  try {
    const [handle] = new URL(profileUrl).pathname.split('/').filter(Boolean);
    return handle;
  } catch {
    return undefined;
  }
}

/**
 * Link that opens a direct message with the account in the Instagram app or web.
 * Instagram does not support a prefilled message, unlike WhatsApp.
 */
export function instagramDmLink(handle: string): string {
  return `https://ig.me/m/${handle}`;
}
