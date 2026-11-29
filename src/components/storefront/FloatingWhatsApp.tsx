import { useStore } from '../../store/StoreContext';
import { buildWhatsAppHref } from '../../lib/whatsapp';
import { WhatsAppIcon } from '../common/CommonUi';

export function FloatingWhatsApp() {
  const { settings, brandDisplayName } = useStore();
  const href = buildWhatsAppHref(
    settings.whatsapp_number,
    `Assalam-o-Alaikum ${brandDisplayName}! I would like assistance with sizing or placing a Cash on Delivery order.`,
  );

  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      title="Order or Chat on WhatsApp"
      className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-40 inline-flex items-center gap-2 px-3.5 py-3 lg:px-4 rounded-full bg-brand-whatsapp text-white font-semibold text-sm shadow-lg hover:shadow-xl hover:scale-105 transition-all"
    >
      <WhatsAppIcon className="w-5 h-5" />
      <span className="hidden sm:inline">WhatsApp Order</span>
    </a>
  );
}
