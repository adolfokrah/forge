import claude from '@renderer/assets/brands/claude.svg?raw'
import openai from '@renderer/assets/brands/openai.svg?raw'
import deepseek from '@renderer/assets/brands/deepseek.svg?raw'
import gemini from '@renderer/assets/brands/gemini.svg?raw'

const MARKS = { claude, gpt: openai, deepseek, antigravity: gemini } as const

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
      className="inline-flex flex-none items-center justify-center leading-none [&>svg]:block [&>svg]:size-full"
      aria-hidden
      style={{ width: size, height: size }}
      dangerouslySetInnerHTML={{ __html: MARKS[family] }}
    />
  )
}
