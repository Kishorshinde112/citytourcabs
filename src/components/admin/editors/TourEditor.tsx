'use client'

import React, { useState, useEffect, useCallback, useMemo } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { Save, ExternalLink, ArrowLeft, Check, AlertCircle } from 'lucide-react'
import { goToSection, StartingPrice, TourForm } from './TourForm'
import { applyRow, applyText } from '@/modules/tours/applyPageEdit'
import { PageFrame } from './PageFrame'
import { readTourText, standardTourText, writeTourText } from '@/modules/tours/pageText'
import { resolveTourSeo } from '@/modules/tours/seoContent'
import { MAX_RATE_COLUMNS } from '@/modules/tours/rateColumns'

const hasPlaceText = (place: any) => Boolean(place.name?.trim() || place.desc?.trim())
const hasRateText = (row: any) =>
  ['vehicle', 'h8', 'h10', 'h12', 'extra', 'col1', 'col2'].some((key) => row[key]?.trim())

/** The layout for the form's current values. Rows left completely empty are kept only while editing. */
function layoutFromDoc(doc: any, keepEmptyRows = false): any[] {
  const updatedLayoutBlock: any = {
    blockType: 'tourDetails',
    tourName: doc.title,
    subtitle: doc.subtitle || '',
    heroImage: doc.heroImage || '',
    description: doc.description || '',
    tripType: doc.tripType || doc.title,
    attractionTitle: doc.attractionTitle || 'Tour Highlights points to visit',
    attractions: (doc.attractions || []).filter((place: any) => keepEmptyRows || hasPlaceText(place)).map((a: any) => ({
      ...(a.id && !String(a.id).startsWith('att-') ? { id: a.id } : {}),
      emoji: a.emoji || '📍',
      name: a.name || '',
      desc: a.desc || '',
    })),
    rateColumns: (doc.rateColumns || []).slice(0, MAX_RATE_COLUMNS).map((c: any) => ({
      ...(c.id && !String(c.id).startsWith('col-') ? { id: c.id } : {}),
      colName: c.colName || '',
    })),
    rates: (doc.rates || []).filter((row: any) => keepEmptyRows || hasRateText(row)).map((r: any) => {
      const rateRow: any = {
        ...(r.id && !String(r.id).startsWith('rate-') ? { id: r.id } : {}),
        vehicle: r.vehicle || '',
        h8: r.h8 || '',
        h10: r.h10 || '',
        h12: r.h12 || '',
        extra: r.extra || '',
      }
      rateRow.col1 = r.col1 || ''
      rateRow.col2 = r.col2 || ''
      return rateRow
    }),
    tempoTraveller13Rate: doc.tempoTraveller13Rate || '',
    tempoTraveller17Rate: doc.tempoTraveller17Rate || '',
    coverageDetails: doc.coverageDetails || '',
    rules: (doc.rules || []).filter((r: any) => keepEmptyRows || r.text?.trim()).map((r: any) => ({
      ...(r.id && !String(r.id).startsWith('r-') ? { id: r.id } : {}),
      text: r.text || '',
    })),
  }

  // Preserve any existing non-tourDetails layout blocks and merge properties
  let finalLayout: any[] = [updatedLayoutBlock]
  if (Array.isArray(doc.rawDoc?.layout) && doc.rawDoc.layout.length > 0) {
    const detailsIdx = doc.rawDoc.layout.findIndex((b: any) => b.blockType === 'tourDetails')
    if (detailsIdx >= 0) {
      finalLayout = [...doc.rawDoc.layout]
      finalLayout[detailsIdx] = {
        ...doc.rawDoc.layout[detailsIdx],
        ...updatedLayoutBlock,
      }
    } else {
      finalLayout = [...doc.rawDoc.layout, updatedLayoutBlock]
    }
  }

  return writeTourText(finalLayout, doc.pageText)
}

