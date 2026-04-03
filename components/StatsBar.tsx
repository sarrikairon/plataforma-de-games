'use client'

import { Stats } from '../lib/types'

interface StatsBarProps {
  stats: Stats | null
}

function StatCard({ label, value, valueColor }: { label: string; value: string; valueColor?: string }) {
  return (
    <div
      className="flex-1 rounded-2xl"
      style={{
        border: '1px solid rgba(255,255,255,0.07)',
        padding: '25px',
        background: '#0f0f0f',
      }}
    >
      <p
        className="mb-2 font-semibold tracking-widest"
        style={{ fontSize: '10.4px', color: '#555', textTransform: 'uppercase' }}
      >
        {label}
      </p>
      <p
        className="font-bold"
        style={{ fontSize: '24px', color: valueColor || '#ffffff' }}
      >
        {value}
      </p>
    </div>
  )
}

export default function StatsBar({ stats }: StatsBarProps) {
  const fmt = (v: number) =>
    v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  return (
    <div className="flex gap-3 px-6 mt-4">
      <StatCard
        label="Total de Jogos"
        value={stats ? String(stats.totalGames) : '—'}
      />
      <StatCard
        label="Valor de Mercado"
        value={stats ? fmt(stats.marketValue) : '—'}
      />
      <StatCard
        label="Valor Gasto"
        value={stats ? fmt(stats.paidValue) : '—'}
      />
      <StatCard
        label="Wishlist %"
        value={stats ? `${stats.wishlistPercent}%` : '—'}
        valueColor="#5bff8a"
      />
    </div>
  )
}
