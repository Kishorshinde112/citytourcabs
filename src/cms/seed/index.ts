import { getPayload } from 'payload'
import config from '@/payload.config'
import { FLEET_DATA } from '@/data/fleetData'
import { TESTIMONIALS_DATA } from '@/data/testimonialsData'
import { FAQ_DATA } from '@/data/faqData'
import { GALLERY_DATA } from '@/data/routesData'
import { TOUR_CONTENT } from '@/modules/tours/content'

/** Wraps plain text in the rich text structure the CMS stores. */
function toRichText(text: string) {
  return {
    root: {
      type: 'root',
      format: '',
      indent: 0,
      version: 1,
      direction: 'ltr',
      children: [
        {
          type: 'paragraph',
          format: '',
          indent: 0,
          version: 1,
          direction: 'ltr',
          textFormat: 0,
          children: [{ type: 'text', text, detail: 0, format: 0, mode: 'normal', style: '', version: 1 }],
        },
      ],
    },
  }
}

async function seed() {
  const databaseUri = process.env.DATABASE_URI || ''
  const targetsRemotePostgres = /^postgres(ql)?:\/\//i.test(databaseUri)
  const requiresConfirmation =
    process.env.NODE_ENV === 'production' || targetsRemotePostgres

  // Guardrail: seeding is destructive to existing CMS content and must never
  // run against production or a remote database by accident.
  if (requiresConfirmation && process.env.CONFIRM_SEED !== 'YES') {
    throw new Error(
      'Refusing to seed a production or remote database. ' +
        'Set CONFIRM_SEED=YES only after verifying DATABASE_URI points to the intended target.',
    )
  }

  console.log('🌱 Starting comprehensive Payload CMS database seed...')
  const payload = await getPayload({ config })

  // 1. Seed Admin User
  const existingUsers = await payload.find({
    collection: 'users',
    limit: 1,
  })

  if (existingUsers.totalDocs === 0) {
    const email = (process.env.SEED_ADMIN_EMAIL || '').trim()
    const password = process.env.SEED_ADMIN_PASSWORD

    if (!email || !email.includes('@')) {
      throw new Error(
        'Refusing to create the initial admin: set SEED_ADMIN_EMAIL to a valid admin email address.',
      )
    }

    if (!password || password.length < 12) {
      throw new Error(
        'Refusing to create the initial admin: set SEED_ADMIN_PASSWORD to at least 12 characters.',
      )
    }

    console.log('Creating initial admin user from SEED_ADMIN_EMAIL...')
    await payload.create({
      collection: 'users',
      data: {
        name: 'Administrator',
        email,
        password,
        role: 'admin',
      },
    })
    console.log('✅ Admin user created successfully.')
  } else {
    console.log('ℹ️ Admin user already exists.')
  }

  // 2. Seed Tours
  const existingTours = await payload.find({
    collection: 'tours',
    limit: 1,
  })

  if (existingTours.totalDocs === 0) {
    console.log('Seeding tour packages from tourContent.json...')
    for (const [slug, tour] of Object.entries(TOUR_CONTENT)) {
      const { title, startingPrice, ...details } = tour
      await payload.create({
        collection: 'tours',
        data: {
          title,
          slug,
          startingPrice,
          displayOrder: Object.keys(TOUR_CONTENT).indexOf(slug) + 1,
          layout: [
            {
              blockType: 'tourDetails',
              tourName: title,
              ...details,
            },
          ],
        } as any,
      })
      console.log(`  + Seeded tour: ${tour.title} (/${slug})`)
    }
    console.log('✅ Tours seeded successfully.')
  } else {
    console.log('ℹ️ Tours already present.')
  }

  // 3. Seed Fleet Vehicles
  const existingFleet = await payload.find({
    collection: 'fleet',
    limit: 1,
  })

  if (existingFleet.totalDocs === 0) {
    console.log('Seeding fleet vehicles from FLEET_DATA...')
    for (const car of FLEET_DATA) {
      await payload.create({
        collection: 'fleet',
        data: {
          name: car.name,
          category: car.category as any,
          tag: car.tag,
          seats: car.seats,
          configuration: car.configuration,
          bootSpace: car.bootSpace,
          luggage: car.luggage,
          acType: car.acType,
          fuelType: car.fuelType,
          ratePerKm: car.ratePerKm,
          localFullDay: car.localFullDay,
          imageUrl: car.image,
          bestFor: car.bestFor,
          features: car.features.join('\n'),
        } as any,
      })
      console.log(`  + Seeded fleet: ${car.name}`)
    }
    console.log('✅ Fleet vehicles seeded successfully.')
  } else {
    console.log('ℹ️ Fleet already present.')
  }

  // 4. Seed Pages (Home, About Us, Privacy Policy)
  const existingPages = await payload.find({
    collection: 'pages',
    limit: 1,
  })

  if (existingPages.totalDocs === 0) {
    console.log('Seeding standard website pages (Home, About Us, Privacy Policy)...')
    
    // Home Page
    await payload.create({
      collection: 'pages',
      data: {
        title: 'Home',
        slug: 'home',
        hero: {
          title: 'Explore Mumbai & Beyond in Comfort',
          subtitle: 'Sanitized Cabs • Local Driver-Guides • Transparent Flat Rates',
          badge: "Mumbai's #1 Rated Cab Service",
        },
        slides: [
          {
            image: 'https://res.cloudinary.com/o0mbamog/image/upload/v1792351883/citytourcabs/assets/bd08021da8c244de8eafa9a4f86c4e2a30099151-CaKyNwZu.jpg',
            subtitle: 'Discover the City of Dreams',
            title: 'Mumbai Sightseeing Tours',
            description: 'Explore Mumbai\'s iconic landmarks with our expert drivers who know every corner, every story, and every hidden gem of the city.',
            link: '/mumbai-darshan',
            buttonText: 'Explore Mumbai Tours',
          },
          {
            image: 'https://res.cloudinary.com/o0mbamog/image/upload/v1792351857/citytourcabs/assets/0b74c7f86c8df43750abbbe95621c390702852bc-C6i9-JQP.jpg',
            subtitle: 'Escape to the Hills',
            title: 'Lonavala Weekend Getaway',
            description: 'Experience the scenic beauty of Lonavala with our comfortable cabs and knowledgeable drivers who will make your hill station trip unforgettable.',
            link: '/lonavala-trip',
            buttonText: 'Book Lonavala Trip',
          },
          {
            image: 'https://images.unsplash.com/photo-1629640890590-7836d69c5237?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxTaGlyZGklMjB0ZW1wbGUlMjBJbmRpYXxlbnwxfHx8fDE3NjEzNzg4MTd8MA&ixlib=rb-4.1.0&q=80&w=1080',
            subtitle: 'Seek Blessings & Peace',
            title: 'Shirdi Spiritual Journey',
            description: 'Visit the holy town of Shirdi with our reliable cab service and experienced drivers who ensure a comfortable and peaceful pilgrimage journey.',
            link: '/shirdi-tour',
            buttonText: 'Book Shirdi Tour',
          },
        ],
        meta: {
          title: 'City Tour Cabs - Top Rated Private Mumbai Sightseeing & Outstation Cabs',
          description: 'Book private chauffeur cabs in Mumbai for South Mumbai Darshan, Lonavala, Shirdi, Mahabaleshwar, and airport transfers. Best rates guaranteed.',
        },
      } as any,
    })
    console.log('  + Seeded Page: Home (/home)')

    // About Us Page
    await payload.create({
      collection: 'pages',
      data: {
        title: 'About Us',
        slug: 'about',
        hero: {
          title: 'About Us',
          subtitle: 'Your trusted local cab partner in Mumbai',
          backgroundImage: 'https://res.cloudinary.com/o0mbamog/image/upload/v1792351872/citytourcabs/assets/about-banner.jpg',
        },
        aboutContent: {
          welcomeTitle: 'Welcome to CityTourCabs',
          welcomeDescription: 'We make city travel easy, affordable, and comfortable with fast doorstep pickup and drop, reliable service, and friendly professional drivers who truly care about your experience.',
          driverImage: 'https://res.cloudinary.com/o0mbamog/image/upload/v1792351881/citytourcabs/assets/about-driver.jpg',
          statsYears: '12+',
          statsCustomers: '50,000+',
          statsCabs: '45+',
          statsCities: '25+',
          missionTitle: 'Our Mission & Promise',
          missionDescription: 'To deliver safe, sanitized, punctual, and transparent cab services across Mumbai, Maharashtra, and beyond. Every journey is backed by 24/7 dedicated support and experienced driver-guides.',
          fleetDescription: 'From economical sedans for city errands to premium SUVs and tempo travellers for family vacations and pilgrimage tours, our fleet is rigorously inspected and sanitized before every single trip.',
        },
        meta: {
          title: 'About City Tour Cabs - Mumbai Trusted Cab Service',
          description: 'Learn about City Tour Cabs, our 12+ years of passenger experience, clean sanitized fleet, and local driver-guides.',
        },
      } as any,
    })
    console.log('  + Seeded Page: About Us (/about)')

    // Privacy and Terms start with the website's built-in text until an admin edits them.
    await payload.create({
      collection: 'pages',
      data: {
        title: 'Privacy Policy',
        slug: 'privacy-policy',
      } as any,
    })
    console.log('  + Seeded Page: Privacy Policy (/privacy-policy)')

    await payload.create({
      collection: 'pages',
      data: { title: 'Terms & Conditions / Cancellation Policy', slug: 'terms' } as any,
    })
    console.log('  + Seeded Page: Terms (/terms)')
    console.log('✅ Pages seeded successfully.')
  } else {
    console.log('ℹ️ Pages already present.')
  }

  // 5. Seed Testimonials
  const existingTestimonials = await payload.find({
    collection: 'testimonials',
    limit: 1,
  })

  if (existingTestimonials.totalDocs === 0) {
    console.log('Seeding customer reviews from TESTIMONIALS_DATA...')
    for (let i = 0; i < TESTIMONIALS_DATA.length; i++) {
      const item = TESTIMONIALS_DATA[i]
      await payload.create({
        collection: 'testimonials',
        data: {
          name: item.name,
          location: item.location,
          rating: String(item.rating) as any,
          text: item.text,
          trip: item.trip,
          date: item.date,
          avatar: item.avatar,
        } as any,
      })
      console.log(`  + Seeded testimonial from: ${item.name}`)
    }
    console.log('✅ Testimonials seeded successfully.')
  } else {
    console.log('ℹ️ Testimonials already present.')
  }

  // 6. Seed FAQs
  const existingFaqs = await payload.find({
    collection: 'faqs',
    limit: 1,
  })

  if (existingFaqs.totalDocs === 0) {
    console.log('Seeding FAQs from FAQ_DATA...')
    for (let i = 0; i < FAQ_DATA.length; i++) {
      const item = FAQ_DATA[i]
      await payload.create({
        collection: 'faqs',
        data: {
          question: item.question,
          answer: toRichText(item.answer),
        } as any,
      })
      console.log(`  + Seeded FAQ: ${item.question.slice(0, 40)}...`)
    }
    console.log('✅ FAQs seeded successfully.')
  } else {
    console.log('ℹ️ FAQs already present.')
  }

  // 7. Seed Gallery
  const existingGallery = await payload.find({
    collection: 'gallery',
    limit: 1,
  })

  if (existingGallery.totalDocs === 0) {
    console.log('Seeding gallery photos from GALLERY_DATA...')
    for (let i = 0; i < GALLERY_DATA.length; i++) {
      const item = GALLERY_DATA[i]
      await payload.create({
        collection: 'gallery',
        data: {
          title: item.title,
          imageUrl: item.image,
          category: item.category,
        } as any,
      })
      console.log(`  + Seeded gallery image: ${item.title}`)
    }
    console.log('✅ Gallery images seeded successfully.')
  } else {
    console.log('ℹ️ Gallery already present.')
  }

  // 8. Seed / Update Global SiteSettings
  console.log('Updating Global Site Settings with full branding & announcements...')
  await payload.updateGlobal({
    slug: 'site-settings',
    data: {
      businessName: 'City Tour Cabs',
      phone: '7021001921',
      helpPhone: '9967672660',
      email: 'citytourcabs1@gmail.com',
      whatsapp: '917021001921',
      officeAddress: 'Office No 1102 P2 Kanjurmarg east, Mumbai 400042',
      workingHours: '24/7 Available (Open All 365 Days)',
      announcement: {
        enabled: true,
        text: 'Available 24/7 for your convenience • 100% Sanitized Cabs with Expert Local Drivers',
      },
      promoPopup: {
        enabled: true,
        delaySeconds: 5,
        headline: 'Special Tour Offer!',
        subtext: 'Get Flat 15% OFF on advance bookings for Mumbai Sightseeing and Outstation Tours.',
        discountBadge: 'FLAT 15% OFF',
        couponCode: 'CITY15',
      },
      footer: {
        bio: 'City Tour Cabs is Mumbai\'s trusted cab service. Clean sanitized cabs, experienced polite chauffeurs, and transparent flat pricing for Mumbai Darshan and outstation trips.',
        copyright: '© 2026 City Tour Cabs. All rights reserved. Designed for hassle-free travel.',
        facebookUrl: 'https://facebook.com',
        instagramUrl: 'https://instagram.com',
      },
      chatbotWebhookUrl: '',
    },
  })
  console.log('✅ Global Site Settings updated successfully.')

  console.log('🎉 Seed complete! All CMS data is now ready for client self-service in /admin.')
  process.exit(0)
}

// `payload run` exits once the module finishes loading, so the seed must be awaited.
await seed().catch((err) => {
  console.error('❌ Seeding failed with error:', err)
  process.exit(1)
})
