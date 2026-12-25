'use client';

import React from "react";
import BookingContactForm from "@/modules/bookings/components/BookingContactForm";
import { useSiteSettings } from "@/store/settingsStore";
import { displayIndianPhone, telHref } from "@/shared/lib/phone";
import { Shield, FileText, UserCheck, Eye, Lock, Mail, type LucideIcon } from "lucide-react";

const SECTION_ICONS: Record<string, LucideIcon> = {
  "Information We Collect": FileText,
  "How We Use Your Information": UserCheck,
  "Information Sharing and Disclosure": Eye,
  "Data Security": Lock,
  "Your Rights": Shield,
};

/** Policy text split at its headings, with the page's icons beside the sections that have one. */
function PolicyText({ html }: { html: string }) {
  return (
    <>
      {html.split(/(?=<h2[\s>])/).map((section, index) => {
        const [, heading = "", body = section] = section.match(/^<h2[^>]*>([\s\S]*?)<\/h2>([\s\S]*)$/) || [];
        const Icon = SECTION_ICONS[heading.replace(/<[^>]+>/g, "").trim()];
        if (!heading && !body.trim()) return null;

        return (
          <div key={index} className="mb-12">
            {heading && (
              <div className={`flex items-center gap-3 ${Icon ? "mb-6" : "mb-4"}`}>
                {Icon && (
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center shrink-0">
                    <Icon className="h-6 w-6 text-orange-700" aria-hidden="true" />
                  </div>
                )}
                <h2
                  className={`${Icon ? "text-2xl" : "text-xl"} font-bold text-gray-900 font-display`}
                  dangerouslySetInnerHTML={{ __html: heading }}
                />
              </div>
            )}
            <div
              className={`page-text text-gray-700 leading-relaxed ${heading ? "" : "text-lg"}`}
              dangerouslySetInnerHTML={{ __html: body }}
            />
          </div>
        );
      })}
    </>
  );
}

export default function PrivacyPolicyClient({
  html,
  lastUpdated,
  editor,
}: {
  html: string;
  lastUpdated: string;
  /** Shown in place of the policy text by the admin's page editor. */
  editor?: React.ReactNode;
}) {
  const { phone, email, officeAddress } = useSiteSettings();

  return (
    <div className="bg-white text-gray-900 font-sans">
      {/* Section 0: Hero Banner */}
        <section className="bg-gradient-to-r from-orange-700 to-orange-800 text-white py-16 md:py-24">
          <div className="container mx-auto px-4 text-center max-w-3xl">
            <div className="flex justify-center mb-6">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center">
                <Shield className="h-10 w-10 text-white" aria-hidden="true" />
              </div>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold font-display mb-4 text-white">
              Privacy Policy
            </h1>
            <p className="text-lg sm:text-xl text-orange-50 max-w-2xl mx-auto">
              Your privacy is important to us. This policy outlines how we collect, use, and protect your information.
            </p>
            <p className="text-sm text-orange-100 mt-4">
              Last Updated: {lastUpdated}
            </p>
          </div>
        </section>

        {/* Section 1: Privacy Policy Details */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4 max-w-4xl">
            {editor ? (
              <div className="page-text mb-12 text-gray-700 leading-relaxed [&_h2]:mb-4 [&_h2]:mt-10 [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:font-display [&_h2]:text-gray-900">
                {editor}
              </div>
            ) : (
              <PolicyText html={html} />
            )}

            {/* 10. Contact Us Card */}
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-2xl p-8 border border-orange-200">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-orange-700 rounded-full flex items-center justify-center shrink-0">
                  <Mail className="h-6 w-6 text-white" aria-hidden="true" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 font-display">
                  Contact Us
                </h2>
              </div>
              <div className="text-gray-800 space-y-3">
                <p className="mb-4">
                  If you have any questions, concerns, or requests regarding this Privacy Policy or our data practices, please contact us:
                </p>
                <p>
                  <strong>Email: </strong>
                  <a className="text-orange-700 hover:text-orange-800 underline font-medium" href={`mailto:${email}`}>
                    {email}
                  </a>
                </p>
                <p>
                  <strong>Phone: </strong>
                  <a className="text-orange-700 hover:text-orange-800 underline font-medium" href={telHref(phone)}>
                    {displayIndianPhone(phone)}
                  </a>
                </p>
                <p>
                  <strong>Location: </strong>
                  {officeAddress || 'Office No 1102 P2 Kanjurmarg east, Mumbai 400042'}
                </p>
              </div>
            </div>

          </div>
        </section>

        {/* Section 2: Get In Touch */}
        <div id="contact">
          <BookingContactForm />
        </div>
    </div>
  );
}
