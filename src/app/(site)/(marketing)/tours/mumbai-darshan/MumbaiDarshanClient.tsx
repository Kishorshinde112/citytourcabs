'use client';

import React from 'react';
import Image from 'next/image';
import { Phone, Check, Sparkles, ArrowRight } from 'lucide-react';
import { useBooking } from '@/components/booking/BookingContext';
import { useSiteSettings } from '@/store/settingsStore';
import ScrollReveal from '@/components/common/ScrollReveal';
import { fieldProps, listProps, rowProps } from '@/lib/editable';
import { DEFAULT_RATE_COLUMNS, MAX_RATE_COLUMNS, readRateCell } from '@/modules/tours/rateColumns';
import { standardTourText, type TourText } from '@/modules/tours/pageText';
import type { AttractionSpot, RateTableRow } from '@/modules/tours/types';
import { displayIndianPhone, telHref } from '@/lib/phone';

const DEFAULT_HERO_IMAGE =
  'https://res.cloudinary.com/o0mbamog/image/upload/f_auto,q_auto,w_1200/v1792352358/citytourcabs/assets/tours/mumbai-darshan.jpg';
const ORIGINAL_CMS_PHOTO = 'bd08021da8c244de8eafa9a4f86c4e2a30099151_yk3fsq4Dd4';

export interface MumbaiDarshanCmsContent {
  title?: string;
  text?: TourText;
  /** Set only by the admin's page editor. */
  editable?: boolean;
  heroImage?: string;
  subtitle?: string;
  description?: string;
  rules?: string[];
  coverageDetails?: string;
  attractionTitle?: string;
  attractions?: AttractionSpot[];
  rateColumns?: { colName: string }[];
  rates?: RateTableRow[];
  tempoTraveller13Rate?: string;
  tempoTraveller17Rate?: string;
}

