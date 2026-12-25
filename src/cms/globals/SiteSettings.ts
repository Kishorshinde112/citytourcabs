import { isCmsAdmin } from '@/cms/access';
import { CACHE_TAGS, triggerRevalidation } from '@/cms/hooks/revalidate';
import type { GlobalConfig } from 'payload';

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Settings',
  admin: {
    group: 'SETTINGS',
  },
  access: { read: () => true, update: isCmsAdmin },
  hooks: {
    afterChange: [
      ({ doc }) => {
        triggerRevalidation(undefined, [CACHE_TAGS.settings]);
        return doc;
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Business & Contact',
          fields: [
            { name: 'businessName', type: 'text', label: 'Business Name' },
            { name: 'phone', type: 'text', label: 'Primary Phone' },
            { name: 'helpPhone', type: 'text', label: 'Help / Alternate Phone' },
            { name: 'email', type: 'text', label: 'Email Address' },
            { name: 'whatsapp', type: 'text', label: 'WhatsApp Number' },
            { name: 'logo', type: 'upload', relationTo: 'media' },
            {
              name: 'officeAddress',
              type: 'text',
              label: 'Office Address',
              defaultValue: 'Office No 1102 P2 Kanjurmarg east, Mumbai 400042',
            },
            {
              name: 'workingHours',
              type: 'text',
              label: 'Working Hours',
              defaultValue: '24/7 Available (Open All 365 Days)',
            },
          ],
        },
        {
          label: 'Announcement & Popup',
          fields: [
            {
              name: 'announcement',
              type: 'group',
              label: 'Announcement Bar',
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Show Announcement Bar',
                  defaultValue: true,
                },
                {
                  name: 'text',
                  type: 'text',
                  label: 'Announcement Text',
                  defaultValue: 'Available 24/7 for your convenience',
                },
              ],
            },
            {
              name: 'promoPopup',
              type: 'group',
              label: 'Promotional Enquiry Popup',
              fields: [
                {
                  name: 'enabled',
                  type: 'checkbox',
                  label: 'Enable Timed Popup',
                  defaultValue: true,
                },
                {
                  name: 'delaySeconds',
                  type: 'number',
                  label: 'Delay (seconds)',
                  defaultValue: 15,
                  min: 1,
                  max: 120,
                },
                {
                  name: 'headline',
                  type: 'text',
                  label: 'Headline',
                  defaultValue: 'Get a 5% to 10% discount and a free tour itinerary on your first ride!',
                },
                {
                  name: 'subtext',
                  type: 'text',
                  label: 'Subtext',
                  defaultValue: 'Submit your Enquiry Now!',
                },
                {
                  name: 'discountBadge',
                  type: 'text',
                  label: 'Discount Badge',
                  admin: { description: 'Optional. Leave empty to show no badge.' },
                },
                {
                  name: 'couponCode',
                  type: 'text',
                  label: 'Coupon Code',
                  admin: { description: 'Optional. Leave empty to show no code.' },
                },
              ],
            },
          ],
        },
        {
          label: 'Website Footer',
          fields: [
            {
              name: 'footer',
              type: 'group',
              label: 'Footer Content',
              fields: [
                {
                  name: 'bio',
                  type: 'textarea',
                  label: 'Footer Bio',
                  defaultValue:
                    "City Tour Cabs is Mumbai's trusted cab service. Clean sanitized cabs, experienced polite chauffeurs, and transparent flat pricing for Mumbai Darshan and outstation trips.",
                },
                {
                  name: 'copyright',
                  type: 'text',
                  label: 'Copyright Text',
                  defaultValue: '© 2026 City Tour Cabs. All rights reserved.',
                },
                { name: 'facebookUrl', type: 'text', label: 'Facebook URL' },
                { name: 'instagramUrl', type: 'text', label: 'Instagram URL' },
              ],
            },
          ],
        },
        {
          label: 'Lead Notifications',
          fields: [
            {
              name: 'chatbotWebhookUrl',
              type: 'text',
              label: 'Chatbot Webhook URL',
              access: { read: isCmsAdmin, update: isCmsAdmin },
            },
            {
              name: 'notificationsEnabled',
              type: 'checkbox',
              label: 'Enable Booking & Enquiry Notifications',
              defaultValue: true,
              access: { read: isCmsAdmin, update: isCmsAdmin },
              admin: {
                description: 'When enabled, new bookings and enquiries are sent to the webhook URLs below.',
              },
            },
            {
              name: 'bookingWebhookUrl',
              type: 'text',
              label: 'Booking Notification Webhook URL',
              access: { read: isCmsAdmin, update: isCmsAdmin },
              admin: {
                description: 'n8n webhook for booking requests. Falls back to N8N_INTERNAL_URL when empty.',
              },
            },
            {
              name: 'enquiryWebhookUrl',
              type: 'text',
              label: 'Enquiry Notification Webhook URL',
              access: { read: isCmsAdmin, update: isCmsAdmin },
              admin: {
                description: 'n8n webhook for quick enquiries. Falls back to N8N_INTERNAL_URL when empty.',
              },
            },
          ],
        },
      ],
    },
    { name: 'siteName', type: 'text', admin: { hidden: true } },
    { name: 'supportPhone', type: 'text', admin: { hidden: true } },
    { name: 'supportEmail', type: 'text', admin: { hidden: true } },
    { name: 'whatsappNumber', type: 'text', admin: { hidden: true } },
  ],
};
