export interface Game {
  id: number
  name: string
  console: string
  coverUrl?: string
  pricePaid?: number
  marketPrice?: number
  status: 'have' | 'want'
  favorite: boolean
  releaseYear?: number
  metacritic?: number
}

export interface Stats {
  totalGames: number
  marketValue: number
  paidValue: number
  wishlistPercent: number
}
