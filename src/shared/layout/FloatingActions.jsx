'use client';

import React from 'react';
import { Phone, MessageCircle } from 'lucide-react';
import { useSiteSettings } from '@/store/settingsStore';
import { telHref, whatsappNumber } from '@/shared/lib/phone';

export default function FloatingActions({ onOpenBookModal = () => {}, onOpenEnquiryModal = () => {} }) {
  const { phone, whatsapp } = useSiteSettings();

  const handleEnquiryClick = () => {
    if (typeof onOpenEnquiryModal === 'function') {
      onOpenEnquiryModal();
    } else if (typeof onOpenBookModal === 'function') {
      onOpenBookModal();
    }
  };

  const [isSideHovered, setIsSideHovered] = React.useState(false);

  return (
    <>
      {/* 1. Right Edge Inquire Now Side Tab; phones use the bottom bar, where this would cover content */}
      <div
        className="hidden sm:block fixed right-0 top-1/2 -translate-y-1/2 z-50"
        onMouseEnter={() => setIsSideHovered(true)}
        onMouseLeave={() => setIsSideHovered(false)}
      >
        <button
          type="button"
          aria-label="Inquire Now - Get Instant Quote"
          onClick={handleEnquiryClick}
          className={`bg-orange-700 hover:bg-orange-800 text-white shadow-lg cursor-pointer transition-all duration-300 ease-in-out rounded-l-lg text-left ${
            isSideHovered ? 'w-56' : 'w-12'
          }`}
        >
          <div className="flex items-center h-full">
            <div
              className={`flex items-center justify-center transition-opacity duration-300 ${
                isSideHovered ? 'opacity-0 w-0 h-0 overflow-hidden' : 'opacity-100 w-12 h-40'
              }`}
            >
              <div className="flex items-center gap-2 -rotate-90 whitespace-nowrap">
                <Phone className="h-4 w-4 rotate-90" aria-hidden="true" />
                <span className="text-sm tracking-wide font-medium">Inquire Now</span>
              </div>
            </div>
            <div
              className={`transition-opacity duration-300 ${
                isSideHovered ? 'opacity-100 w-56 px-5 py-4' : 'opacity-0 w-0 h-0 overflow-hidden'
              }`}
            >
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 flex-shrink-0" aria-hidden="true" />
                <div>
                  <p className="text-sm whitespace-nowrap font-bold">Inquire Now</p>
                  <p className="text-xs whitespace-nowrap text-orange-100">Get Instant Quote</p>
                </div>
              </div>
            </div>
          </div>
        </button>
      </div>

      {/* 2. Floating WhatsApp Button (Bottom Right) */}
      <a
        href={`https://wa.me/${whatsappNumber(whatsapp || phone)}?text=${encodeURIComponent('Hi, I would like to inquire about your tour packages.')}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 bg-emerald-700 hover:bg-emerald-800 text-white rounded-full p-4 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-110 group cursor-pointer hidden sm:flex items-center justify-center"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle className="h-7 w-7" aria-hidden="true" />
        <span className="absolute right-full mr-3 top-1/2 -translate-y-1/2 bg-gray-900 text-white text-sm px-3 py-2 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md">
          Chat with us on WhatsApp
        </span>
      </a>

      {/* Mobile Sticky Bottom Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 sm:hidden bg-white/95 backdrop-blur-md border-t border-gray-200 p-2.5 px-3 flex items-center gap-2 shadow-2xl">
        <a
          href={telHref(phone)}
          className="flex-1 py-2.5 px-2 rounded-md bg-[#0F6EB8] hover:bg-[#0B5591] text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs"
        >
          <Phone className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Call Us</span>
        </a>

        <a
          href={`https://wa.me/${whatsappNumber(whatsapp || phone)}?text=Hi%20CityTourCabs,%20I%20want%20to%20book%20a%20cab.`}
          target="_blank"
          rel="noreferrer"
          className="flex-1 py-2.5 px-2 rounded-md bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs"
        >
          <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={() => onOpenBookModal()}
          className="py-2.5 px-4 rounded-md bg-orange-700 hover:bg-orange-800 text-white font-bold text-xs shadow-xs flex items-center justify-center cursor-pointer"
        >
          Book
        </button>
      </div>
    </>
  );
}
