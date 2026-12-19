import type { HarnessInfo, HarnessMeta } from '@shared/models'

// The harnesses' info as the main process sends it, for renderer tests.

const info = (
  id: string,
  meta: Omit<HarnessMeta, 'tile'>,
  apiKey: HarnessInfo['apiKey'] = null,
  terminalSignIn = !!apiKey,
  providers: HarnessInfo['providers'] = null
): HarnessInfo => ({
  id,
  meta: { ...meta, tile: '<svg xmlns="http://www.w3.org/2000/svg"/>' },
  terminalSignIn,
  apiKey,
  providers,
  // Every AI but OpenCode, Grok and Muse reports plan usage.
  usage: !['opencode', 'grok', 'muse'].includes(id)
})

export const HARNESS_INFOS: HarnessInfo[] = [
  info(
    'opencode',
    {
      product: 'OpenCode',
      name: 'OpenCode',
      planName: 'OpenCode',
      maker: 'OpenCode',
      bills: 'OpenCode (free, or your providers)',
      about:
        'Builds with free OpenCode models, or any model provider you connect. Forge downloads OpenCode once (about 65 MB).',
      signInLabel: 'Connect a provider',
      signedOutText: 'Connect a model provider in OpenCode.',
      badge: 'Free models',
      fallback: true
    },
    null,
    true,
    [
      { id: 'chatgpt', label: 'ChatGPT Plus or Pro', kind: 'plan', note: 'Sign in with ChatGPT' },
      { id: 'openrouter', label: 'OpenRouter', kind: 'key', note: 'Hundreds of models' }
    ]
  ),
  info(
    'claude',
    {
      product: 'Claude',
      serves: ['anthropic'],
      name: 'Claude',
      planName: 'Claude',
      maker: 'Claude',
      bills: 'your Claude plan',
      about: 'Builds with Claude. Forge downloads it from Anthropic once (about 190 MB).',
      signInLabel: 'Sign in with Claude',
      signedOutText: 'Sign in with your Claude account, or use your own Anthropic API key.',
      required: true
    },
    { label: 'Anthropic API key', placeholder: 'sk-ant-…' }
  ),
  info(
    'codex',
    {
      product: 'ChatGPT (Codex)',
      serves: ['openai'],
      name: 'ChatGPT (Codex)',
      planName: 'ChatGPT',
      maker: 'ChatGPT',
      bills: 'your ChatGPT plan',
      about: 'Builds with GPT models. Forge downloads Codex from OpenAI once (about 150 MB).',
      signInLabel: 'Sign in with ChatGPT',
      signedOutText: 'Sign in with ChatGPT, or use your own OpenAI API key.'
    },
    { label: 'OpenAI API key', placeholder: 'sk-…' }
  ),
  info('deepseek', {
    product: 'DeepSeek',
    serves: ['deepseek'],
    name: 'DeepSeek',
    planName: 'DeepSeek',
    maker: 'DeepSeek',
    bills: 'your DeepSeek account',
    about: 'Builds with DeepSeek models. Forge downloads DeepSeek Harness once (about 800 MB).',
    signInLabel: 'Sign in with DeepSeek',
    signedOutText: 'Sign in with your DeepSeek account.'
  }),
  info('antigravity', {
    product: 'Gemini',
    serves: ['google'],
    name: 'Gemini (Antigravity)',
    planName: 'Gemini',
    maker: 'Google',
    bills: 'your Google plan',
    about:
      'Builds with Gemini models. Forge downloads Google’s Antigravity CLI once (about 100 MB; Windows about 300 MB).',
    signInLabel: 'Sign in with Google',
    signedOutText: 'Sign in with Google to use Gemini.'
  }),
  info(
    'grok',
    {
      product: 'Grok',
      serves: ['xai'],
      name: 'Grok Build',
      planName: 'Grok',
      maker: 'xAI',
      bills: 'your SuperGrok or X Premium plan',
      about: 'Builds with Grok models. Forge downloads xAI’s Grok Build CLI once (about 200 MB).',
      signInLabel: 'Sign in with Grok',
      signedOutText: 'Sign in with Grok to use its models.'
    },
    null,
    true
  ),
  info(
    'muse',
    {
      product: 'Muse',
      serves: ['meta'],
      name: 'Muse Code',
      planName: 'Muse',
      maker: 'Meta',
      bills: 'your Meta AI plan',
      about:
        'Builds with Meta’s Muse Spark models. Forge downloads Meta’s Muse Code CLI once (about 540 MB).',
      signInLabel: 'Sign in with Meta',
      signedOutText: 'Sign in with your Meta account to use Muse.'
    },
    null,
    true
  )
]
