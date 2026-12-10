import { memo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

/**
 * Formats agent replies: bold, lists, headings, tables, code. Raw HTML in the
 * text is not rendered (react-markdown escapes it), and links open in the browser.
 */
function MarkdownView({ text }: { text: string }): React.JSX.Element {
  return (
    <div className="md">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ href, children }) => (
            <a href={href} target="_blank" rel="noreferrer" className="link">
              {children}
            </a>
          )
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  )
}

/** Only re-formats when its text changes (a streaming reply re-formats just the new part's block). */
export const Markdown = memo(MarkdownView)
