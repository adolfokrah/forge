import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

/**
 * Formats agent replies: bold, lists, headings, tables, code. Raw HTML in the
 * text is not rendered (react-markdown escapes it), and links open in the browser.
 */
export function Markdown({ text }: { text: string }): React.JSX.Element {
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
