import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../store/StoreContext';
import { formatPKR } from '../lib/format';
import { buildWhatsAppHref } from '../lib/whatsapp';
import { StorefrontLayout } from '../components/storefront/StorefrontLayout';
import { WhatsAppIcon } from '../components/common/CommonUi';

export function AboutPage() {
  const { brandDisplayName, settings } = useStore();
  return (
    <StorefrontLayout>
      <div className="max-w-4xl mx-auto px-4 lg:px-10 py-10 lg:py-14 space-y-8">
        <div className="space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-primary-container">
            Our Story
          </p>
          <h1 className="font-headline-xl text-headline-xl-mobile lg:text-headline-xl text-on-surface">
            About {brandDisplayName}
          </h1>
          <p className="text-body-lg text-body-text leading-relaxed">
            {brandDisplayName} brings together a considered collection of clothing and accessories for everyday life in Pakistan.{settings.city ? ` Based in ${settings.city}, we serve customers nationwide.` : ' Browse the current collection and choose Cash on Delivery at checkout.'}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              title: 'Everyday Style',
              body: `Explore the latest clothing and accessories from ${brandDisplayName}.`,
            },
            {
              title: 'Cash on Delivery',
              body: 'Place your order online and pay when your parcel arrives.',
            },
            {
              title: 'Store Support',
              body: settings.whatsapp_number ? 'Contact the store on WhatsApp for help with products and orders.' : settings.email ? `Contact ${settings.email} for help with products and orders.` : 'Store contact details will appear here once configured.',
            },
          ].map((card) => (
            <div key={card.title} className="bg-white rounded-xl border border-border-subtle p-5 space-y-2">
              <h2 className="font-headline-sm font-bold text-base text-on-surface">{card.title}</h2>
              <p className="text-sm text-body-text leading-relaxed">{card.body}</p>
            </div>
          ))}
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function ContactPage() {
  const { settings, brandDisplayName, showToast } = useStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const waHref = buildWhatsAppHref(
    settings.whatsapp_number,
    `Assalam-o-Alaikum ${brandDisplayName}, I have an inquiry.`,
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings.email?.trim()) {
      showToast('The store contact email has not been configured yet.', 'error');
      return;
    }
    const subject = encodeURIComponent(`Message for ${brandDisplayName}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:${settings.email}?subject=${subject}&body=${body}`;
    showToast('Opening your email app to send this message.', 'info');
  };

  return (
    <StorefrontLayout>
      <div className="max-w-5xl mx-auto px-4 lg:px-10 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-5">
          <h1 className="font-headline-xl text-headline-xl-mobile lg:text-headline-xl text-on-surface">
            Contact Us
          </h1>
          <p className="text-body-md text-body-text">
            Reach our studio team for sizing help, COD courier updates, or bulk orders.
          </p>

          <div className="bg-white rounded-xl border border-border-subtle p-5 space-y-3 text-sm">
            {(settings.address || settings.city) && (
              <p className="flex items-start gap-2.5">
                <span className="material-symbols-outlined text-primary-container">location_on</span>
                <span>{[settings.address, settings.city].filter(Boolean).join(', ')}</span>
              </p>
            )}
            {settings.google_maps_link && (
              <a
                href={settings.google_maps_link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-xs font-semibold text-primary-container hover:underline"
              >
                <span className="material-symbols-outlined text-[16px]">map</span>
                Open in Maps
              </a>
            )}
            {settings.phone && (
              <p className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-primary-container">call</span>
                <a href={`tel:${settings.phone}`} className="hover:text-primary-container">{settings.phone}</a>
              </p>
            )}
            {settings.email && (
              <p className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-primary-container">mail</span>
                <a href={`mailto:${settings.email}`} className="hover:text-primary-container">{settings.email}</a>
              </p>
            )}
            {waHref && (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-brand-whatsapp text-white text-xs font-semibold mt-2"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
            )}
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-xl border border-border-subtle p-6 space-y-4"
        >
          <h2 className="font-headline-md font-bold text-lg text-on-surface">Send a Message</h2>
          <div>
            <label className="block text-xs font-semibold mb-1">Your Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Message</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-border-subtle bg-surface-secondary text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full h-11 rounded-lg bg-primary-container hover:bg-primary-hover text-white text-sm font-semibold"
          >
            Send Message
          </button>
        </form>
      </div>
    </StorefrontLayout>
  );
}

export function FaqPage() {
  const { settings } = useStore();
  const faqs = [
    {
      q: 'How does Cash on Delivery (COD) work?',
      a: 'Place your order online without paying upfront. Pay in Pakistani Rupees (PKR) directly to our rider when your parcel arrives.',
    },
    {
      q: 'What are the delivery charges and timelines?',
      a: `Orders above ${formatPKR(settings.free_shipping_min)} ship FREE. Below that, the configured flat shipping fee is ${formatPKR(settings.shipping_fee)}. Delivery times vary by destination and courier.`,
    },
    {
      q: 'How can I exchange a size?',
      a: 'Contact the store using the details on the Contact page with your order number. Support will confirm whether an exchange is available.',
    },
  ];

  return (
    <StorefrontLayout>
      <div className="max-w-3xl mx-auto px-4 py-10 lg:py-14 space-y-6">
        <h1 className="font-headline-xl text-headline-xl-mobile lg:text-headline-xl text-on-surface">
          Frequently Asked Questions
        </h1>
        <div className="space-y-3">
          {faqs.map((item) => (
            <div key={item.q} className="bg-white rounded-xl border border-border-subtle p-5 space-y-1.5">
              <h2 className="font-headline-sm font-bold text-base text-on-surface">{item.q}</h2>
              <p className="text-sm text-body-text leading-relaxed">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function TermsPage() {
  const { brandDisplayName } = useStore();
  return (
    <StorefrontLayout>
      <div className="max-w-3xl mx-auto px-4 py-10 lg:py-14 space-y-5">
        <h1 className="font-headline-xl text-headline-xl-mobile lg:text-headline-xl text-on-surface">
          Terms & Privacy Policy
        </h1>
        <div className="bg-white rounded-xl border border-border-subtle p-6 space-y-4 text-sm text-body-text leading-relaxed">
          <p>
            By placing an order with {brandDisplayName}, you agree to provide accurate Pakistani delivery coordinates and an active mobile number for courier confirmation.
          </p>
          <p>
            Your name, phone number, and address are used to process and deliver Cash on Delivery orders and to communicate about order fulfilment.
          </p>
        </div>
      </div>
    </StorefrontLayout>
  );
}

export function NotFoundPage() {
  return (
    <StorefrontLayout>
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <p className="font-display-hero text-6xl font-bold text-primary-container">404</p>
        <h1 className="font-headline-lg text-2xl font-bold text-on-surface">Page Not Found</h1>
        <p className="text-sm text-muted-text">
          The page you are looking for moved or no longer exists.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary-container text-white text-sm font-semibold"
        >
          Back to Home
        </Link>
      </div>
    </StorefrontLayout>
  );
}
