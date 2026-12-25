'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Bold, Italic, Link as LinkIcon, List, ListOrdered, Redo2, Underline, Undo2 } from 'lucide-react'
import { $createLinkNode, $isLinkNode, AutoLinkNode, LinkNode } from '@payloadcms/richtext-lexical/client'
import {
  $createParagraphNode,
  $getRoot,
  $getSelection,
  $isRangeSelection,
  $isTextNode,
  FORMAT_TEXT_COMMAND,
  REDO_COMMAND,
  UNDO_COMMAND,
  type LexicalEditor,
  type LexicalNode,
  type SerializedEditorState,
} from '@payloadcms/richtext-lexical/lexical'
import { $generateNodesFromDOM } from '@payloadcms/richtext-lexical/lexical/html'
import {
  $isListNode,
  INSERT_ORDERED_LIST_COMMAND,
  INSERT_UNORDERED_LIST_COMMAND,
  ListItemNode,
  ListNode,
  REMOVE_LIST_COMMAND,
} from '@payloadcms/richtext-lexical/lexical/list'
import { LexicalComposer } from '@payloadcms/richtext-lexical/lexical/react/LexicalComposer'
import { useLexicalComposerContext } from '@payloadcms/richtext-lexical/lexical/react/LexicalComposerContext'
import { ContentEditable } from '@payloadcms/richtext-lexical/lexical/react/LexicalContentEditable'
import { LexicalErrorBoundary } from '@payloadcms/richtext-lexical/lexical/react/LexicalErrorBoundary'
import { HistoryPlugin } from '@payloadcms/richtext-lexical/lexical/react/LexicalHistoryPlugin'
import { ListPlugin } from '@payloadcms/richtext-lexical/lexical/react/LexicalListPlugin'
import { OnChangePlugin } from '@payloadcms/richtext-lexical/lexical/react/LexicalOnChangePlugin'
import { RichTextPlugin } from '@payloadcms/richtext-lexical/lexical/react/LexicalRichTextPlugin'
import {
  $createHeadingNode,
  $createQuoteNode,
  $isHeadingNode,
  $isQuoteNode,
  HeadingNode,
  QuoteNode,
} from '@payloadcms/richtext-lexical/lexical/rich-text'
import { $setBlocksType } from '@payloadcms/richtext-lexical/lexical/selection'

const NODES = [HeadingNode, QuoteNode, ListNode, ListItemNode, LinkNode, AutoLinkNode]
const EDITABLE_TYPES = new Set([
  'root', 'paragraph', 'text', 'linebreak', 'tab', 'heading', 'quote', 'list', 'listitem', 'link', 'autolink',
])

/** Content types in saved text that this editor cannot show, such as images placed inside the text. */
function unsupportedTypes(state?: SerializedEditorState | null): string[] {
  const found = new Set<string>()
  const visit = (node: any) => {
    if (node?.type && !EDITABLE_TYPES.has(node.type)) found.add(node.type)
    node?.children?.forEach(visit)
  }
  visit(state?.root)
  return [...found]
}

export function plainText(state?: SerializedEditorState | null): string {
  const visit = (node: any): string => node?.text || (node?.children || []).map(visit).join(' ')
  return visit(state?.root).replace(/\s+/g, ' ').trim()
}

