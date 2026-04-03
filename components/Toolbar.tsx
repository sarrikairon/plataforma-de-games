'use client'

import { exportGamesUrl } from '../lib/api'

const imgSearchCircle = "https://www.figma.com/api/mcp/asset/2d0aa715-e160-461a-bc7a-f24404e55ec7"
const imgSearchLine   = "https://www.figma.com/api/mcp/asset/84d48df4-f44d-4a52-9179-95f7dbe49980"
const imgChevron      = "https://www.figma.com/api/mcp/asset/11c0f8dd-cb67-4075-bbb5-732135d28347"

interface ToolbarProps {
  search: string
  sort: string
  onSearchChange: (v: string) => void
  onSortChange: (v: string) => void
}

export function ExportButton() {
  const handleExport = () => {
    const a = document.createElement('a')
    a.href = exportGamesUrl()
    a.download = 'games.csv'
    a.click()
  }

  return (
    <button
      onClick={handleExport}
      style={{
        background: '#1c1c1c',
        border: 'none',
        borderRadius: 28,
        height: 40,
        padding: '0 14px',
        color: '#ffffff',
        fontSize: 12.5,
        fontWeight: 700,
        lineHeight: '14.5px',
        whiteSpace: 'nowrap',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        flexShrink: 0,
      }}
    >
      Exportar CSV
    </button>
  )
}

export default function Toolbar({ search, sort, onSearchChange, onSortChange }: ToolbarProps) {
  const sortLabel: Record<string, string> = {
    release:   'Lançamento',
    favorite:  'Favorito',
    price_asc: 'Mais Barato',
  }

  return (
    <div
      style={{
        background: '#0f0f0f',
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        paddingTop: 24,
        paddingLeft: 24,
        paddingRight: 24,
        paddingBottom: 0,
      }}
    >
      {/* Search */}
      <div style={{ flex: '1 0 0', height: 40, minWidth: 180, position: 'relative' }}>
        {/* Search icon */}
        <div
          style={{
            position: 'absolute',
            left: 15,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 14,
            height: 14,
            pointerEvents: 'none',
          }}
        >
          <div style={{ position: 'absolute', top: '12.5%', left: '12.5%', right: '20.83%', bottom: '20.83%' }}>
            <img src={imgSearchCircle} alt="" style={{ width: '100%', height: '100%', display: 'block' }} />
          </div>
          <div style={{ position: 'absolute', top: '69.37%', left: '69.37%', right: '12.5%', bottom: '12.5%' }}>
            <img src={imgSearchLine} alt="" style={{ width: '100%', height: '100%', display: 'block' }} />
          </div>
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Buscar jogo..."
          style={{
            width: '100%',
            height: '100%',
            background: '#1c1c1c',
            border: 'none',
            borderRadius: 24,
            paddingLeft: 38,
            paddingRight: 15,
            color: '#ffffff',
            fontSize: 14,
            fontWeight: 400,
            outline: 'none',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {/* Sort */}
      <div style={{ position: 'relative', height: 40, flexShrink: 0 }}>
        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          style={{
            appearance: 'none',
            WebkitAppearance: 'none',
            background: '#1c1c1c',
            border: 'none',
            borderRadius: 28,
            height: 40,
            paddingLeft: 14,
            paddingRight: 34,
            color: '#ffffff',
            fontSize: 12.5,
            fontWeight: 700,
            lineHeight: '14.5px',
            outline: 'none',
            cursor: 'pointer',
          }}
        >
          <option value="release">Lançamento</option>
          <option value="favorite">Favorito</option>
          <option value="price_asc">Mais Barato</option>
        </select>
        {/* Chevron icon */}
        <div
          style={{
            position: 'absolute',
            right: 14,
            top: '50%',
            transform: 'translateY(-50%)',
            width: 12,
            height: 12,
            pointerEvents: 'none',
          }}
        >
          <div style={{ position: 'absolute', top: '37.5%', left: '25%', right: '25%', bottom: '37.5%' }}>
            <img src={imgChevron} alt="" style={{ width: '100%', height: '100%', display: 'block' }} />
          </div>
        </div>
      </div>

      <ExportButton />
    </div>
  )
}
