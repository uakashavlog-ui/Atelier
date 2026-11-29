import { Link } from 'react-router-dom';
import { useStore } from '../../store/StoreContext';
import { buildWhatsAppHref } from '../../lib/whatsapp';
import { formatPakistanPhoneDisplay } from '../../lib/phone';
import { SafeImage, WhatsAppIcon } from '../common/CommonUi';

export function Footer() {
  const { settings, brandDisplayName, setSizeGuideOpen } = useStore();
  const locationLabel = [settings.address, settings.city].filter(Boolean).join(', ');
  const whatsappLink = buildWhatsAppHref(
    settings.whatsapp_number,
    `Hello ${brandDisplayName}, I have a question about an order or size.`,
  );

  return (
    <footer className="bg-white border-t border-border-subtle mt-16 pb-20 lg:pb-0">
      <div className="max-w-7xl mx-auto px-4 lg:px-10 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
          {/* Column 1: Brand */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              {settings.logo_url ? (
                <SafeImage
                  src={settings.logo_url}
                  alt={brandDisplayName}
                  className="h-8 w-auto object-contain"
                />
              ) : (
                <span className="w-8 h-8 rounded-lg bg-primary-container text-white flex items-center justify-center font-headline-md font-bold text-sm">
                  {brandDisplayName.slice(0, 2).toUpperCase()}
                </span>
              )}
              <span className="font-headline-md font-bold text-lg text-on-surface">
                {brandDisplayName}
              </span>
            </Link>
            <p className="text-body-sm text-muted-text leading-relaxed max-w-xs">
              Contemporary Pakistani streetwear and lifestyle apparel engineered for everyday performance and modern retail clarity.
            </p>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-success/10 text-status-success text-xs font-semibold">
              <span className="material-symbols-outlined text-[15px]">verified</span>
              <span>COD Verified Nationwide</span>
            </div>
          </div>

          {/* Column 2: Shop */}
          <div>
            <h3 className="font-headline-sm text-sm font-bold text-on-surface uppercase tracking-wider mb-3.5">
              Shop
            </h3>
            <ul className="space-y-2.5 text-body-sm text-body-text">
              <li>
                <Link to="/category/mens" className="hover:text-primary-container transition-colors">
                  Men
                </Link>
              </li>
              <li>
                <Link to="/category/womens" className="hover:text-primary-container transition-colors">
                  Women
                </Link>
              </li>
              <li>
                <Link to="/category/hoodies" className="hover:text-primary-container transition-colors">
                  Hoodies
                </Link>
              </li>
              <li>
                <Link to="/category/jackets" className="hover:text-primary-container transition-colors">
                  Jackets
                </Link>
              </li>
              <li>
                <Link to="/category/shoes" className="hover:text-primary-container transition-colors">
                  Shoes
                </Link>
              </li>
              <li>
                <Link to="/category/sale" className="text-status-sale font-medium hover:opacity-80">
                  Sale Drops
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Customer */}
          <div>
            <h3 className="font-headline-sm text-sm font-bold text-on-surface uppercase tracking-wider mb-3.5">
              Customer
            </h3>
            <ul className="space-y-2.5 text-body-sm text-body-text">
              <li>
                <Link to="/cart" className="hover:text-primary-container transition-colors">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/account/wishlist" className="hover:text-primary-container transition-colors">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-primary-container transition-colors">
                  Track Order & COD
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setSizeGuideOpen(true)}
                  className="hover:text-primary-container transition-colors text-left"
                >
                  Size Assurance Guide
                </button>
              </li>
              <li>
                <Link to="/faq" className="hover:text-primary-container transition-colors">
                  FAQ & Exchange Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-primary-container transition-colors">
                  Terms & Privacy
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div>
            <h3 className="font-headline-sm text-sm font-bold text-on-surface uppercase tracking-wider mb-3.5">
              Contact
            </h3>
            <ul className="space-y-2.5 text-body-sm text-body-text">
              {whatsappLink && (
                <li>
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-on-surface hover:text-brand-whatsapp transition-colors font-medium"
                  >
                    <WhatsAppIcon className="w-4 h-4 text-brand-whatsapp shrink-0" />
                    <span>WhatsApp: {formatPakistanPhoneDisplay(settings.whatsapp_number)}</span>
                  </a>
                </li>
              )}
              {settings.phone && (
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-muted-text">call</span>
                  <a href={`tel:${settings.phone}`} className="hover:text-primary-container">
                    {settings.phone}
                  </a>
                </li>
              )}
              {settings.email && (
                <li className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px] text-muted-text">mail</span>
                  <a href={`mailto:${settings.email}`} className="hover:text-primary-container">
                    {settings.email}
                  </a>
                </li>
              )}
              {locationLabel && (
                <li className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-[16px] text-muted-text mt-0.5">
                    location_on
                  </span>
                  <span>{locationLabel}</span>
                </li>
              )}
              {(settings.instagram_url || settings.facebook_url || settings.tiktok_url) && (
                <li className="flex items-center gap-2.5 pt-2">
                {settings.instagram_url && (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-8 h-8 rounded-lg bg-surface-secondary border border-border-subtle flex items-center justify-center text-body-text hover:text-primary-container hover:border-primary-container transition-colors"
                  >
                    <span className="text-xs font-bold">IG</span>
                  </a>
                )}
                {settings.facebook_url && (
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Facebook"
                    className="w-8 h-8 rounded-lg bg-surface-secondary border border-border-subtle flex items-center justify-center text-body-text hover:text-primary-container hover:border-primary-container transition-colors"
                  >
                    <span className="text-xs font-bold">FB</span>
                  </a>
                )}
                {settings.tiktok_url && (
                  <a
                    href={settings.tiktok_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="TikTok"
                    className="w-8 h-8 rounded-lg bg-surface-secondary border border-border-subtle flex items-center justify-center text-body-text hover:text-primary-container hover:border-primary-container transition-colors"
                  >
                    <span className="text-xs font-bold">TT</span>
                  </a>
                )}
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-border-subtle bg-surface-secondary">
        <div className="max-w-7xl mx-auto px-4 lg:px-10 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-text">
          <p>© {new Date().getFullYear()} {brandDisplayName}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/about" className="hover:text-on-surface">About</Link>
            <Link to="/contact" className="hover:text-on-surface">Contact</Link>
            <Link to="/admin/login" className="hover:text-primary-container">Store Admin</Link>
            <span>Nationwide Cash on Delivery</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
