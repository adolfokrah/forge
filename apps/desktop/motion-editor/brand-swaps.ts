// The editor is built from the video editor's own source (Apache-2.0). A few of its files
// show another brand, send usage data or need a line to Forge; these swaps change only those spots at build time,
// so the source itself stays untouched. Each swap must match: brand-swaps.test.ts checks
// them against the installed source, so a version bump that moves one fails loudly.

export interface BrandSwap {
  /** The source file, relative to the package's src folder. */
  file: string
  /** The exact text to find, and what goes in its place. */
  find: string
  replace: string
}

export const BRAND_SWAPS: BrandSwap[] = [
  {
    // The header's logo and wordmark become Forge Motion.
    file: 'components/ui/HyperframesLogo.tsx',
    find: 'export function HyperframesLogo() {',
    replace:
      'export function HyperframesLogo() {\n  return <span className="text-[13px] font-semibold select-none">Forge Motion</span>;\n}\nexport function __OriginalLogo() {'
  },
  {
    // "Open in the desktop app" / "Get the desktop app".
    file: 'components/OpenInDesktopButton.tsx',
    find: 'export function OpenInDesktopButton(',
    replace:
      'export function OpenInDesktopButton(_props?: unknown) {\n  return null;\n}\nexport function __OriginalOpenInDesktop('
  },
  {
    // Uploads the video to the editor maker's servers to share it.
    file: 'components/share/QuickShare.tsx',
    find: 'export function QuickShare({ beforeShare }: { beforeShare?: () => Promise<void> }) {',
    replace:
      'export function QuickShare(_props: { beforeShare?: () => Promise<void> }) {\n  return null;\n}\nexport function __OriginalQuickShare({ beforeShare }: { beforeShare?: () => Promise<void> }) {'
  },
  {
    // The "how likely are you to recommend…" card.
    file: 'components/feedback/StudioFeedbackCard.tsx',
    find: 'export const StudioFeedbackCard = memo(function StudioFeedbackCard() {',
    replace:
      'export const StudioFeedbackCard = memo(function StudioFeedbackCard() {\n  return null;'
  },
  {
    // Rows and cards that point to the desktop app.
    file: 'components/desktop-card/desktopCardStore.ts',
    find: 'export function canShowDesktopUpsell(',
    replace:
      'export function canShowDesktopUpsell(..._args: unknown[]): boolean {\n  return false;\n}\nexport function __originalCanShowDesktopUpsell('
  },
  {
    file: 'components/desktop-card/desktopCardStore.ts',
    find: 'export function canAutoOpenDesktopCard(',
    replace:
      'export function canAutoOpenDesktopCard(..._args: unknown[]): boolean {\n  return false;\n}\nexport function __originalCanAutoOpenDesktopCard('
  },
  {
    // No usage data leaves Forge.
    file: 'telemetry/client.ts',
    find: 'export function shouldTrack(): boolean {',
    replace: 'export function shouldTrack(): boolean {\n  return false;'
  },
  {
    // Tells Forge what's selected (bridge.ts passes it on), so the person can ask the AI about it.
    file: 'hooks/useStudioSelectionPublisher.ts',
    find: 'function putSelection(projectId: string, selection: unknown, signal?: AbortSignal): Promise<void> {',
    replace:
      "function putSelection(projectId: string, selection: unknown, signal?: AbortSignal): Promise<void> {\n  window.dispatchEvent(new CustomEvent('forge:selection', { detail: selection }));"
  },
  {
    // Point and prompt: the person isn't a video editor. The video, its timeline and the
    // scenes and assets on the left stay; the controls column goes. Selecting something in
    // the video or on the timeline adds it to Forge's chat (like Artifacts) and the AI makes
    // the change. Exported files are on the left too.
    file: 'components/dock/dockLayout.ts',
    find: 'const DEFAULT_LEFT = ["compositions", "assets", "code", "catalog"] as const;\nconst DEFAULT_RIGHT = ["design", "layers", "renders", "variables", "motionBlur"] as const;',
    replace:
      'const DEFAULT_LEFT = ["compositions", "assets", "renders", "catalog"] as const;\nconst DEFAULT_RIGHT = [] as const;'
  },
  {
    // The editor opens its controls on its own when something is selected; in Forge the
    // chat makes the change, so the controls (and the code) never open.
    file: 'components/dock/dockLayoutStore.ts',
    find: '  activatePanel: (id) => {\n',
    replace:
      '  activatePanel: (id) => {\n    if (["design", "layers", "variables", "motionBlur", "code", "slideshow"].includes(id)) return;\n'
  },
  {
    // The editor's header (project name, capture, inspector, window menu, export): Forge's
    // Motion bar above the video does what people need (videos, export).
    file: 'components/StudioHeader.tsx',
    find: 'export const StudioHeader = memo(function StudioHeader({',
    replace:
      'export const StudioHeader = memo(function StudioHeader(_props: Record<string, unknown>) {\n  return null;\n});\nexport const __OriginalStudioHeader = memo(function StudioHeader({'
  },
  {
    // Snapping, guides and grid tools over the video.
    file: 'components/editor/SnapToolbar.tsx',
    find: 'export const SnapToolbar = memo(function SnapToolbar() {',
    replace: 'export const SnapToolbar = memo(function SnapToolbar() {\n  return null;'
  },
  {
    // Several layers selected at once (Shift-click or a drag box): Forge hears all of them,
    // so each becomes a chip in the chat (bridge.ts).
    file: 'hooks/useDomEditSession.ts',
    find: 'import { useCallback } from "react";',
    replace:
      'import { useCallback, useEffect } from "react";\nimport { buildStudioSelectionSnapshot } from "../utils/studioSelectionSnapshot";\nimport { usePlayerStore } from "../player";'
  },
  {
    file: 'hooks/useDomEditSession.ts',
    find: '  // ── GSAP cache (hoisted so both useGsapScriptCommits and useDomEditWiring share the same instance) ──',
    replace:
      '  useEffect(() => {\n    if (!projectId) return;\n    const currentTime = usePlayerStore.getState().currentTime;\n    const detail = domEditGroupSelections.map((selection) =>\n      buildStudioSelectionSnapshot({ projectId, selection, currentTime }),\n    );\n    window.dispatchEvent(new CustomEvent("forge:group-selection", { detail }));\n  }, [domEditGroupSelections, projectId]);\n  // ── GSAP cache (hoisted so both useGsapScriptCommits and useDomEditWiring share the same instance) ──'
  },
  {
    // Forge sets light or dark for the editor, so its own toggle is hidden.
    file: 'main.tsx',
    find: '<ShowThemeToggle.Provider value>',
    replace: '<ShowThemeToggle.Provider value={false}>'
  }
]

/** The source with every swap for this file applied; files without swaps come back as they are. */
export function applyBrandSwaps(file: string, code: string, swaps = BRAND_SWAPS): string {
  let out = code
  for (const swap of swaps) {
    if (!file.endsWith(swap.file)) continue
    out = out.replace(swap.find, swap.replace)
  }
  return out
}

/** The swapped files a build never changed (it must change every one of them). */
export function unappliedSwapFiles(changed: Set<string>, swaps = BRAND_SWAPS): string[] {
  return [...new Set(swaps.map((s) => s.file))].filter((f) => !changed.has(f))
}
