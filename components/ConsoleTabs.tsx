'use client'

const CONSOLES = [
  'Todos',
  'Nintendo Switch',
  'Nintendo Switch 2',
  'PS5',
  'PS4',
  'PS3',
  'Super Nintendo',
  'GBA',
  'DS+',
]

interface ConsoleTabsProps {
  selected: string
  onSelect: (c: string) => void
}

export default function ConsoleTabs({ selected, onSelect }: ConsoleTabsProps) {
  return (
    <div
      className="px-6 mt-6 overflow-x-auto"
      style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}
    >
      <div className="flex gap-1 min-w-max">
        {CONSOLES.map((c) => {
          const isActive = selected === c
          return (
            <button
              key={c}
              onClick={() => onSelect(c)}
              className="px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors cursor-pointer bg-transparent border-0"
              style={{
                color: isActive ? '#ffffff' : '#555555',
                borderBottom: isActive ? '2px solid #5bff8a' : '2px solid transparent',
                paddingBottom: isActive ? '10px' : '10px',
              }}
            >
              {c}
            </button>
          )
        })}
      </div>
    </div>
  )
}