export default function MumbaiDarshanClient({
  cmsContent,
}: {
  cmsContent?: MumbaiDarshanCmsContent;
} = {}) {
  const { phone } = useSiteSettings();
  const { openBooking, openEnquiry } = useBooking();
  const editable = cmsContent?.editable;
  const edit = (field: string, hint?: string, multiline?: boolean) =>
    fieldProps(editable, field, { hint, multiline });

  const text = cmsContent?.text || standardTourText('mumbai-darshan', cmsContent?.title?.trim() || 'Mumbai Darshan');
  // The tour's original CMS photo was never used on this page; a photo chosen later is.
  const heroImage =
    cmsContent?.heroImage && !cmsContent.heroImage.includes(ORIGINAL_CMS_PHOTO)
      ? cmsContent.heroImage
      : DEFAULT_HERO_IMAGE;
  const subtitle =
    cmsContent?.subtitle?.trim() ||
    'Discover Mumbai iconic landmarks with expert local driver-guides!';
  const introDescription =
    cmsContent?.description?.trim() ||
    "Explore Mumbai's iconic landmarks with expert drivers who know every historic corner, scenic seaside view, and hidden culinary gem.";
  const rulesList = cmsContent?.rules || [];
  const attractions = cmsContent?.attractions || [];
  const rates = cmsContent?.rates || [];
  const coverageDetails = cmsContent?.coverageDetails?.trim();
  const columnNames = (cmsContent?.rateColumns || []).map((c) => c.colName).slice(0, MAX_RATE_COLUMNS);
  const columns = columnNames.length > 0 ? columnNames : DEFAULT_RATE_COLUMNS;
  const travellers = [
    { name: '13 Seater A/C Traveller', field: 'tempoTraveller13Rate', rate: cmsContent?.tempoTraveller13Rate },
    { name: '17 Seater A/C Traveller', field: 'tempoTraveller17Rate', rate: cmsContent?.tempoTraveller17Rate },
  ].filter((t) => t.rate || editable);
  const highlightsTitle =
    cmsContent?.attractionTitle?.trim() || 'Tour Highlights points to visit';

  const handleOpenBookModal = (extra = {}) => {
    openBooking({
      dropCity: 'Mumbai Darshan',
      tripType: 'Mumbai Darshan Tour',
      ...extra,
    });
  };

  const scrollToRateCard = () => {
    const el = document.getElementById('rate-card');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-white text-gray-900 font-sans relative selection:bg-blue-100 selection:text-blue-900">
      <div>
        {/* ================= HERO BANNER ================= */}
        <section className="relative bg-black text-white py-16 sm:py-20 overflow-hidden border-b border-gray-200">
          <div className="absolute inset-0 bg-black/60 z-10" />
          <Image
            alt="Mumbai Darshan Sightseeing Cab Tour"
            className="object-cover opacity-45"
            fill
            priority
            fetchPriority="high"
            loading="eager"
            sizes="(max-width: 750px) 640px, 1024px"
            src={heroImage}
          />
          <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
            <h1 {...edit('text.heading')} className="text-4xl sm:text-5xl font-extrabold font-display tracking-tight text-white">
              {text.heading}
            </h1>
            <p {...edit('subtitle')} className="text-lg sm:text-xl text-gray-100 max-w-2xl mx-auto font-medium">
              {subtitle}
            </p>
            <div className="pt-3 flex flex-wrap justify-center items-center gap-3">
              <button
                type="button"
                onClick={scrollToRateCard}
                className="px-6 py-2.5 rounded-xl bg-[#0F6EB8] hover:bg-[#0B5591] text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-blue-500/20 transition flex items-center gap-1.5 cursor-pointer"
              >
                <span>View Rate Card</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => openEnquiry()}
                className="px-6 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/40 text-xs sm:text-sm font-bold transition flex items-center gap-1.5 cursor-pointer shadow backdrop-blur-sm"
              >
                <span>Submit Enquiry (Get Discount)</span>
              </button>
              <a
                href={telHref(phone)}
                className="px-5 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 text-xs sm:text-sm font-bold transition flex items-center gap-1.5 shadow backdrop-blur-sm"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                <span>Call Desk</span>
              </a>
            </div>
          </div>
        </section>

        {/* ================= 2-COLUMN MAIN SECTION ================= */}
        <section className="py-12 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-10 items-start">

              {/* ================= LEFT COLUMN ================= */}
              <div className="min-w-0 lg:col-span-7 space-y-8">
                <ScrollReveal>
                  {/* 1. Tagline */}
                  <div>
                    <h2 {...edit('text.guideMessage')} className="text-lg font-bold text-emerald-700 flex items-center gap-2">
                      {text.guideMessage}
                    </h2>
                    <p {...edit('description', undefined, true)} className="text-sm text-gray-700 mt-2 leading-relaxed whitespace-pre-line">
                      {introDescription}
                    </p>
                    <div className="border-b border-dashed border-gray-300 my-6" />
                  </div>

                  {/* 2. Rules To be Noted */}
                  <div>
                    <h2 {...edit('text.rulesHeading')} className="text-xl font-bold font-display text-gray-900 mb-4">
                      {text.rulesHeading}
                    </h2>
                    <div {...listProps(editable, 'rule')} className="space-y-3">
                      {rulesList.map((rule, idx) => (
                        <div
                          key={idx}
                          {...rowProps(editable, `rule.${idx}`)}
                          className="flex items-start gap-2.5 text-xs sm:text-sm text-gray-700 leading-relaxed"
                        >
                          <Check className="w-4 h-4 text-orange-700 shrink-0 mt-0.5" aria-hidden="true" />
                          <span {...edit(`rule.${idx}`, 'Write the rule')} className={idx === 0 ? 'text-red-700 font-medium' : 'text-gray-700'}>
                            {rule}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="border-b border-dashed border-gray-300 my-6" />
                  </div>

                  {/* 3. Tour Highlights points to visit */}
                  <div>
                    <h2 {...edit('attractionTitle')} className="text-xl font-bold font-display text-gray-900 mb-4">
                      {highlightsTitle}
                    </h2>
                    <div {...listProps(editable, 'place')} className="bg-white border border-slate-200 rounded-2xl px-5 py-1.5 shadow-xs divide-y divide-slate-100">
                      {attractions.map((spot, idx) => (
                        <div key={idx} {...rowProps(editable, `place.${idx}`)} className="flex items-start gap-3.5 py-3.5">
                          <span
                            className="w-7 h-7 rounded-full bg-blue-50 text-[#0F6EB8] text-[13px] font-bold inline-flex items-center justify-center shrink-0 mt-0.5"
                            aria-hidden="true"
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="font-bold text-slate-900 text-[15px] leading-snug">
                              <span {...edit(`place.${idx}.emoji`, '📍')} aria-hidden="true">{spot.emoji || '📍'} </span>
                              {editable ? <span {...edit(`place.${idx}.name`, 'Place name')}>{spot.name}</span> : spot.name}
                            </div>
                            <p {...edit(`place.${idx}.desc`, 'Short description')} className="text-sm text-slate-600 mt-0.5 leading-relaxed">
                              {spot.desc}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </ScrollReveal>
              </div>

              {/* ================= RIGHT COLUMN: STICKY SIDEBAR ================= */}
              <div className="min-w-0 lg:col-span-5 space-y-6 lg:sticky lg:top-24">
                <ScrollReveal delay={0.1}>
                  <div className="space-y-6">
                    {/* 1. Rate Card Table */}
                    <div
                      id="rate-card"
                      className="scroll-mt-24 bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm"
                    >
                      <div className="bg-[#0F6EB8] text-white p-4 font-black text-base flex items-center justify-between">
                        <span {...edit('text.rateHeading')}>{text.rateHeading}</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left border-collapse">
                          <thead>
                            <tr className="bg-blue-50/80 text-gray-800 text-[11px] font-extrabold border-t border-blue-200">
                              <th className="px-2 py-3 sm:px-3 border-r border-gray-200">Vehicle</th>
                              {columns.map((name, idx) => (
                                <th
                                  key={idx}
                                  {...edit(`column.${idx}`, 'Package')}
                                  className={`px-2 py-3 sm:px-3 text-center ${idx < columns.length - 1 ? 'border-r border-gray-200' : ''}`}
                                >
                                  {name}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody {...listProps(editable, 'rate')} className="divide-y divide-gray-200 text-gray-700 font-medium">
                            {rates.map((row, idx) => (
                              <tr key={idx} {...rowProps(editable, `rate.${idx}`)} className="hover:bg-blue-50/40 transition">
                                <td {...edit(`rate.${idx}.vehicle`, 'Vehicle')} className="px-2 py-3 sm:px-3 font-bold border-r border-gray-200 text-gray-900">
                                  {row.vehicle}
                                </td>
                                {columns.map((_, col) => (
                                  <td
                                    key={col}
                                    {...edit(`rate.${idx}.${col}`, '-', true)}
                                    className={`px-2 py-3 sm:px-3 text-center whitespace-pre-line ${
                                      col < columns.length - 1 ? 'border-r border-gray-200' : 'text-[11px] text-gray-600'
                                    }`}
                                  >
                                    {readRateCell(row, columns.length, col).replace(/\s*\|\s*/g, '\n') || '-'}
                                  </td>
                                ))}
                              </tr>
                            ))}
                            {travellers.map(({ name, field, rate }) => (
                              <tr key={name} className="bg-gray-50/70">
                                <td className="px-2 py-3 sm:px-3 font-bold border-r border-gray-200 text-gray-900">{name}</td>
                                <td colSpan={columns.length} className="px-2 py-3 sm:px-3 text-center font-semibold text-gray-700">
                                  {editable ? <span {...edit('text.travellerNote')}>{text.travellerNote}</span> : text.travellerNote}{' '}
                                  <span {...edit(field, 'No price: hidden')} className="text-gray-900 font-bold">{rate}</span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    {/* 2. Package Coverage Details Card */}
                    {(coverageDetails || editable) && (
                      <div className="bg-white rounded-2xl border border-gray-200 p-5 text-xs sm:text-sm text-gray-700 space-y-2 leading-relaxed shadow-sm">
                        <div {...edit('text.coverageHeading')} className="font-bold text-gray-900 text-sm mb-1">{text.coverageHeading}</div>
                        <p {...edit('coverageDetails', 'What each package covers', true)} className="font-bold text-gray-800 whitespace-pre-line">{coverageDetails}</p>
                      </div>
                    )}

                    {/* 3. Quick Booking Card */}
                    <div className="bg-[#fff7ed]/50 rounded-2xl border-2 border-orange-400 p-6 space-y-4 shadow-sm">
                      <h2 className="text-lg font-black text-gray-900 flex items-center justify-between">
                        <span {...edit('text.bookingHeading')}>{text.bookingHeading}</span>
                        <span className="text-xs bg-orange-700 text-white px-2 py-0.5 rounded font-extrabold">
                          Instant
                        </span>
                      </h2>
                      <p {...edit('text.bookingText')} className="text-xs text-gray-600">
                        {text.bookingText}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleOpenBookModal({ dropCity: 'Mumbai Darshan' })}
                        className="w-full py-3.5 rounded-xl bg-orange-700 hover:bg-orange-800 text-white font-black text-base shadow-lg shadow-orange-500/20 transition cursor-pointer"
                      >
                        Book Now
                      </button>
                      <button
                        type="button"
                        onClick={() => openEnquiry()}
                        className="w-full py-3 rounded-xl bg-white hover:bg-orange-50 text-orange-700 border border-orange-300 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-orange-700" aria-hidden="true" />
                        <span>Submit Enquiry Now</span>
                      </button>
                      <div className="pt-2 text-xs text-gray-700 flex items-center justify-between border-t border-orange-200/70">
                        <span>Or call us directly:</span>
                        <a
                          href={telHref(phone)}
                          className="font-bold text-[#0F6EB8] hover:underline flex items-center gap-1"
                        >
                          <Phone className="w-3.5 h-3.5 text-[#0F6EB8]" aria-hidden="true" />
                          <span>{displayIndianPhone(phone)}</span>
                        </a>
                      </div>
                    </div>
                  </div>
                </ScrollReveal>
              </div>

            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