/** Accepts full links, site paths, phone and email links; returns '' for anything unsafe. */
export function cleanLink(input: string): string {
  const url = input.trim()
  if (/^(https?:\/\/|mailto:|tel:|\/(?!\/)|#)/i.test(url)) return url
  if (/^[^\s@:/]+@[^\s@:/]+\.[a-z]{2,}$/i.test(url)) return `mailto:${url}`
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+([/?#]\S*)?$/i.test(url)) return `https://${url}`
  return ''
}

function $findLink(node: LexicalNode | null): LinkNode | null {
  for (let current = node; current; current = current.getParent()) {
    if ($isLinkNode(current)) return current
  }
  return null
}

function $removeLink(link: LinkNode) {
  link.getChildren().forEach((child) => link.insertBefore(child))
  link.remove()
}

function $setLink(url: string) {
  const selection = $getSelection()
  if (!$isRangeSelection(selection)) return
  if (selection.isCollapsed()) {
    const link = $findLink(selection.anchor.getNode())
    link?.setFields({ ...link.getFields(), url })
    return
  }
  const textNodes = selection.extract().filter($isTextNode)
  new Set(textNodes.map((node) => $findLink(node)).filter((link) => link !== null)).forEach($removeLink)

  // Only neighbouring text shares a link, so paragraphs and line breaks keep their places.
  let link: LinkNode | null = null
  textNodes.forEach((node) => {
    if (!link || !link.is(node.getPreviousSibling())) {
      link = $createLinkNode({ fields: { linkType: 'custom', newTab: /^https?:/i.test(url), url } })
      node.insertBefore(link)
    }
    link.append(node)
  })
}

type BlockType = 'paragraph' | 'h2' | 'h3' | 'quote' | 'bullet' | 'number' | 'other'

const Toolbar: React.FC = () => {
  const [editor] = useLexicalComposerContext()
  const [block, setBlock] = useState<BlockType>('paragraph')
  const [marks, setMarks] = useState({ bold: false, italic: false, underline: false })
  const [currentLink, setCurrentLink] = useState('')
  const [linkInput, setLinkInput] = useState<string | null>(null)
  const [linkError, setLinkError] = useState('')

  useEffect(
    () =>
      editor.registerUpdateListener(({ editorState }) => {
        editorState.read(() => {
          const selection = $getSelection()
          if (!$isRangeSelection(selection)) return
          const node = selection.anchor.getNode()
          const top = node.getKey() === 'root' ? node : node.getTopLevelElement()
          setBlock(
            $isListNode(top)
              ? top.getListType() === 'number'
                ? 'number'
                : 'bullet'
              : $isHeadingNode(top)
                ? top.getTag() === 'h2' || top.getTag() === 'h3'
                  ? (top.getTag() as BlockType)
                  : 'other'
                : $isQuoteNode(top)
                  ? 'quote'
                  : 'paragraph',
          )
          setMarks({
            bold: selection.hasFormat('bold'),
            italic: selection.hasFormat('italic'),
            underline: selection.hasFormat('underline'),
          })
          setCurrentLink($findLink(node)?.getFields().url || '')
        })
      }),
    [editor],
  )

  const changeBlock = (type: string) => {
    if (block === 'bullet' || block === 'number') editor.dispatchCommand(REMOVE_LIST_COMMAND, undefined)
    editor.update(() => {
      const selection = $getSelection()
      if (!$isRangeSelection(selection)) return
      $setBlocksType(selection, () =>
        type === 'h2' || type === 'h3'
          ? $createHeadingNode(type)
          : type === 'quote'
            ? $createQuoteNode()
            : $createParagraphNode(),
      )
    })
    editor.focus()
  }

  const applyLink = () => {
    const url = cleanLink(linkInput || '')
    if (!url) {
      setLinkError('Enter a web address, a site page like /tours, a phone link like tel:+91…, or an email.')
      return
    }
    editor.update(() => $setLink(url))
    setLinkInput(null)
    editor.focus()
  }

  const button = (label: string, icon: React.ReactNode, onClick: () => void, pressed?: boolean) => (
    <button
      type="button"
      className="ctc-text__btn"
      title={label}
      aria-label={label}
      aria-pressed={pressed}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      {icon}
    </button>
  )

  return (
    <>
      <div className="ctc-text__toolbar" role="toolbar" aria-label="Text formatting">
        <select
          aria-label="Text style"
          value={block === 'bullet' || block === 'number' || block === 'other' ? '' : block}
          onChange={(e) => e.target.value && changeBlock(e.target.value)}
        >
          {(block === 'bullet' || block === 'number' || block === 'other') && (
            <option value="">{block === 'other' ? 'Other heading' : 'List'}</option>
          )}
          <option value="paragraph">Normal text</option>
          <option value="h2">Heading</option>
          <option value="h3">Subheading</option>
          <option value="quote">Quote</option>
        </select>
        {button('Bold', <Bold size={16} />, () => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'bold'), marks.bold)}
        {button('Italic', <Italic size={16} />, () => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'italic'), marks.italic)}
        {button('Underline', <Underline size={16} />, () => editor.dispatchCommand(FORMAT_TEXT_COMMAND, 'underline'), marks.underline)}
        {button('Bulleted list', <List size={16} />, () =>
          editor.dispatchCommand(block === 'bullet' ? REMOVE_LIST_COMMAND : INSERT_UNORDERED_LIST_COMMAND, undefined), block === 'bullet')}
        {button('Numbered list', <ListOrdered size={16} />, () =>
          editor.dispatchCommand(block === 'number' ? REMOVE_LIST_COMMAND : INSERT_ORDERED_LIST_COMMAND, undefined), block === 'number')}
        {button('Link', <LinkIcon size={16} />, () => {
          setLinkError('')
          setLinkInput(linkInput === null ? currentLink : null)
        }, Boolean(currentLink))}
        {button('Undo', <Undo2 size={16} />, () => editor.dispatchCommand(UNDO_COMMAND, undefined))}
        {button('Redo', <Redo2 size={16} />, () => editor.dispatchCommand(REDO_COMMAND, undefined))}
      </div>
      {linkInput !== null && (
        <div className="ctc-text__link">
          <input
            type="text"
            autoFocus
            aria-label="Link address"
            placeholder="https://… or /tours"
            value={linkInput}
            onChange={(e) => setLinkInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                applyLink()
              }
              if (e.key === 'Escape') setLinkInput(null)
            }}
          />
          <button type="button" className="ctc-btn" onClick={applyLink}>
            Apply link
          </button>
          {currentLink && (
            <button
              type="button"
              className="ctc-btn"
              onClick={() => {
                editor.update(() => {
                  const selection = $getSelection()
                  const link = $isRangeSelection(selection) ? $findLink(selection.anchor.getNode()) : null
                  if (link) $removeLink(link)
                })
                setLinkInput(null)
              }}
            >
              Remove link
            </button>
          )}
          <p>{linkError || (currentLink ? '' : 'Select the words to link first, then apply.')}</p>
        </div>
      )}
    </>
  )
}

