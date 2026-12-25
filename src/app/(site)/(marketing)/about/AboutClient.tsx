'use client';

import React from "react";
import Image from "next/image";
import BookingContactForm from "@/modules/bookings/components/BookingContactForm";
import { useBooking } from "@/components/booking/BookingContext";
import { useSiteSettings } from "@/store/settingsStore";
import { displayIndianPhone, telHref } from "@/shared/lib/phone";
import InlineText from "@/shared/ui/InlineText";
import { MAX_ABOUT_CARDS, type AboutSectionKey, type AboutSectionValue } from "@/data/aboutSections";
import { fieldProps, listProps, rowProps } from "@/lib/editable";

export interface AboutPageContent {
  hero: { title: string; subtitle: string; image: string };
  introHtml: string;
  sections: Record<AboutSectionKey, AboutSectionValue>;
  /** Both are set only by the admin's page editor. */
  editable?: boolean;
  introEditor?: React.ReactNode;
}

const icon = (children: React.ReactNode) => (
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#c2410c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

/** Used in card order, then repeated when there are more cards than icons. */
const DIFFERENCE_ICONS = [
  icon(
    <>
      <rect width="18" height="18" x="3" y="3" rx="2"/>
      <path d="m9 12 2 2 4-4"/>
    </>
  ),
  icon(
    <>
      <circle cx="12" cy="12" r="10"/>
      <polyline points="12 6 12 12 16 14"/>
    </>
  ),
  icon(
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
    </>
  ),
  icon(
    <>
      <path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/>
      <circle cx="7" cy="17" r="2"/>
      <path d="M9 17h6"/>
      <circle cx="17" cy="17" r="2"/>
    </>
  ),
];

const INTRO_CLASS =
  "page-text max-w-3xl mx-auto text-gray-700 text-lg sm:text-xl leading-relaxed [&_h2]:mb-6 [&_h2]:text-2xl sm:[&_h2]:text-3xl md:[&_h2]:text-4xl [&_h2]:font-bold [&_h2]:font-display [&_h2]:text-[#0F6EB8] [&_ul]:text-left [&_ol]:text-left";

export default function AboutClient({ hero, introHtml, sections, editable, introEditor }: AboutPageContent) {
  const { phone } = useSiteSettings();
  const { openBooking } = useBooking();
  const { mission, cars, difference, closing } = sections;
  const field = (name: string) => (editable ? `about.${name}` : undefined);
  const cardList = (key: 'cars' | 'difference') =>
    listProps(editable && sections[key].cards.length < MAX_ABOUT_CARDS, `card-${key}`);
  const cardText = (key: 'cars' | 'difference', index: number, part: 'title' | 'text') =>
    fieldProps(editable, `card-${key}.${index}.${part}`, { hint: part === 'title' ? 'Card title' : 'Short text' });

  return (
    <div className="bg-white text-gray-900 font-sans">
      {/* Section 0: Hero Banner */}
        <section className="relative h-[300px] md:h-[400px] flex items-center justify-center overflow-hidden bg-gray-900">
          <div className="absolute inset-0 z-0">
            <Image
              src={hero.image}
              alt={hero.title}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 1200px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/60" />
          </div>
          <div className="container mx-auto px-4 relative z-10 text-center text-white">
            <h1 {...fieldProps(editable, "hero.title")} className="text-4xl sm:text-5xl md:text-6xl font-bold font-display mb-4 text-white">
              {hero.title}
            </h1>
            <p {...fieldProps(editable, "hero.subtitle")} className="text-xl sm:text-2xl text-gray-100 max-w-2xl mx-auto">
              {hero.subtitle}
            </p>
          </div>
        </section>

        {/* Section 1: Welcome to CityTourCabs */}
        <section className="py-16 md:py-24 bg-white">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              {introEditor ? (
                <div className={INTRO_CLASS}>{introEditor}</div>
              ) : (
                <div className={INTRO_CLASS} dangerouslySetInnerHTML={{ __html: introHtml }} />
              )}

              <div className="flex flex-wrap gap-6 justify-center my-8">
                <Image
                  src="https://res.cloudinary.com/o0mbamog/image/upload/v1792351881/citytourcabs/assets/about-driver.jpg"
                  alt="Professional driver"
                  width={420}
                  height={288}
                  className="h-64 sm:h-72 w-full sm:w-[420px] object-cover rounded-2xl shadow-md"
                />
                <Image
                  src="https://res.cloudinary.com/o0mbamog/image/upload/v1792351877/citytourcabs/assets/about-cityscape.png"
                  alt="Mumbai cityscape"
                  width={420}
                  height={288}
                  className="h-64 sm:h-72 w-full sm:w-[420px] object-cover rounded-2xl shadow-md"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Our Mission */}
        <section className="py-16 md:py-24 bg-orange-50">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <div className="bg-[#fff7ed] p-8 sm:p-12 rounded-2xl border border-orange-100">
                {(mission.fields.badge || editable) && (
                  <span className="bg-orange-700 text-white px-8 py-3 rounded-full inline-block mb-6 text-lg sm:text-xl font-bold shadow-xs">
                    <InlineText text={mission.fields.badge} field={field("mission.badge")}  />
                  </span>
                )}
                {(mission.fields.quote || editable) && (
                  <p className="font-handwritten text-3xl sm:text-4xl text-gray-800 mb-6 font-semibold">
                    &ldquo;<InlineText text={mission.fields.quote} field={field("mission.quote")}  />&rdquo;
                  </p>
                )}
                <p className="text-gray-700 text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
                  <InlineText text={mission.fields.text} field={field("mission.text")} multiline  />
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3: Wide Range of Cars */}
        <section className="py-16 md:py-24 bg-white">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-bold font-display text-center mb-4 text-gray-900">
                <InlineText text={cars.fields.heading} field={field("cars.heading")}  />
              </h2>
              <p className="text-center text-lg text-gray-700 mb-10 max-w-3xl mx-auto">
                <InlineText text={cars.fields.intro} field={field("cars.intro")} multiline  />
              </p>

              <div {...cardList("cars")} className="flex justify-center gap-6 mb-10 flex-wrap">
                {cars.cards.map((card, index) => (
                  <div key={index} {...rowProps(editable, `card-cars.${index}`)} className="bg-[#f9fbff] border-2 border-[#e0e7ef] rounded-2xl p-6 w-[260px] text-center">
                    <div className="w-14 h-14 mx-auto mb-4 bg-[#0F6EB8] rounded-full flex items-center justify-center">
                      <svg width="32" height="32" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                        <path d="M18 32V28C18 25.7909 19.7909 24 22 24H34C36.2091 24 38 25.7909 38 28V32M22 36C23.1046 36 24 35.1046 24 34C24 32.8954 23.1046 32 22 32C20.8954 32 20 32.8954 20 34C20 35.1046 20.8954 36 22 36ZM34 36C35.1046 36 36 35.1046 36 34C36 32.8954 35.1046 32 34 32C32.8954 32 32 32.8954 32 34C32 35.1046 32.8954 36 34 36Z" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </div>
                    <div {...cardText("cars", index, "title")} className="text-lg font-bold text-[#0F6EB8] mb-2">{card.title}</div>
                    <div {...cardText("cars", index, "text")} className="text-gray-700 text-sm">{card.text}</div>
                  </div>
                ))}
              </div>

              {(cars.fields.note || editable) && (
                <div className="bg-[#eaf6ff] rounded-2xl p-6 text-center">
                  <span className="text-gray-800 text-base sm:text-lg">
                    <InlineText text={cars.fields.note} field={field("cars.note")} multiline linkClass="text-[#0F6EB8] underline font-semibold" />
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Section 4: What Sets Us Apart? */}
        <section className="py-16 md:py-24 bg-gray-50">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-3xl sm:text-4xl font-bold font-display text-center mb-3 text-gray-900">
                <InlineText text={difference.fields.heading} field={field("difference.heading")}  />
              </h2>
              <p className="text-center text-lg text-gray-700 mb-10">
                <InlineText text={difference.fields.intro} field={field("difference.intro")} multiline highlightClass="text-orange-700 font-semibold" />
              </p>

              <div {...cardList("difference")} className="grid grid-cols-1 sm:grid-cols-2 gap-6 max-w-4xl mx-auto mb-10">
                {difference.cards.map((card, index) => (
                  <div key={index} {...rowProps(editable, `card-difference.${index}`)} className="bg-white rounded-2xl p-6 shadow-sm flex items-center gap-5 border border-gray-100">
                    <div className="w-12 h-12 rounded-xl bg-[#FFE6D1] flex items-center justify-center shrink-0">
                      {DIFFERENCE_ICONS[index % DIFFERENCE_ICONS.length]}
                    </div>
                    <div>
                      <div {...cardText("difference", index, "title")} className="text-lg font-bold text-gray-900 mb-1">{card.title}</div>
                      <div {...cardText("difference", index, "text")} className="text-gray-700 text-sm">{card.text}</div>
                    </div>
                  </div>
                ))}
              </div>

              {(difference.fields.note || editable) && (
                <div className="bg-[#f9fbff] rounded-2xl p-6 text-center border-2 border-[#0F6EB8]">
                  <span className="text-gray-800 text-base sm:text-lg">
                    <InlineText text={difference.fields.note} field={field("difference.note")} multiline highlightClass="text-[#0F6EB8] underline font-semibold" />
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Section 5: Choose CityTourCabs (CTA) */}
        <section
          className="py-16 md:py-24 text-white"
          style={{ background: "linear-gradient(90deg, #0F6EB8, #0B5591)" }}
        >
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto text-center">
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold font-display mb-4 text-white">
                <InlineText text={closing.fields.heading} field={field("closing.heading")}  />
              </h2>
              <p className="font-handwritten text-2xl sm:text-3xl mb-4 font-semibold">
                <InlineText text={closing.fields.tagline} field={field("closing.tagline")}  />
              </p>
              <p className="text-lg sm:text-xl text-blue-50 mb-8">
                <InlineText text={closing.fields.text} field={field("closing.text")} multiline  />
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <button
                  type="button"
                  onClick={() => openBooking({ tripType: "City Tour" })}
                  className="bg-orange-700 hover:bg-orange-800 text-white px-8 sm:px-10 py-4 rounded-xl text-lg font-bold shadow-md transition-colors inline-block cursor-pointer"
                >
                  Book Your Ride Now
                </button>
                <a
                  href={telHref(phone)}
                  className="bg-white hover:bg-blue-50 text-[#0F6EB8] px-8 sm:px-10 py-4 rounded-xl text-lg font-bold shadow-md transition-colors inline-block"
                >
                  Call {displayIndianPhone(phone)}
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Section 6: Get In Touch */}
        <div id="contact">
          <BookingContactForm />
        </div>
    </div>
  );
}
