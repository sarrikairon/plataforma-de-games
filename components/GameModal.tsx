'use client'

import { useState, useEffect } from 'react'
import { Game } from '../lib/types'

const CONSOLES = [
  'Nintendo Switch',
  'Nintendo Switch 2',
  'PS5',
  'PS4',
  'PS3',
  'Super Nintendo',
  'GBA',
  'DS',
  'Wii',
  'Wii U',
]

interface GameModalProps {
  open: boolean
  game?: Game | null
  onClose: () => void
  onSave: (data: Omit<Game, 'id'> | Partial<Game>) => Promise<void>
}

const defaultForm = {
  name: '',
  console: 'Nintendo Switch',
  status: 'want' as 'have' | 'want',
  pricePaid: '',
  marketPrice: '',
  coverUrl: '',
  releaseYear: '',
  metacritic: '',
  favorite: false,
}

export default function GameModal({ open, game, onClose, onSave }: GameModalProps) {
  const [form, setForm] = useState(defaultForm)
  const [loading, setLoading] = useState(false)
  const [igdbToast, setIgdbToast] = useState(false)

  useEffect(() => {
    if (game) {
      setForm({
        name: game.name,
        console: game.console,
        status: game.status,
        pricePaid: game.pricePaid != null ? String(game.pricePaid) : '',
        marketPrice: game.marketPrice != null ? String(game.marketPrice) : '',
        coverUrl: game.coverUrl || '',
        releaseYear: game.releaseYear != null ? String(game.releaseYear) : '',
        metacritic: game.metacritic != null ? String(game.metacritic) : '',
        favorite: game.favorite,
      })
    } else {
      setForm(defaultForm)
    }
  }, [game, open])

  if (!open) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      await onSave({
        name: form.name,
        console: form.console,
        status: form.status,
        pricePaid: form.pricePaid ? parseFloat(form.pricePaid) : undefined,
        marketPrice: form.marketPrice ? parseFloat(form.marketPrice) : undefined,
        coverUrl: form.coverUrl || undefined,
        releaseYear: form.releaseYear ? parseInt(form.releaseYear) : undefined,
        metacritic: form.metacritic ? parseInt(form.metacritic) : undefined,
        favorite: form.favorite,
      })
      onClose()
    } finally {
      setLoading(false)
    }
  }

  const handleIgdb = async () => {
    try {
      const res = await fetch(`/api/igdb/cover?name=${encodeURIComponent(form.name)}`)
      const data = await res.json()
      if (data.message) {
        setIgdbToast(true)
        setTimeout(() => setIgdbToast(false), 3000)
      }
    } catch {
      setIgdbToast(true)
      setTimeout(() => setIgdbToast(false), 3000)
    }
  }

  const inputStyle: React.CSSProperties = {
    background: '#2a2a2a',
    border: '1px solid rgba(255,255,255,0.07)',
    color: '#fff',
    borderRadius: '8px',
    padding: '8px 12px',
    width: '100%',
    fontSize: '14px',
    outline: 'none',
  }

  const labelStyle: React.CSSProperties = {
    color: '#999',
    fontSize: '12px',
    marginBottom: '4px',
    display: 'block',
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.8)' }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className="w-full max-w-md rounded-2xl overflow-hidden"
        style={{ background: '#1c1c1c', maxHeight: '90vh', overflowY: 'auto' }}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.07)' }}
        >
          <h2 className="text-white font-semibold text-lg">
            {game ? 'Editar Jogo' : 'Adicionar Jogo'}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors cursor-pointer bg-transparent border-0 text-xl leading-none"
          >
            ×
          </button>
        </div>

        {/* Toast */}
        {igdbToast && (
          <div
            className="mx-6 mt-4 p-3 rounded-lg text-sm"
            style={{ background: 'rgba(91,255,138,0.1)', color: '#5bff8a', border: '1px solid rgba(91,255,138,0.2)' }}
          >
            IGDB: configure sua API key no servidor
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-6 py-4 flex flex-col gap-4">
          {/* Name */}
          <div>
            <label style={labelStyle}>Nome *</label>
            <input
              required
              type="text"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              style={inputStyle}
              placeholder="Ex: The Legend of Zelda"
            />
          </div>

          {/* Console */}
          <div>
            <label style={labelStyle}>Console *</label>
            <select
              required
              value={form.console}
              onChange={(e) => setForm({ ...form, console: e.target.value })}
              style={inputStyle}
            >
              {CONSOLES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          {/* Status */}
          <div>
            <label style={labelStyle}>Status</label>
            <div className="flex gap-2">
              {(['have', 'want'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setForm({ ...form, status: s })}
                  className="flex-1 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer border"
                  style={{
                    background: form.status === s ? (s === 'have' ? 'rgba(91,255,138,0.15)' : 'rgba(250,204,21,0.15)') : 'transparent',
                    color: form.status === s ? (s === 'have' ? '#5bff8a' : '#facc15') : '#555',
                    borderColor: form.status === s ? (s === 'have' ? 'rgba(91,255,138,0.4)' : 'rgba(250,204,21,0.4)') : 'rgba(255,255,255,0.07)',
                  }}
                >
                  {s === 'have' ? 'Tenho' : 'Quero'}
                </button>
              ))}
            </div>
          </div>

          {/* Prices */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label style={labelStyle}>Preço Pago (R$)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.pricePaid}
                onChange={(e) => setForm({ ...form, pricePaid: e.target.value })}
                style={inputStyle}
                placeholder="0.00"
              />
            </div>
            <div className="flex-1">
              <label style={labelStyle}>Preço de Mercado (R$)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.marketPrice}
                onChange={(e) => setForm({ ...form, marketPrice: e.target.value })}
                style={inputStyle}
                placeholder="0.00"
              />
            </div>
          </div>

          {/* Cover URL */}
          <div>
            <label style={labelStyle}>URL da Capa</label>
            <div className="flex gap-2">
              <input
                type="url"
                value={form.coverUrl}
                onChange={(e) => setForm({ ...form, coverUrl: e.target.value })}
                style={{ ...inputStyle, flex: 1 }}
                placeholder="https://..."
              />
              <button
                type="button"
                onClick={handleIgdb}
                className="px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer transition-opacity hover:opacity-80"
                style={{ background: '#2a2a2a', color: '#5bff8a', border: '1px solid rgba(91,255,138,0.3)', flexShrink: 0 }}
              >
                Buscar via IGDB
              </button>
            </div>
          </div>

          {/* Year & Metacritic */}
          <div className="flex gap-3">
            <div className="flex-1">
              <label style={labelStyle}>Ano de Lançamento</label>
              <input
                type="number"
                min="1970"
                max="2030"
                value={form.releaseYear}
                onChange={(e) => setForm({ ...form, releaseYear: e.target.value })}
                style={inputStyle}
                placeholder="Ex: 2023"
              />
            </div>
            <div className="flex-1">
              <label style={labelStyle}>Nota Metacritic</label>
              <input
                type="number"
                min="0"
                max="100"
                value={form.metacritic}
                onChange={(e) => setForm({ ...form, metacritic: e.target.value })}
                style={inputStyle}
                placeholder="0–100"
              />
            </div>
          </div>

          {/* Favorite */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.favorite}
              onChange={(e) => setForm({ ...form, favorite: e.target.checked })}
              className="rounded"
              style={{ accentColor: '#5bff8a', width: '16px', height: '16px' }}
            />
            <span style={{ color: '#999', fontSize: '14px' }}>Favorito</span>
          </label>

          {/* Actions */}
          <div className="flex gap-3 pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.07)' }}>
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl text-sm font-medium cursor-pointer transition-colors hover:opacity-80"
              style={{ background: 'transparent', color: '#999', border: '1px solid rgba(255,255,255,0.07)' }}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 rounded-xl text-sm font-semibold cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-50"
              style={{ background: '#5bff8a', color: '#000' }}
            >
              {loading ? 'Salvando...' : game ? 'Salvar' : 'Adicionar'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
