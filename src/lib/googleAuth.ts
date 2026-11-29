import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import firebaseConfig from '../../firebase-applet-config.json';

const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(app);

const DRIVE_SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/drive.readonly',
];

// Access token cached strictly in JS memory — never persisted to localStorage or sessionStorage.
let cachedAccessToken: string | null = null;
let tokenExpiresAt = 0;

export interface DriveFileItem {
  id: string;
  name: string;
  mimeType: string;
  thumbnailLink?: string;
  webViewLink?: string;
  size?: string;
  modifiedTime?: string;
}

export function getGoogleDriveUser(): User | null {
  return firebaseAuth.currentUser;
}

export function hasValidDriveToken(): boolean {
  return Boolean(cachedAccessToken && Date.now() < tokenExpiresAt - 60_000);
}

export async function connectGoogleDrive(): Promise<{ user: User; accessToken: string }> {
  const provider = new GoogleAuthProvider();
  for (const scope of DRIVE_SCOPES) {
    provider.addScope(scope);
  }
  provider.setCustomParameters({ prompt: 'consent' });

  const result = await signInWithPopup(firebaseAuth, provider);
  const credential = GoogleAuthProvider.credentialFromResult(result);
  const token = credential?.accessToken;
  if (!token) {
    throw new Error('Google Drive authorization succeeded, but no access token was returned. Please reconnect.');
  }
  cachedAccessToken = token;
  // Google OAuth access tokens typically last 3600s
  tokenExpiresAt = Date.now() + 55 * 60 * 1000;
  return { user: result.user, accessToken: token };
}

export async function disconnectGoogleDrive(): Promise<void> {
  cachedAccessToken = null;
  tokenExpiresAt = 0;
  await signOut(firebaseAuth);
}

export async function ensureDriveToken(): Promise<string> {
  if (hasValidDriveToken() && cachedAccessToken) {
    return cachedAccessToken;
  }
  const { accessToken } = await connectGoogleDrive();
  return accessToken;
}

export async function listDriveImages(query = ''): Promise<DriveFileItem[]> {
  const token = await ensureDriveToken();
  const baseQ = "trashed = false and (mimeType contains 'image/' or mimeType = 'application/vnd.google-apps.folder')";
  const fullQ = query.trim()
    ? `${baseQ} and name contains '${query.trim().replace(/'/g, "\\'")}'`
    : baseQ;

  const params = new URLSearchParams({
    q: fullQ,
    pageSize: '24',
    fields: 'files(id,name,mimeType,thumbnailLink,webViewLink,size,modifiedTime)',
    orderBy: 'modifiedTime desc',
  });

  const res = await fetch(`https://www.googleapis.com/drive/v3/files?${params.toString()}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (res.status === 401) {
    cachedAccessToken = null;
    tokenExpiresAt = 0;
    throw new Error('Google Drive session expired. Please reconnect Google Drive.');
  }
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Drive error (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as { files?: DriveFileItem[] };
  return (data.files ?? []).filter((f) => f.mimeType.startsWith('image/'));
}

export async function downloadDriveImageAsDataUrl(fileId: string, mimeType: string): Promise<string> {
  const token = await ensureDriveToken();
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`,
    {
      headers: { Authorization: `Bearer ${token}` },
    },
  );
  if (res.status === 401) {
    cachedAccessToken = null;
    tokenExpiresAt = 0;
    throw new Error('Google Drive session expired. Please reconnect.');
  }
  if (!res.ok) {
    throw new Error('Failed to fetch file bytes from Google Drive.');
  }
  const blob = await res.blob();
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to encode Drive image.'));
    reader.readAsDataURL(new Blob([blob], { type: mimeType || blob.type }));
  });
}

export async function uploadTextFileToDrive(params: {
  filename: string;
  mimeType: string;
  content: string;
}): Promise<{ id: string; name: string; webViewLink?: string }> {
  const token = await ensureDriveToken();
  const boundary = `-------storefront-drive-${Date.now()}`;
  const metadata = JSON.stringify({
    name: params.filename,
    mimeType: params.mimeType,
  });

  const body =
    `--${boundary}\r\n` +
    `Content-Type: application/json; charset=UTF-8\r\n\r\n` +
    `${metadata}\r\n` +
    `--${boundary}\r\n` +
    `Content-Type: ${params.mimeType}\r\n\r\n` +
    `${params.content}\r\n` +
    `--${boundary}--`;

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': `multipart/related; boundary=${boundary}`,
      },
      body,
    },
  );

  if (res.status === 401) {
    cachedAccessToken = null;
    tokenExpiresAt = 0;
    throw new Error('Google Drive session expired. Please reconnect Google Drive.');
  }
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to export to Google Drive (${res.status}): ${errText}`);
  }
  return (await res.json()) as { id: string; name: string; webViewLink?: string };
}
