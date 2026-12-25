'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import type { FromPage, PageDraft, RowMove, ToPage } from '@/lib/editable'
import { ImageUploader } from './ImageUploader'

interface Props {
  /** The page that shows the draft. */
  src: string
  draft: PageDraft
  updateDoc: (updater: (prev: any) => any) => void
  applyText: (doc: any, field: string, value: string) => any
  applyRow?: (doc: any, list: string, index: number, move: RowMove) => { doc: any; focus?: string }
  applyRich?: (doc: any, id: string, content: any) => any
  photo?: { value: string; mediaOnly?: boolean; onChange: (url: string, mediaId?: number | string) => void }
  onEditPackages?: () => void
  /** Settings that are not visible on the page itself. */
  children?: React.ReactNode
}

/** A website page with texts that can be typed over. The form's values stay the only source of truth. */
export const PageFrame: React.FC<Props> = (props) => {
  const { src, draft, photo, children } = props
  const frame = useRef<HTMLIFrameElement>(null)
  const latest = useRef(props)
  latest.current = props
  // Typing changes the page itself, so the page is only sent again when something else changes it.
  const [revision, setRevision] = useState(0)
  const focus = useRef<string | undefined>(undefined)
  const [choosingPhoto, setChoosingPhoto] = useState(false)

  const send = useCallback(() => {
    const message: ToPage = { type: 'ctc-draft', draft: latest.current.draft, revision: Date.now(), focus: focus.current }
    focus.current = undefined
    frame.current?.contentWindow?.postMessage(message, window.location.origin)
  }, [])

  useEffect(() => {
    if (revision > 0) send()
  }, [revision, send])

  useEffect(() => {
    const receive = (e: MessageEvent<FromPage>) => {
      if (e.origin !== window.location.origin || e.source !== frame.current?.contentWindow) return
      const message = e.data
      const refresh = () => setRevision((n) => n + 1)
      switch (message?.type) {
        case 'ctc-ready':
        case 'ctc-refresh':
          return refresh()
        case 'ctc-text':
          return latest.current.updateDoc((doc) => latest.current.applyText(doc, message.field, message.value))
        case 'ctc-rich':
          return latest.current.updateDoc((doc) => latest.current.applyRich?.(doc, message.id, message.content) ?? doc)
        case 'ctc-row':
          latest.current.updateDoc((doc) => {
            const result = latest.current.applyRow?.(doc, message.list, message.index, message.move) ?? { doc }
            focus.current = result.focus
            return result.doc
          })
          return refresh()
        case 'ctc-photo':
          return setChoosingPhoto(true)
        case 'ctc-packages':
          return latest.current.onEditPackages?.()
      }
    }
    window.addEventListener('message', receive)
    return () => window.removeEventListener('message', receive)
  }, [])

  return (
    <div className="ctc-preview">
      <p>
        <strong>Click any text and type.</strong> Then press Save. Nothing changes on the website before that.
      </p>
      {children && <div className="ctc-preview__extra">{children}</div>}
      {photo && choosingPhoto && (
        <div className="ctc-part ctc-preview__photo">
          <ImageUploader
            label="Banner photo"
            aspectRatio="wide"
            helperText="Upload a photo, or choose one you already have."
            value={photo.value}
            mediaOnly={photo.mediaOnly}
            onChange={(url, mediaId) => {
              photo.onChange(url, mediaId)
              setRevision((n) => n + 1)
            }}
          />
          <button type="button" className="ctc-btn" onClick={() => setChoosingPhoto(false)}>
            Done
          </button>
        </div>
      )}
      <iframe ref={frame} src={src} title="The page, ready to edit" />
    </div>
  )
}

export default PageFrame
