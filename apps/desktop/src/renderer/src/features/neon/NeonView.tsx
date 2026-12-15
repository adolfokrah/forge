import { ArrowUpRight } from 'lucide-react'
import { Button } from '@renderer/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@renderer/components/ui/tabs'
import { DatabaseView } from '@renderer/features/database/DatabaseView'
import { FilesView } from './FilesView'
import { AccountsView } from './AccountsView'
import { SECTIONS, type Section } from './lib/constants'
import { useNeonView } from './hooks/useNeonView'

/**
 * The Neon page (frames split-neon*): everything the site keeps in Neon, one section at a
 * time (Database, Storage, Accounts), and a way out to Neon.
 */
export function NeonView({ projectId }: { projectId: string }): React.JSX.Element {
  const { section, setSection, openNeon } = useNeonView()
  return (
    <Tabs
      value={section}
      onValueChange={(v) => setSection(v as Section)}
      className="min-h-0 flex-1 gap-0 bg-ink"
    >
      <div className="app-drag flex flex-none items-center gap-[2px] border-b border-line px-3 py-2 pr-[calc(12px+var(--window-controls))]">
        <TabsList
          aria-label="Neon sections"
          className="h-auto gap-[2px] bg-transparent p-0 group-data-[orientation=horizontal]/tabs:h-auto"
        >
          {SECTIONS.map((s) => (
            <TabsTrigger
              key={s.id}
              value={s.id}
              className="h-auto flex-none rounded-[7px] border-0 px-3 py-[5px] text-[13.5px] leading-[19px] font-normal group-data-[variant=default]/tabs-list:data-[state=active]:shadow-none text-text-muted group-data-[orientation=horizontal]/tabs:after:hidden hover:text-paper data-[state=active]:bg-ink-3 data-[state=active]:text-paper dark:text-text-muted dark:hover:text-paper dark:data-[state=active]:border-transparent dark:data-[state=active]:bg-ink-3 dark:data-[state=active]:text-paper"
            >
              {s.label}
            </TabsTrigger>
          ))}
        </TabsList>
        <span className="flex-1" />
        <Button
          variant="ghost"
          size="sm"
          className="h-auto px-2 py-1 text-[13px] text-text-muted"
          onClick={openNeon}
        >
          Open in Neon <ArrowUpRight className="size-[14px]" strokeWidth={1.8} />
        </Button>
      </div>
      {SECTIONS.map((s) => (
        <TabsContent key={s.id} value={s.id} className="flex min-h-0 flex-col">
          {s.id === 'database' ? (
            <DatabaseView projectId={projectId} />
          ) : s.id === 'files' ? (
            <FilesView projectId={projectId} />
          ) : (
            <AccountsView projectId={projectId} />
          )}
        </TabsContent>
      ))}
    </Tabs>
  )
}
