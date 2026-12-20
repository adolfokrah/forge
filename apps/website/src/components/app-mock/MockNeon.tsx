import { ArrowLeft, ArrowUpRight, Folder, Table, Users } from '@phosphor-icons/react'
import { useState } from 'react'
import { STRADA_PRODUCTS } from '../../content/app-mock'

const SECTIONS = ['Database', 'Storage', 'Accounts'] as const
type Section = (typeof SECTIONS)[number]

const PRODUCTS = [
  ...STRADA_PRODUCTS,
  { photo: 'pair-dark.webp', name: 'Strada Night – Leather', price: '€189' },
  { photo: 'pair-stripes.webp', name: 'Strada Stripe – Canvas', price: '€109' }
]

/** Each table's columns and sample rows, so picking a table shows that table. */
const DATA: Record<string, { cols: string[]; rows: string[][] }> = {
  products: {
    cols: ['name', 'price', 'stock'],
    rows: PRODUCTS.map((p, i) => [p.name, p.price, String(12 + ((i * 7) % 31))])
  },
  orders: {
    cols: ['order', 'customer', 'total', 'status'],
    rows: [
      ['#1042', 'Marta Silva', '€149', 'Paid'],
      ['#1041', 'Joao Pereira', '€268', 'Shipped'],
      ['#1040', 'Inês Costa', '€99', 'Paid'],
      ['#1039', 'Tiago Alves', '€179', 'Delivered'],
      ['#1038', 'Marta Silva', '€169', 'Delivered']
    ]
  },
  customers: {
    cols: ['name', 'email', 'orders'],
    rows: [
      ['Marta Silva', 'marta@example.com', '3'],
      ['Joao Pereira', 'joao@example.com', '1'],
      ['Inês Costa', 'ines@example.com', '2'],
      ['Tiago Alves', 'tiago@example.com', '1']
    ]
  }
}
const TABLES = Object.keys(DATA)
const PHOTOS = [
  'model-grey.webp', 'model-stool.webp', 'model-orange.webp', 'model-white.webp', 'pair-red.webp',
  'pair-dark.webp', 'pair-stripes.webp', 'run-bridge.webp', 'run-sunset.webp'
]
const PEOPLE = [
  ['Marta Silva', 'marta@example.com', 'Dec 19'],
  ['Joao Pereira', 'joao@example.com', 'Dec 18'],
  ['Inês Costa', 'ines@example.com', 'Dec 16'],
  ['Tiago Alves', 'tiago@example.com', 'Dec 12']
]

const CELL = 'truncate border-b border-(--am-line) px-3 py-[9px] text-[13.5px]'

/** The Neon tab for Strada, like the app's: its Database, Storage and Accounts, and a way out to Neon. */
export function MockNeon({ onBack }: { onBack: () => void }): React.JSX.Element {
  const [section, setSection] = useState<Section>('Database')
  const [table, setTable] = useState('products')
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-(--am-ink)">
      <div className="flex h-[42px] flex-none items-center border-b border-(--am-line) px-[10px]">
        <button
          type="button"
          className="inline-flex h-[30px] items-center gap-[6px] rounded-[8px] px-[10px] text-[13.5px] text-(--am-muted) hover:bg-(--am-ink-3) hover:text-(--am-paper)"
          onClick={onBack}
        >
          <ArrowLeft className="size-[14px]" /> Back to chat
        </button>
      </div>
      <div className="flex flex-none items-center gap-0.5 border-b border-(--am-line) px-3 py-2">
        {SECTIONS.map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={section === s}
            onClick={() => setSection(s)}
            className={`rounded-[7px] px-3 py-[5px] text-[13.5px] ${section === s ? 'bg-(--am-ink-3) text-(--am-paper)' : 'text-(--am-muted) hover:text-(--am-paper)'}`}
          >
            {s}
          </button>
        ))}
        <span className="flex-1" />
        <span className="inline-flex items-center gap-1 px-2 py-1 text-[13px] text-(--am-muted)">
          Open in Neon <ArrowUpRight className="size-[14px]" />
        </span>
      </div>
      {section === 'Database' && (
        <div className="flex min-h-0 flex-1">
          <div className="w-[170px] flex-none border-r border-(--am-line) p-2">
            <div className="px-2 pt-1 pb-2 text-[12px] font-medium text-(--am-faint)">Tables</div>
            {TABLES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTable(t)}
                className={`flex w-full items-center gap-2 rounded-[7px] px-2 py-[6px] text-left text-[13.5px] ${table === t ? 'bg-(--am-ink-3) text-(--am-paper)' : 'text-(--am-muted) hover:bg-(--am-hover)'}`}
              >
                <Table className="size-[14px] shrink-0" /> {t}
              </button>
            ))}
          </div>
          <div className="no-scrollbar min-w-0 flex-1 overflow-auto">
            <div
              className="grid text-(--am-muted)"
              style={{ gridTemplateColumns: `1.6fr repeat(${DATA[table].cols.length - 1}, minmax(0, 1fr))` }}
            >
              {DATA[table].cols.map((c) => (
                <span key={c} className={`${CELL} bg-(--am-ink-2) font-medium text-(--am-faint)`}>
                  {c}
                </span>
              ))}
              {DATA[table].rows.map((row) => (
                <div key={row[0]} className="contents">
                  {row.map((cell, i) => (
                    <span key={i} className={`${CELL} ${i === 0 ? 'text-(--am-paper)' : ''}`}>
                      {cell}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {section === 'Storage' && (
        <div className="flex min-h-0 flex-1">
          <div className="w-[170px] flex-none border-r border-(--am-line) p-2">
            <div className="px-2 pt-1 pb-2 text-[12px] font-medium text-(--am-faint)">Buckets</div>
            <span className="flex items-center gap-2 rounded-[7px] bg-(--am-ink-3) px-2 py-[6px] text-[13.5px]">
              <Folder className="size-[14px] shrink-0" /> product-photos
            </span>
          </div>
          <div className="no-scrollbar grid min-w-0 flex-1 grid-cols-4 content-start gap-3 overflow-auto p-4">
            {PHOTOS.map((photo) => (
              <div key={photo} className="overflow-hidden rounded-[10px] border border-(--am-line) bg-(--am-ink-2)">
                <div className="h-[120px] bg-cover bg-center" style={{ backgroundImage: `url(/app-mock/${photo})` }} />
                <span className="block truncate px-2.5 py-2 text-[12.5px] text-(--am-muted)">{photo}</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {section === 'Accounts' && (
        <div className="no-scrollbar min-h-0 flex-1 overflow-auto px-5 py-4">
          <div className="mb-3 flex items-center gap-2 text-[13.5px] text-(--am-muted)">
            <Users className="size-[15px]" /> {PEOPLE.length} people have signed up
          </div>
          <div className="overflow-hidden rounded-[10px] border border-(--am-line) bg-(--am-ink-2)">
            {PEOPLE.map(([name, mail, when]) => (
              <div key={mail} className="flex items-center gap-3 border-b border-(--am-line) px-4 py-3 last:border-0">
                <span className="grid size-8 place-items-center rounded-full bg-(--am-ink-3) text-[12.5px]">{name[0]}</span>
                <span className="min-w-0 flex-1">
                  <b className="block text-[14px] font-medium">{name}</b>
                  <small className="block text-[13px] text-(--am-faint)">{mail}</small>
                </span>
                <span className="text-[13px] text-(--am-faint)">Joined {when}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
