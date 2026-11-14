import { env } from '../env';

/** The public address of an object in the media bucket. Rows store the key, never the URL. */
export function mediaUrl(key: string): string {
  return `${env.STORAGE_PUBLIC_URL}/${key}`;
}