function $loadHtml(editor: LexicalEditor, html: string) {
  const dom = new DOMParser().parseFromString(html.replace(/>\s+</g, '><'), 'text/html')
  const root = $getRoot()
  root.clear()
  root.append(...$generateNodesFromDOM(editor, dom))
}

/** Reports text loaded from the built-in copy, so it is saved even if nothing else is typed. */
const ReportInitial: React.FC<{ onChange: (state: SerializedEditorState) => void }> = ({ onChange }) => {
  const [editor] = useLexicalComposerContext()
  const report = useRef(onChange)
  useEffect(() => {
    report.current(editor.getEditorState().toJSON())
  }, [editor])
  return null
}

interface Props {
  value?: SerializedEditorState | null
  /** HTML to start from when there is no saved value yet. */
  startFrom?: string
  /** Report the starting text at once, so it is saved even if nothing is typed. */
  reportStart?: boolean
  onChange: (state: SerializedEditorState) => void
}

export const PageTextEditor: React.FC<Props> = ({ value, startFrom, reportStart = true, onChange }) => {
  // The editor owns the text after it mounts; later props must not reset what is being typed.
  const [initial] = useState(() => ({ value, startFrom: value ? undefined : startFrom }))
  const unsupported = unsupportedTypes(initial.value)

  if (unsupported.length > 0) {
    return (
      <p className="ctc-text__notice">
        This text contains items this editor cannot show ({unsupported.join(', ')}), so editing is off to keep them
        safe. It is still shown on the website.
      </p>
    )
  }

  return (
    <LexicalComposer
      initialConfig={{
        namespace: 'page-text',
        nodes: NODES,
        theme: {
          text: { underline: 'ctc-text__underline' },
          list: { nested: { listitem: 'ctc-text__nested' } },
        },
        editorState: initial.value?.root?.children?.length
          ? JSON.stringify(initial.value)
          : initial.startFrom
            ? (editor: LexicalEditor) => $loadHtml(editor, initial.startFrom!)
            : undefined,
        onError: (error: Error) => console.error('[PageTextEditor]', error),
      }}
    >
      <div className="ctc-text">
        <Toolbar />
        <RichTextPlugin
          contentEditable={<ContentEditable className="ctc-text__content" aria-label="Page text" />}
          placeholder={<p className="ctc-text__placeholder">Write the page text here…</p>}
          ErrorBoundary={LexicalErrorBoundary}
        />
        <HistoryPlugin />
        <ListPlugin />
        <OnChangePlugin ignoreSelectionChange onChange={(state) => onChange(state.toJSON())} />
        {reportStart && initial.startFrom && <ReportInitial onChange={onChange} />}
      </div>
    </LexicalComposer>
  )
}

export default PageTextEditor
