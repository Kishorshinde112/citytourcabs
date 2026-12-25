'use client'

import React, { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import { useDocumentDrawer } from '@payloadcms/ui'
import { LeadContactActions } from './leads/LeadContactActions'

interface DrawerInnerProps {
  collectionSlug: string
  id: string
  onClose: () => void
}

const DrawerInner: React.FC<DrawerInnerProps> = ({ collectionSlug, id, onClose }) => {
  const router = useRouter()
  // Lead IDs are text ("BK-…"); every other collection uses numeric IDs.
  const docId = /^\d+$/.test(id) ? Number(id) : id
  const [DocumentDrawer, , { openDrawer, isDrawerOpen }] = useDocumentDrawer({
    collectionSlug,
    id: docId as number,
  })
  const [hasOpened, setHasOpened] = useState(false)
  const [header, setHeader] = useState<Element | null>(null)
  const [lead, setLead] = useState<{ phone?: string; name?: string; route?: string } | null>(null)

  useEffect(() => {
    openDrawer()
  }, [openDrawer])

  useEffect(() => {
    if (isDrawerOpen) setHasOpened(true)
    else if (hasOpened) onClose()
  }, [isDrawerOpen, hasOpened, onClose])

  // The drawer renders its header asynchronously, so wait for it before adding our actions.
  useEffect(() => {
    if (!isDrawerOpen) return
    const find = () => {
      const el = document.querySelector('.doc-drawer__header')
      setHeader(el)
      return Boolean(el)
    }
    if (find()) return
    const observer = new MutationObserver(() => {
      if (find()) observer.disconnect()
    })
    observer.observe(document.body, { childList: true, subtree: true })
    return () => observer.disconnect()
  }, [isDrawerOpen])

  useEffect(() => {
    if (collectionSlug !== 'bookings') return
    let active = true
    fetch(`/api/bookings/${encodeURIComponent(id)}?depth=0`, { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => active && data && setLead(data))
      .catch(() => {})
    return () => {
      active = false
    }
  }, [collectionSlug, id])

  return (
    <>
      <DocumentDrawer onSave={() => router.refresh()} onDelete={() => router.refresh()} />
      {header &&
        createPortal(
          <div className="ctc-drawer-actions">
            {lead && <LeadContactActions phone={lead.phone} name={lead.name} route={lead.route} />}
            <a className="ctc-link" href={`/admin/collections/${collectionSlug}/${encodeURIComponent(id)}`}>
              Open full page
            </a>
          </div>,
          header,
        )}
    </>
  )
}

/** Opens a record in a side drawer when its table row is clicked, keeping the list in place. */
export const RecordDrawer: React.FC = () => {
  const params = useParams()
  const searchParams = useSearchParams()
  const collectionSlug = ((params?.segments as string[]) || [])[1] || ''
  const [activeId, setActiveId] = useState<string | null>(null)

  useEffect(() => {
    setActiveId(searchParams?.get('id') || null)
  }, [searchParams])

  useEffect(() => {
    if (!collectionSlug) return
    const linkPattern = new RegExp(`/collections/${collectionSlug}/([^/?#]+)`)

    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const target = e.target as HTMLElement
      const row = target.closest('.collection-list .table tbody tr')
      if (!row) return

      const recordLink = [...row.querySelectorAll('a')].find((a) => linkPattern.test(a.pathname))
      const control = target.closest('a, button, input, select, label')
      if (!recordLink || (control && control !== recordLink)) return

      e.preventDefault()
      e.stopPropagation()
      setActiveId(decodeURIComponent(recordLink.pathname.match(linkPattern)![1]))
    }

    document.addEventListener('click', handleClick, true)
    return () => document.removeEventListener('click', handleClick, true)
  }, [collectionSlug])

  const handleClose = useCallback(() => {
    setActiveId(null)
    const url = new URL(window.location.href)
    if (url.searchParams.has('id')) {
      url.searchParams.delete('id')
      window.history.replaceState(null, '', url.toString())
    }
  }, [])

  if (!collectionSlug || !activeId) return null
  return <DrawerInner key={activeId} collectionSlug={collectionSlug} id={activeId} onClose={handleClose} />
}

export default RecordDrawer
