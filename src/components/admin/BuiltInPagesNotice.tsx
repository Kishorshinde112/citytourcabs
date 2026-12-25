'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast, useAuth } from '@payloadcms/ui'
import { BUILT_IN_PAGES } from '@/data/pageText'

/** Lists website pages that have no record yet (such as Terms), so their text can be edited too. */
export const BuiltInPagesNotice: React.FC = () => {
  const router = useRouter()
  const { user } = useAuth()
  const isAdmin = (user as { role?: string } | null)?.role === 'admin'
  const [missing, setMissing] = useState<string[]>([])
  const [creating, setCreating] = useState('')

  useEffect(() => {
    fetch('/api/pages?limit=100&depth=0', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data) return
        const slugs = data.docs.map((doc: any) => doc.slug)
        setMissing(Object.keys(BUILT_IN_PAGES).filter((slug) => !slugs.includes(slug)))
      })
      .catch(() => {})
  }, [])

  if (!isAdmin || missing.length === 0) return null

  const setUp = async (slug: string) => {
    setCreating(slug)
    const res = await fetch('/api/pages', {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: BUILT_IN_PAGES[slug].title, slug, layout: [] }),
    }).catch(() => null)
    if (res?.ok) {
      const { doc } = await res.json()
      router.push(`/admin/collections/pages/${doc.id}`)
    } else {
      setCreating('')
      toast.error('The page was not set up. Please try again.')
    }
  }

  return (
    <div className="ctc-toolbar">
      <span className="ctc-toolbar__label">Also on the website, not editable yet:</span>
      {missing.map((slug) => (
        <button key={slug} type="button" className="ctc-btn" disabled={Boolean(creating)} onClick={() => setUp(slug)}>
          {creating === slug ? 'Setting up…' : `Edit ${BUILT_IN_PAGES[slug].title}`}
        </button>
      ))}
    </div>
  )
}

export default BuiltInPagesNotice
