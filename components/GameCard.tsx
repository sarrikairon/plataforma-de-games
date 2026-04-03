'use client'

import { useState } from 'react'
import { Game } from '../lib/types'

interface GameCardProps {
  game: Game
  onEdit: (game: Game) => void
  onDelete: (id: number) => void
  onAcquire: (id: number) => void
}

function metacriticColor(score: number) {
  if (score >= 80) return '#5bff8a'
  if (score >= 60) return '#facc15'
  return '#ef4444'
}

export default function GameCard({ game, onEdit, onDelete, onAcquire }: GameCardProps) {
  const [hovered, setHovered] = useState(false)
  const isHave = game.status === 'have'

  const isHorizontal = game.console === 'Super Nintendo'
  const coverW = isHorizontal
    ? (hovered ? 210 : 190)
    : (hovered ? 144 : 128)
  const coverRadius = hovered ? 4.5 : 4

  return (
    <div
      style={{
        width: '100%',
        aspectRatio: '1 / 1',
        borderRadius: 16,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        isolation: 'isolate',
        position: 'relative',
        cursor: 'pointer',
        background: isHave ? '#1c1c1c' : 'transparent',
        border: isHave ? 'none' : '1px solid rgba(255,255,255,0.07)',
        padding: isHave ? 0 : 1,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* TOP — nome + badge metacritic */}
      <div style={{ flexShrink: 0, width: '100%', zIndex: 3, position: 'relative' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          overflow: 'hidden',
          padding: 14,
        }}>
          <span style={{
            color: '#ffffff',
            fontSize: 14,
            fontWeight: 400,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: 'calc(100% - 48px)',
            lineHeight: 'normal',
          }}>
            {game.name}
          </span>

          {game.metacritic != null && (
            <div style={{
              background: metacriticColor(game.metacritic),
              height: 22,
              minWidth: 32,
              paddingLeft: 8,
              paddingRight: 8,
              borderRadius: 3,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}>
              <span style={{
                color: '#000000',
                fontSize: 11.5,
                fontWeight: 700,
                lineHeight: '17.28px',
                whiteSpace: 'nowrap',
              }}>
                {game.metacritic}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* MIDDLE — capa */}
      <div style={{
        flex: '1 0 0',
        width: '100%',
        borderRadius: 5,
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        zIndex: 2,
      }}>
        {game.coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={game.coverUrl}
            alt={game.name}
            style={{
              width: 'auto',
              height: 'auto',
              maxWidth: coverW,
              maxHeight: isHorizontal ? (hovered ? 150 : 135) : (hovered ? 233 : 207),
              borderRadius: coverRadius,
              flexShrink: 0,
              display: 'block',
              transition: 'max-width 0.2s ease, max-height 0.2s ease, box-shadow 0.2s ease',
              boxShadow: hovered ? '0px 9px 26px 0px rgba(0,0,0,0.35)' : 'none',
              pointerEvents: 'none',
            }}
          />
        ) : (
          <div style={{
            width: coverW,
            height: coverW * 1.4,
            borderRadius: coverRadius,
            background: '#2a2a2a',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: 'width 0.2s ease',
            boxShadow: hovered ? '0px 9px 26px 0px rgba(0,0,0,0.35)' : 'none',
          }}>
            <span style={{ color: '#555', fontSize: 22, fontWeight: 700 }}>
              {game.name.split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase()}
            </span>
          </div>
        )}
      </div>

      {/* BOTTOM — console */}
      <div style={{ flexShrink: 0, width: '100%', zIndex: 1, position: 'relative' }}>
        <div style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          paddingBottom: 14,
          paddingTop: 12,
          paddingLeft: 14,
          paddingRight: 14,
        }}>
          <span style={{
            color: '#999999',
            fontSize: 11.2,
            fontWeight: 400,
            lineHeight: '16.8px',
            letterSpacing: 0,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}>
            {game.console}
          </span>
          {game.favorite && (
            <span style={{ color: '#facc15', fontSize: 12, flexShrink: 0 }}>★</span>
          )}
        </div>
      </div>
    </div>
  )
}
