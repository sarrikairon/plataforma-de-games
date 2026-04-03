import 'dotenv/config'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()
const API_KEY = process.env.THEGAMESDB_API_KEY
const BASE = 'https://api.thegamesdb.net/v1'
const SNES_PLATFORM_ID = 6

async function fetchCoverFromTGDB(gameName) {
  const searchUrl = `${BASE}/Games/ByGameName?apikey=${API_KEY}&name=${encodeURIComponent(gameName)}&filter[platform]=${SNES_PLATFORM_ID}&fields=id,game_title`
  const searchRes = await fetch(searchUrl)
  if (!searchRes.ok) throw new Error(`TGDB search error: ${searchRes.status}`)
  const searchData = await searchRes.json()

  const games = searchData?.data?.games
  if (!games?.length) throw new Error('Jogo não encontrado')

  const gameId = games[0].id

  const imgUrl = `${BASE}/Games/Images?apikey=${API_KEY}&games_id=${gameId}&filter[type]=boxart`
  const imgRes = await fetch(imgUrl)
  if (!imgRes.ok) throw new Error(`TGDB images error: ${imgRes.status}`)
  const imgData = await imgRes.json()

  const baseUrl = imgData?.data?.base_url?.large
    || imgData?.data?.base_url?.medium
    || imgData?.data?.base_url?.original
  const images = imgData?.data?.images?.[gameId]
  if (!images?.length || !baseUrl) throw new Error('Nenhuma imagem encontrada')

  // Prefere boxart frontal
  const front = images.find(i => i.side === 'front') || images[0]
  return { coverUrl: `${baseUrl}${front.filename}`, tgdbName: games[0].game_title }
}

async function main() {
  const games = await prisma.game.findMany({
    where: { console: 'Super Nintendo' },
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  })

  console.log(`Atualizando covers de ${games.length} jogos de Super Nintendo...\n`)
  let success = 0
  let failed = 0

  for (const game of games) {
    try {
      const { coverUrl, tgdbName } = await fetchCoverFromTGDB(game.name)
      await prisma.game.update({ where: { id: game.id }, data: { coverUrl } })
      console.log(`✓ ${game.name}${tgdbName !== game.name ? ` (→ ${tgdbName})` : ''}`)
      success++
    } catch (err) {
      console.log(`✗ ${game.name} — ${err.message}`)
      failed++
    }
    await new Promise(r => setTimeout(r, 300))
  }

  console.log(`\n✓ ${success} atualizados, ${failed} falharam`)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
