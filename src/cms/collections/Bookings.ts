import type { CollectionConfig } from 'payload'

/**
 * The dashboard and date filters match exact dates, so new and changed dates must be real YYYY-MM-DD
 * dates. An unchanged free-text date on an older lead is accepted, so the lead can still be updated.
 */
function validateTravelDate(
  value: unknown,
  { operation, previousValue, event }: { operation?: string; previousValue?: unknown; event?: string },
) {
  const text = String(value || '')
  const date = new Date(`${text}T00:00:00Z`)
  if (/^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text)) return true
  if (operation === 'update') {
    // While the form is open its previous value may not be known yet; saving checks again.
    if (event === 'onChange' && previousValue === undefined) return true
    if (text && text === previousValue) return true
  }
  return 'Enter the date as YYYY-MM-DD, for example 2027-01-15.'
}

export const Bookings: CollectionConfig = {
  slug: 'bookings',
  labels: {
    singular: 'Lead',
    plural: 'Leads & Bookings',
  },
  admin: {
    useAsTitle: 'name',
    listSearchableFields: ['name', 'phone', 'route', 'id'],
    defaultColumns: ['name', 'status', 'date', 'actions', 'route', 'phone', 'type', 'createdAt', 'id'],
    group: 'LEADS & BOOKINGS',
    pagination: {
      defaultLimit: 50,
      limits: [25, 50, 100, 200],
    },
    components: {
      beforeListTable: ['@/components/admin/leads/LeadsToolbar#LeadsToolbar'],
      afterListTable: ['@/components/admin/RecordDrawer#RecordDrawer'],
    },
  },
  access: {
    read: ({ req: { user } }) => Boolean(user) && user.collection === 'users' && ['admin','operator'].includes(user.role),
    create: ({ req: { user } }) => Boolean(user) && user.collection === 'users' && user.role === 'admin',
    update: ({ req: { user } }) => Boolean(user) && user.collection === 'users' && ['admin','operator'].includes(user.role),
    delete: ({ req: { user } }) => Boolean(user) && user.collection === 'users' && user.role === 'admin',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      label: 'Customer Name',
    },
    {
      name: 'phone',
      type: 'text',
      required: true,
      index: true,
      label: 'Phone',
      admin: {
        components: {
          Cell: '@/components/admin/cells/PhoneCell#PhoneCell',
        },
      },
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'Pending',
      options: [
        { label: 'Pending', value: 'Pending' },
        { label: 'Confirmed', value: 'Confirmed' },
        { label: 'Completed', value: 'Completed' },
        { label: 'Cancelled', value: 'Cancelled' },
      ],
      admin: {
        components: {
          Cell: '@/components/admin/cells/StatusCell#StatusCell',
        },
      },
    },
    {
      name: 'actions',
      label: 'Contact',
      type: 'ui',
      admin: {
        components: {
          Cell: '@/components/admin/cells/LeadActionsCell#LeadActionsCell',
        },
      },
    },
    {
      name: 'route',
      type: 'text',
      required: true,
      label: 'Trip',
    },
    {
      name: 'date',
      type: 'text',
      required: true,
      label: 'Travel Date',
      validate: validateTravelDate,
      admin: {
        description: 'Format: YYYY-MM-DD, for example 2027-01-15',
        components: {
          Cell: '@/components/admin/cells/TripDateCell#TripDateCell',
        },
      },
    },
    {
      name: 'pickup_time',
      type: 'text',
      label: 'Pickup Time',
    },
    {
      name: 'pickup_address',
      type: 'textarea',
      label: 'Pickup Location / Address',
    },
    {
      name: 'vehicle',
      type: 'text',
      defaultValue: 'Standard Cab / Sedan',
      label: 'Selected Car Type',
    },
    {
      name: 'passengers',
      type: 'text',
      defaultValue: '4',
      label: 'Passenger Count',
    },
    {
      name: 'special_requirements',
      type: 'textarea',
      label: 'Customer Message / Special Requirements',
    },
    {
      name: 'whatsapp',
      type: 'text',
      label: 'WhatsApp Number',
    },
    {
      name: 'type',
      label: 'Type',
      type: 'text',
      defaultValue: 'Inquiry',
      admin: {
        components: {
          Cell: '@/components/admin/cells/LeadTypeCell#LeadTypeCell',
        },
      },
    },
    {
      name: 'referrer',
      type: 'text',
      label: 'Referrer URL',
    },
    {
      name: 'id',
      type: 'text',
      defaultValue: () => 'BK-' + Math.floor(100000 + Math.random() * 900000),
      admin: {
        components: {
          Cell: '@/components/admin/cells/IdCell#IdCell',
        },
      },
    },
  ],
}
