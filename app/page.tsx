'use client'

import { useState, useEffect, useCallback } from 'react'
import { Game, Stats } from '../lib/types'
import { fetchGames, fetchStats, createGame, updateGame, deleteGame } from '../lib/api'
import Header from '../components/Header'
import StatsBar from '../components/StatsBar'
import ConsoleTabs from '../components/ConsoleTabs'
import Toolbar from '../components/Toolbar'
import GameCard from '../components/GameCard'
import GameModal from '../components/GameModal'

export default function Home() {
  const [games, setGames] = useState<Game[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [search, setSearch] = useState('')
  const [selectedConsole, setSelectedConsole] = useState('Todos')
  const [sort, setSort] = useState('release')
  const [modalOpen, setModalOpen] = useState(false)
  const [editingGame, setEditingGame] = useState<Game | null>(null)
  const [loading, setLoading] = useState(true)

  const loadData = useCallback(async () => {
    try {
      const [gamesData, statsData] = await Promise.all([
        fetchGames({ search, console: selectedConsole, sort }),
        fetchStats(),
      ])
      setGames(gamesData)
      setStats(statsData)
    } catch (err) {
      console.error('Failed to load data:', err)
    } finally {
      setLoading(false)
    }
  }, [search, selectedConsole, sort])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSave = async (data: Omit<Game, 'id'> | Partial<Game>) => {
    if (editingGame) {
      await updateGame(editingGame.id, data)
    } else {
      await createGame(data as Omit<Game, 'id'>)
    }
    await loadData()
  }

  const handleDelete = async (id: number) => {
    if (!confirm('Excluir este jogo?')) return
    await deleteGame(id)
    await loadData()
  }

  const handleAcquire = async (id: number) => {
    await updateGame(id, { status: 'have' })
    await loadData()
  }

  const handleEdit = (game: Game) => {
    setEditingGame(game)
    setModalOpen(true)
  }

  const handleOpenAdd = () => {
    setEditingGame(null)
    setModalOpen(true)
  }

  return (
    <div style={{ background: '#0f0f0f', minHeight: '100vh' }}>
      <Header onAddGame={handleOpenAdd} />

      <div style={{ paddingTop: '72px' }}>
        <StatsBar stats={stats} />
        <ConsoleTabs selected={selectedConsole} onSelect={setSelectedConsole} />
        <Toolbar
          search={search}
          sort={sort}
          onSearchChange={setSearch}
          onSortChange={setSort}
        />

        {/* Game Grid */}
        <div style={{ padding: 24 }}>
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 0' }}>
              <p style={{ color: '#555' }}>Carregando...</p>
            </div>
          ) : games.length === 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '80px 0', gap: 12 }}>
              <p style={{ color: '#555', fontSize: 15 }}>Nenhum jogo encontrado.</p>
              <button
                onClick={handleOpenAdd}
                style={{ background: '#5bff8a', color: '#000', border: 'none', borderRadius: 24, padding: '8px 20px', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}
              >
                + Adicionar primeiro jogo
              </button>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(12, 1fr)',
              gap: 8,
            }}>
              {games.map((game) => (
                <div key={game.id} style={{ gridColumn: 'span 3' }}>
                  <GameCard
                    game={game}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onAcquire={handleAcquire}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <GameModal
        open={modalOpen}
        game={editingGame}
        onClose={() => setModalOpen(false)}
        onSave={handleSave}
      />
    </div>
  )
}
