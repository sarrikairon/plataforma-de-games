import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const API_KEY = process.env.THEGAMESDB_API_KEY
const BASE = 'https://api.thegamesdb.net/v1'
// Super Nintendo platform ID no TheGamesDB
const SNES_PLATFORM_ID = 6

async function fetchCoverFromTGDB(gameName) {
  // 1. Busca o jogo por nome filtrando por plataforma SNES
  const searchUrl = `${BASE}/Games/ByGameName?apikey=${API_KEY}&name=${encodeURIComponent(gameName)}&filter[platform]=${SNES_PLATFORM_ID}&fields=id,game_title`
  const searchRes = await fetch(searchUrl)
  if (!searchRes.ok) throw new Error(`TGDB search error: ${searchRes.status}`)
  const searchData = await searchRes.json()

  const games = searchData?.data?.games
  if (!games?.length) throw new Error('Jogo não encontrado')

  const gameId = games[0].id

  // 2. Busca as imagens do jogo
  const imgUrl = `${BASE}/Games/Images?apikey=${API_KEY}&games_id=${gameId}&filter[type]=boxart`
  const imgRes = await fetch(imgUrl)
  if (!imgRes.ok) throw new Error(`TGDB images error: ${imgRes.status}`)
  const imgData = await imgRes.json()

  const baseUrl = imgData?.data?.base_url?.large || imgData?.data?.base_url?.medium || imgData?.data?.base_url?.original
  const images = imgData?.data?.images?.[gameId]
  if (!images?.length || !baseUrl) throw new Error('Nenhuma imagem encontrada')

  // Prefere boxart frontal
  const front = images.find(i => i.side === 'front') || images[0]
  return `${baseUrl}${front.filename}`
}

async function main() {
  const games = await prisma.game.findMany({
    where: { console: 'Super Nintendo', coverUrl: null },
    select: { id: true, name: true },
  })

  if (!games.length) {
    console.log('Nenhum jogo de Super Nintendo sem cover.')
    return
  }

  console.log(`Buscando covers de ${games.length} jogos via TheGamesDB...\n`)
  let success = 0
  let failed = 0

  for (const game of games) {
    try {
      const coverUrl = await fetchCoverFromTGDB(game.name)
      await prisma.game.update({ where: { id: game.id }, data: { coverUrl } })
      console.log(`✓ ${game.name}`)
      success++
    } catch (err) {
      console.log(`✗ ${game.name} — ${err.message}`)
      failed++
    }
    await new Promise(r => setTimeout(r, 300))
  }

  console.log(`\n✓ ${success} covers encontradas, ${failed} falharam`)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
