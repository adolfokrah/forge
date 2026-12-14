import claude from '@renderer/assets/brands/claude.svg?raw'
import openai from '@renderer/assets/brands/openai.svg?raw'
import deepseek from '@renderer/assets/brands/deepseek.svg?raw'
import antigravity from '@renderer/assets/brands/antigravity.svg?raw'

const MARKS = { claude, gpt: openai, deepseek, antigravity } as const

/**
 * Provider mark for a model family. The SVGs are bundled local files (not user input),
 * inlined so the OpenAI mark follows the text color in both themes.
 */
export function BrandIcon({
  family,
  size = 14
}: {
  family: keyof typeof MARKS
  size?: number
}): React.JSX.Element {
  return (
    <span
      className="brand-icon"
      aria-hidden
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: MARKS[family] }}
    />
  )
}
