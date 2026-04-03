import { Game, Stats } from './types'

const BASE = '/api'

export async function fetchGames(params: {
  search?: string
  console?: string
  sort?: string
  status?: string
} = {}): Promise<Game[]> {
  const qs = new URLSearchParams()
  if (params.search) qs.set('search', params.search)
  if (params.console && params.console !== 'Todos') qs.set('console', params.console)
  if (params.sort) qs.set('sort', params.sort)
  if (params.status) qs.set('status', params.status)

  const res = await fetch(`${BASE}/games?${qs.toString()}`)
  if (!res.ok) throw new Error('Failed to fetch games')
  return res.json()
}

export async function fetchStats(): Promise<Stats> {
  const res = await fetch(`${BASE}/stats`)
  if (!res.ok) throw new Error('Failed to fetch stats')
  return res.json()
}

export async function createGame(data: Omit<Game, 'id'>): Promise<Game> {
  const res = await fetch(`${BASE}/games`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to create game')
  return res.json()
}

export async function updateGame(id: number, data: Partial<Game>): Promise<Game> {
  const res = await fetch(`${BASE}/games/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Failed to update game')
  return res.json()
}

export async function deleteGame(id: number): Promise<void> {
  const res = await fetch(`${BASE}/games/${id}`, { method: 'DELETE' })
  if (!res.ok) throw new Error('Failed to delete game')
}

export function exportGamesUrl(): string {
  return `${BASE}/games/export`
}
