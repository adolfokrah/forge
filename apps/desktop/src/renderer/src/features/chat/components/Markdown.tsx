import { memo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { videoEmbedUrl } from '@shared/video-embed'
import { MARKDOWN } from '../lib/classes'
import { MarkdownMedia } from './MarkdownMedia'

/**
 * Formats agent replies: bold, lists, headings, tables, code. Raw HTML in the
 * text is not rendered (react-markdown escapes it), and links open in the browser.
 * Images and videos in the project show in place (see MarkdownMedia).
 */
function MarkdownView({
  text,
  projectId
}: {
  text: string
  projectId?: string
}): React.JSX.Element {
  return (
    <div className={MARKDOWN}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // A bare YouTube or Vimeo link plays in place, with the link under it.
          a: ({ href, children }) => (
            <>
              {href && children === href && videoEmbedUrl(href) && (
                <MarkdownMedia projectId={projectId} src={href} alt="" />
              )}
              <a href={href} target="_blank" rel="noreferrer">
                {children}
              </a>
            </>
          ),
          img: ({ src, alt }) =>
            typeof src === 'string' && src ? (
              <MarkdownMedia projectId={projectId} src={src} alt={alt ?? ''} />
            ) : null
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  )
}

/** Only re-formats when its text (or project) changes (a streaming reply re-formats just the new part's block). */
export const Markdown = memo(MarkdownView)
