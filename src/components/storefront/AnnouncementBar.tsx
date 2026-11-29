import { useStore } from '../../store/StoreContext';

export function AnnouncementBar() {
  const { settings } = useStore();
  if (!settings.announcement_enabled || !settings.announcement_text?.trim()) {
    return null;
  }

  const text = settings.announcement_text.trim().toUpperCase();

  return (
    <div
      className="w-full max-w-full bg-primary-container text-white h-8 flex items-center overflow-hidden border-b border-primary/20 text-[11px] font-semibold tracking-wider uppercase select-none"
      role="region"
      aria-label="Store announcements"
    >
      <div className="animate-marquee flex items-center gap-10">
        <span className="px-4">{text}</span>
        <span className="opacity-60">•</span>
        <span className="px-4">{text}</span>
        <span className="opacity-60">•</span>
        <span className="px-4">{text}</span>
        <span className="opacity-60">•</span>
        <span className="px-4">{text}</span>
      </div>
    </div>
  );
}
