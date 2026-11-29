import React, { useEffect, useState } from 'react';
import {
  connectGoogleDrive,
  disconnectGoogleDrive,
  downloadDriveImageAsDataUrl,
  DriveFileItem,
  getGoogleDriveUser,
  hasValidDriveToken,
  listDriveImages,
} from '../../lib/googleAuth';
import { useStore } from '../../store/StoreContext';
import { Modal } from '../common/Modal';

interface DriveAssetModalProps {
  open: boolean;
  onClose: () => void;
  onSelectImage: (dataUrl: string, fileName: string) => void;
}

export function DriveAssetModal({ open, onClose, onSelectImage }: DriveAssetModalProps) {
  const { showToast } = useStore();
  const [connectedEmail, setConnectedEmail] = useState<string | null>(
    getGoogleDriveUser()?.email ?? null,
  );
  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [importingId, setImportingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadFiles = async (search = query) => {
    setLoading(true);
    setError(null);
    try {
      const items = await listDriveImages(search);
      setFiles(items);
      setConnectedEmail(getGoogleDriveUser()?.email ?? 'Connected');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to load Google Drive files.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open && hasValidDriveToken()) {
      loadFiles('');
    }
  }, [open]);

  const handleConnect = async () => {
    setLoading(true);
    setError(null);
    try {
      const { user } = await connectGoogleDrive();
      setConnectedEmail(user.email || user.displayName || 'Connected');
      const items = await listDriveImages('');
      setFiles(items);
      showToast('Connected to Google Drive.', 'success');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Google Drive connection failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    await disconnectGoogleDrive();
    setConnectedEmail(null);
    setFiles([]);
    showToast('Disconnected Google Drive.', 'info');
  };

  const handlePickFile = async (file: DriveFileItem) => {
    setImportingId(file.id);
    setError(null);
    try {
      const dataUrl = await downloadDriveImageAsDataUrl(file.id, file.mimeType);
      onSelectImage(dataUrl, file.name);
      showToast(`Imported "${file.name}" from Google Drive.`, 'success');
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to download image from Drive.');
    } finally {
      setImportingId(null);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    loadFiles(query);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Import Media from Google Drive"
      subtitle="Browse image assets from your connected Google Drive account"
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-surface-secondary border border-border-subtle">
          <div className="text-xs">
            <p className="font-semibold text-on-surface">
              {connectedEmail && hasValidDriveToken()
                ? `Connected: ${connectedEmail}`
                : 'Google Drive not connected'}
            </p>
            <p className="text-muted-text">
              Read-only image listing & import via official Google Drive OAuth.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {connectedEmail && hasValidDriveToken() ? (
              <button
                type="button"
                onClick={handleDisconnect}
                className="px-3 py-1.5 rounded-lg border border-border-subtle bg-white text-xs font-semibold text-status-sale hover:bg-status-sale/5"
              >
                Disconnect
              </button>
            ) : (
              <button
                type="button"
                onClick={handleConnect}
                disabled={loading}
                className="px-4 py-2 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-xs font-semibold transition-colors disabled:opacity-60"
              >
                {loading ? 'Connecting...' : 'Connect Google Drive'}
              </button>
            )}
          </div>
        </div>

        {hasValidDriveToken() && (
          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search image filename in Google Drive..."
              className="flex-1 px-3 py-2 rounded-lg border border-border-subtle bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-container"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-lg bg-inverse-surface text-white text-xs font-semibold"
            >
              Search
            </button>
          </form>
        )}

        {error && (
          <div className="p-3 rounded-lg bg-error-container text-on-error-container text-xs">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="aspect-square rounded-lg skeleton-shimmer" />
            ))}
          </div>
        ) : files.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-80 overflow-y-auto pr-1">
            {files.map((file) => (
              <button
                key={file.id}
                type="button"
                disabled={importingId === file.id}
                onClick={() => handlePickFile(file)}
                className="group text-left bg-white border border-border-subtle rounded-lg overflow-hidden hover:border-primary-container transition-colors"
              >
                <div className="aspect-square bg-surface-container-low overflow-hidden flex items-center justify-center">
                  {file.thumbnailLink ? (
                    <img
                      src={file.thumbnailLink}
                      alt={file.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <span className="material-symbols-outlined text-muted-text text-[28px]">
                      image
                    </span>
                  )}
                </div>
                <div className="p-2">
                  <p className="text-xs font-medium text-on-surface truncate">{file.name}</p>
                  <p className="text-[10px] text-primary-container font-semibold mt-0.5">
                    {importingId === file.id ? 'Importing...' : 'Select Image'}
                  </p>
                </div>
              </button>
            ))}
          </div>
        ) : hasValidDriveToken() ? (
          <p className="text-center text-sm text-muted-text py-8">
            No matching image files found in Google Drive.
          </p>
        ) : null}
      </div>
    </Modal>
  );
}