export const TourEditor: React.FC<any> = (props) => {
  const router = useRouter()
  const params = useParams()

  // Extract ID from params or URL pathname
  const tourId = useMemo(() => {
    if (props?.id) return props.id
    if (props?.doc?.id) return props.doc.id
    const segments = (params?.segments as string[]) || []
    if (segments.length >= 3 && segments[1] === 'tours') {
      return segments[2] === 'create' ? null : segments[2]
    }
    const match = typeof window !== 'undefined' ? window.location.pathname.match(/\/collections\/tours\/([^/?#]+)/) : null
    return match && match[1] !== 'create' ? match[1] : null
  }, [params, props?.id, props?.doc?.id])

  // A saved tour opens as its page; a new one starts with the form, which asks for its name.
  const [onPage, setOnPage] = useState(Boolean(tourId))

  const [loading, setLoading] = useState<boolean>(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [saving, setSaving] = useState<boolean>(false)
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [isDirty, setIsDirty] = useState<boolean>(false)

  // Auth State & In-Place Re-Authentication
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false)
  const [authEmail, setAuthEmail] = useState<string>('')
  const [authPassword, setAuthPassword] = useState<string>('')
  const [authLoading, setAuthLoading] = useState<boolean>(false)
  const [authError, setAuthError] = useState<string | null>(null)

  // Document State
  const [doc, setDoc] = useState<any>({
    title: '',
    slug: '',
    subtitle: '',
    heroImage: '',
    description: '',
    shortSummary: '',
    tripType: '',
    bookingPackages: 'Full Day, Half Day, Custom Trip',
    carTypes: 'Sedan, SUV, Ertiga, Crysta, Tempo Traveller',
    duration: 'Full Day (8-12 Hours)',
    startingPrice: '',
    status: 'published',
    displayOrder: 100,
    attractionTitle: 'Tour Highlights points to visit',
    attractions: [],
    rateColumns: [],
    rates: [],
    tempoTraveller13Rate: '',
    tempoTraveller17Rate: '',
    coverageDetails: '',
    rules: [],
    pageText: readTourText([]),
    guideChauffeurMessage: 'Professional verified drivers with local Mumbai knowledge',
    longDescription: '',
    primaryCtaLabel: 'Book Now',
    primaryCtaAction: 'open_booking_modal',
    secondaryCtaLabel: 'Submit Enquiry (Get Discount)',
    secondaryCtaAction: 'open_enquiry_modal',
    seo: {
      title: '',
      description: '',
      canonical: '',
      index: true,
      ogTitle: '',
      ogDescription: '',
      ogImage: '',
    },
    rawDoc: null,
  })

  // Fetch document data
  useEffect(() => {
    let isMounted = true
    async function loadTour() {
      if (!tourId) {
        setLoading(false)
        return
      }
      setLoading(true)
      setLoadError(null)
      try {
        const headers: Record<string, string> = { 'Content-Type': 'application/json' }

        const res = await fetch(`/api/tours/${tourId}`, { credentials: 'include', headers })
        if (!res.ok) {
          throw new Error(`Failed to load tour: ${res.statusText || res.status}`)
        }
        const data = await res.json()
        if (!isMounted) return

          // Extract fields from top-level or from first layout block
          const detailsBlock =
            Array.isArray(data.layout) && data.layout.find((b: any) => b.blockType === 'tourDetails')
              ? data.layout.find((b: any) => b.blockType === 'tourDetails')
              : data.layout?.[0] || {}

          const normalizedRules = (detailsBlock.rules || data.rules || []).map((r: any, idx: number) => {
            if (typeof r === 'string') {
              return { id: `r-${idx}`, text: r, style: 'normal', active: true }
            }
            return {
              id: r.id || `r-${idx}`,
              text: r.text || '',
              style: r.style || 'normal',
              active: r.active !== false,
            }
          })

          const normalizedAttractions = (detailsBlock.attractions || data.attractions || []).map(
            (a: any, idx: number) => ({
              id: a.id || `att-${idx}`,
              emoji: a.emoji || '📍',
              name: a.name || '',
              desc: a.desc || '',
              image: a.image || '',
            })
          )

          setDoc({
            id: data.id,
            title: data.title || detailsBlock.tourName || '',
            slug: data.slug || '',
            subtitle: detailsBlock.subtitle || data.subtitle || '',
            heroImage: detailsBlock.heroImage || data.heroImage || '',
            description: detailsBlock.description || data.description || '',
            shortSummary: data.shortSummary || detailsBlock.shortSummary || '',
            tripType: detailsBlock.tripType || data.tripType || data.title || '',
            bookingPackages: data.bookingPackages || 'Full Day, Half Day, Custom Trip',
            carTypes: data.carTypes || 'Sedan, SUV, Ertiga, Crysta, Tempo Traveller',
            duration: data.duration || 'Full Day (8-12 Hours)',
            startingPrice: data.startingPrice || '',
            status: data.status || 'published',
            displayOrder: typeof data.displayOrder === 'number' ? data.displayOrder : (Number(data.displayOrder) || 100),
            attractionTitle: detailsBlock.attractionTitle || 'Tour Highlights points to visit',
            attractions: normalizedAttractions,
            rateColumns: detailsBlock.rateColumns || data.rateColumns || [],
            rates: detailsBlock.rates || data.rates || [],
            tempoTraveller13Rate: detailsBlock.tempoTraveller13Rate || '',
            tempoTraveller17Rate: detailsBlock.tempoTraveller17Rate || '',
            coverageDetails: detailsBlock.coverageDetails || '',
            rules: normalizedRules,
            pageText: readTourText(data.layout),
            guideChauffeurMessage:
              detailsBlock.guideChauffeurMessage || 'Professional verified drivers with local Mumbai knowledge',
            longDescription: detailsBlock.longDescription || '',
            primaryCtaLabel: data.primaryCtaLabel || 'Book Now',
            primaryCtaAction: data.primaryCtaAction || 'open_booking_modal',
            secondaryCtaLabel: data.secondaryCtaLabel || 'Submit Enquiry (Get Discount)',
            secondaryCtaAction: data.secondaryCtaAction || 'open_enquiry_modal',
            seo: {
              title: data.seo?.title || '',
              description: data.seo?.description || '',
              canonical: data.seo?.canonical || '',
              index: data.seo?.index !== false,
              ogTitle: data.seo?.ogTitle || '',
              ogDescription: data.seo?.ogDescription || '',
              ogImage: data.seo?.ogImage || '',
            },
            rawDoc: data,
          })
          setIsDirty(false)
      } catch (err: any) {
        console.error('Failed to load tour document:', err)
        if (isMounted) setLoadError(err?.message || 'Failed to load tour document from server.')
      } finally {
        if (isMounted) setLoading(false)
      }
    }
    loadTour()
    return () => {
      isMounted = false
    }
  }, [tourId])

  // Check auth session
  const checkAuth = useCallback(async () => {
    try {
      const headers: Record<string, string> = {}
      const res = await fetch('/api/users/me', { credentials: 'include', headers })
      if (res.ok) {
        const data = await res.json()
        if (data?.user) {
          setCurrentUser(data.user)
          return true
        }
      }
      setCurrentUser(null)
      return false
    } catch {
      setCurrentUser(null)
      return false
    }
  }, [])

  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  // Field updater
  const updateDoc = useCallback((updater: (prev: any) => any) => {
    setDoc((prev: any) => {
      const next = updater(prev)
      return next
    })
    setIsDirty(true)
    setSaveSuccess(false)
  }, [])

  // Warn before a refresh or tab close loses edits
  useEffect(() => {
    if (!isDirty) return
    const warn = (e: BeforeUnloadEvent) => e.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isDirty])

  const showForm = (section: string) => {
    setOnPage(false)
    // Wait until the form is on screen.
    setTimeout(() => goToSection(section), 80)
  }

  // Save changes
  const handleSave = async () => {
    if (saving || loadError) return
    if (!doc.title.trim() || !doc.slug.trim()) {
      showForm('technical')
      showForm('basics')
      setSaveError('Add a tour name and a page address before saving.')
      return
    }
    if (doc.attractions.some((place: any) => place.desc?.trim() && !place.name?.trim())) {
      showForm('places')
      setSaveError('One place has a description but no name. Add its name, or remove it.')
      return
    }
    if (doc.rates.some((row: any) => hasRateText(row) && !row.vehicle?.trim())) {
      showForm('prices')
      setSaveError('One row of prices has no vehicle name. Add the name, or remove the row.')
      return
    }
    setSaving(true)
    setSaveError(null)

    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' }

      const finalLayout = layoutFromDoc(doc)

      const payloadBody = {
        title: doc.title,
        slug: doc.slug,
        displayOrder: Number(doc.displayOrder) >= 0 ? Number(doc.displayOrder) : 0,
        startingPrice: doc.startingPrice || '',
        layout: finalLayout,
        seo: {
          title: doc.seo?.title || '',
          description: doc.seo?.description || '',
          canonical: doc.seo?.canonical || '',
        },
      }

      const res = await fetch(tourId ? `/api/tours/${tourId}` : '/api/tours', {
        method: tourId ? 'PATCH' : 'POST',
        headers,
        credentials: 'include',
        body: JSON.stringify(payloadBody),
      })

      if (res.ok) {
        const savedData = await res.json()
        setSaveSuccess(true)
        setIsDirty(false)
        setSaveError(null)
        if (!tourId && savedData?.doc?.id) {
          router.replace(`/admin/collections/tours/${savedData.doc.id}`)
          return
        }
        if (savedData?.doc) {
          setDoc((prev: any) => ({
            ...prev,
            rawDoc: savedData.doc,
            displayOrder:
              typeof savedData.doc.displayOrder === 'number'
                ? savedData.doc.displayOrder
                : prev.displayOrder,
            startingPrice: savedData.doc.startingPrice || prev.startingPrice,
          }))
        }
        setTimeout(() => setSaveSuccess(false), 3000)
      } else {
        const errData = await res.json().catch(() => ({}))
        let errorMsg = 'Failed to save changes. Please try again.'
        if (res.status === 401 || res.status === 403) {
          errorMsg = 'Session expired or unauthorized. Please log in below to save.'
          setCurrentUser(null)
          setShowAuthModal(true)
        } else if (Array.isArray(errData?.errors) && errData.errors.length > 0) {
          errorMsg = errData.errors
            .map((e: any) => (typeof e === 'string' ? e : e.message || e.name || JSON.stringify(e)))
            .join(', ')
        } else if (errData?.message) {
          errorMsg = errData.message
        }
        setSaveError(errorMsg)
      }
    } catch (err: any) {
      setSaveError(err.message || 'Network error saving tour.')
    } finally {
      setSaving(false)
    }
  }

  // In-place admin authentication handler
  const handleInPlaceLogin = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    setAuthLoading(true)
    setAuthError(null)

    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: authEmail, password: authPassword }),
      })
      const data = await res.json()
      if (res.ok && data?.user) {
        setCurrentUser(data.user)
        setShowAuthModal(false)
        setAuthPassword('')
        setSaveError(null)
        await handleSave()
      } else {
        const msg = data?.errors?.[0]?.message || data?.message || 'Invalid email or password.'
        setAuthError(msg)
      }
    } catch (err: any) {
      setAuthError(err.message || 'Authentication failed.')
    } finally {
      setAuthLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F3F5F7] p-8 flex flex-col items-center justify-center">
        <div className="w-8 h-8 border-3 border-yellow-400 border-t-transparent rounded-full animate-spin mb-3" />
        <span className="text-xs font-semibold text-slate-500">Loading Tour Package...</span>
      </div>
    )
  }

  const cleanSlug = doc.slug.startsWith('/') ? doc.slug.slice(1) : doc.slug
  const publicUrl = `/tours/${cleanSlug}`

  const standardText = standardTourText(cleanSlug, doc.title)
  const shownSeo = resolveTourSeo(cleanSlug, { ...doc.seo, startingPrice: doc.startingPrice })

  return (
    <div className="ctc-editor min-h-screen bg-[#F3F5F7] text-slate-900 font-sans pb-24">
      {/* ───────────────────────────────────────────────────────────
          1. STICKY TOP HEADER
      ─────────────────────────────────────────────────────────── */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200 px-4 sm:px-8 py-3 shadow-2xs">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Left: Back Link & Tour Identity */}
          <div className="flex items-center gap-3">
            <Link
              href="/admin/collections/tours"
              onClick={(e) => {
                if (isDirty && !confirm('Discard unsaved changes?')) e.preventDefault()
              }}
              aria-label="Back to list"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 hover:bg-slate-100 transition"
              title="Back to Tour Packages"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>

            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
                  {doc.title || 'Untitled Tour'}
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {tourId ? 'Published' : 'New'}
                </span>
                {isDirty && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 animate-pulse">
                    Unsaved Changes
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                <span className="font-mono text-slate-400">/tours/{cleanSlug}</span>
                <span>•</span>
                <span>{tourId ? `ID: ${tourId}` : 'Not saved yet'}</span>
              </div>
            </div>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-2">
            {currentUser ? (
              <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>{currentUser.name || currentUser.email}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowAuthModal(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-bold transition cursor-pointer"
                title="Click to authenticate admin session"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                <span>Log In to Save</span>
              </button>
            )}

            {tourId && (
            <a
              href={publicUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition"
            >
              <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
              <span>View Page</span>
            </a>
            )}


            <button
              type="button"
              onClick={() => {
                if (!currentUser) {
                  setShowAuthModal(true)
                  return
                }
                handleSave()
              }}
              disabled={saving || Boolean(loadError)}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold shadow-2xs transition cursor-pointer ${
                loadError
                  ? 'bg-rose-100 text-rose-500 cursor-not-allowed border border-rose-300'
                  : saveSuccess
                  ? 'bg-emerald-600 text-white'
                  : isDirty
                  ? 'bg-yellow-400 hover:bg-yellow-500 text-slate-950 ring-2 ring-yellow-400/50'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              {saveSuccess ? (
                <>
                  <Check className="w-3.5 h-3.5 text-white" />
                  <span>Saved</span>
                </>
              ) : saving ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-3.5 h-3.5" />
                  <span>{isDirty ? 'Save Changes' : 'Save'}</span>
                </>
              )}
            </button>
          </div>
        </div>

      </header>

      {/* Main Workspace Canvas */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 pt-6">
        {loadError && (
          <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="font-medium">Error: {loadError}. Saving has been disabled to prevent accidental data loss.</span>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-2xs transition cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        )}

        {onPage ? (
          <PageFrame
            src="/tour-preview"
            draft={{ slug: cleanSlug, title: doc.title, startingPrice: doc.startingPrice, layout: layoutFromDoc(doc, true) }}
            updateDoc={updateDoc}
            applyText={applyText}
            applyRow={applyRow}
            photo={{ value: doc.heroImage, onChange: (heroImage) => updateDoc((p) => ({ ...p, heroImage })) }}
            onEditPackages={() => showForm('prices')}
          >
            <StartingPrice doc={doc} onChange={(startingPrice) => updateDoc((p) => ({ ...p, startingPrice }))} />
          </PageFrame>
        ) : (
          <TourForm doc={doc} updateDoc={updateDoc} standardText={standardText} shownSeo={shownSeo} isNew={!tourId} />
        )}
      </main>

      {/* ───────────────────────────────────────────────────────────
          STICKY BOTTOM ACTIONS FOOTER
      ─────────────────────────────────────────────────────────── */}
      <footer className="fixed bottom-0 right-0 left-0 md:left-[240px] z-20 bg-white/95 backdrop-blur-md border-t border-slate-200 py-3 px-4 sm:px-8 shadow-lg">
        {/* Beside the Save button, so it is seen wherever the page is scrolled to */}
        {saveError && (
          <div role="alert" className="max-w-7xl mx-auto mb-3 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span className="font-medium">{saveError}</span>
            </div>
            <div className="flex items-center gap-3">
              {!currentUser && (
                <button
                  type="button"
                  onClick={() => setShowAuthModal(true)}
                  className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-2xs transition cursor-pointer"
                >
                  Log In & Save Now
                </button>
              )}
              <button onClick={() => setSaveError(null)} className="text-rose-600 hover:underline font-bold">
                Dismiss
              </button>
            </div>
          </div>
        )}
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="text-xs text-slate-500">
            {saveSuccess ? (
              <span className="text-emerald-600 font-bold flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                Changes saved successfully!
              </span>
            ) : isDirty ? (
              <span className="text-amber-600 font-semibold flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5" />
                You have unsaved changes in this Tour
              </span>
            ) : (
              <span className="text-emerald-600 font-semibold flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                All changes saved
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button type="button" className="ctc-btn" onClick={() => setOnPage((on) => !on)}>
              {onPage ? 'All options' : 'Edit on the page'}
            </button>
            <button
              type="button"
              onClick={() => {
                if (isDirty) {
                  if (confirm('Discard unsaved changes?')) router.push('/admin/collections/tours')
                } else {
                  router.push('/admin/collections/tours')
                }
              }}
              className="px-4 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold transition cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={() => {
                if (!currentUser) {
                  setShowAuthModal(true)
                  return
                }
                handleSave()
              }}
              disabled={saving || Boolean(loadError)}
              className={`px-5 py-2 rounded-lg text-xs font-bold transition cursor-pointer shadow-sm ${
                saveSuccess
                  ? 'bg-emerald-600 text-white font-black'
                  : isDirty
                  ? 'bg-yellow-400 hover:bg-yellow-500 text-slate-950 font-black ring-2 ring-yellow-400/50'
                  : 'bg-slate-900 hover:bg-slate-800 text-white font-semibold'
              }`}
            >
              {saveSuccess ? 'Saved' : saving ? 'Saving...' : isDirty ? 'Save Changes' : 'Save'}
            </button>
          </div>
        </div>
      </footer>

      {/* ───────────────────────────────────────────────────────────
          IN-PLACE ADMIN RE-AUTHENTICATION MODAL
      ─────────────────────────────────────────────────────────── */}
      {showAuthModal && (
        <div className="ctc-dialog fixed inset-0 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-yellow-400 text-slate-950 font-black flex items-center justify-center text-sm shadow-xs">
                  CC
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">Admin Authentication</h3>
                  <p className="text-[11px] text-slate-500">Log in to save changes without losing any data</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowAuthModal(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-lg text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            {authError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleInPlaceLogin} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Admin Email</label>
                <input
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-yellow-400 outline-none font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Enter admin password"
                  autoFocus
                  required
                  className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:border-yellow-400 outline-none font-medium"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAuthModal(false)}
                  className="px-3.5 py-2 rounded-lg bg-white border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="px-4 py-2 rounded-lg bg-yellow-400 hover:bg-yellow-500 text-slate-950 text-xs font-bold transition shadow-xs disabled:opacity-50 flex items-center gap-1.5 cursor-pointer"
                >
                  {authLoading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-slate-900 border-t-transparent rounded-full animate-spin" />
                      <span>Authenticating & Saving...</span>
                    </>
                  ) : (
                    <span>Log In & Save Changes</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default TourEditor
