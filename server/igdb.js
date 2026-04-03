// IGDB API — cover fetcher
// Token é cacheado em memória e renovado automaticamente quando expira

let cachedToken = null
let tokenExpiresAt = 0

// Mapeia os nomes de console do banco para IDs de plataforma no IGDB
const PLATFORM_IDS = {
  'Nintendo Switch':   130,
  'Nintendo Switch 2': 508,
  'PS4':               48,
  'PS5':               167,
  'PS3':               9,
  'GBA':               24,
  'DS':                20,
  'Wii':               5,
  'Wii U':             41,
  'Super Nintendo':    19,
}

async function getAccessToken(clientId, clientSecret) {
  if (cachedToken && Date.now() < tokenExpiresAt) return cachedToken

  const res = await fetch(
    `https://id.twitch.tv/oauth2/token?client_id=${clientId}&client_secret=${clientSecret}&grant_type=client_credentials`,
    { method: 'POST' }
  )

  if (!res.ok) throw new Error(`Twitch token error: ${res.status}`)

  const data = await res.json()
  cachedToken = data.access_token
  tokenExpiresAt = Date.now() + (data.expires_in - 60) * 1000
  return cachedToken
}

export async function fetchCover(gameName, consoleName) {
  const clientId = process.env.IGDB_CLIENT_ID
  const clientSecret = process.env.IGDB_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    throw new Error('IGDB_CLIENT_ID e IGDB_CLIENT_SECRET não configurados no .env')
  }

  const token = await getAccessToken(clientId, clientSecret)

  const platformId = PLATFORM_IDS[consoleName]

  // Busca o jogo no IGDB filtrando por plataforma se disponível
  const platformFilter = platformId ? ` & platforms = (${platformId})` : ''
  const body = `
    search "${gameName}";
    fields name, cover.image_id, platforms;
    where cover != null${platformFilter};
    limit 5;
  `

  const res = await fetch('https://api.igdb.com/v4/games', {
    method: 'POST',
    headers: {
      'Client-ID': clientId,
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'text/plain',
    },
    body,
  })

  if (!res.ok) throw new Error(`IGDB API error: ${res.status}`)

  const games = await res.json()

  if (!games.length || !games[0].cover?.image_id) {
    // Tenta sem filtro de plataforma
    if (platformId) return fetchCover(gameName, null)
    throw new Error('Nenhuma capa encontrada')
  }

  const imageId = games[0].cover.image_id
  // cover_big = 264×374, t_720p para qualidade máxima
  const coverUrl = `https://images.igdb.com/igdb/image/upload/t_cover_big/${imageId}.jpg`

  return { coverUrl, gameName: games[0].name }
}

// Busca e salva covers para todos os jogos sem capa no banco
export async function fetchAllMissingCovers(prisma, onProgress) {
  const games = await prisma.game.findMany({
    where: { coverUrl: null },
    select: { id: true, name: true, console: true },
  })

  let success = 0
  let failed = 0

  for (const game of games) {
    try {
      const { coverUrl } = await fetchCover(game.name, game.console)
      await prisma.game.update({
        where: { id: game.id },
        data: { coverUrl },
      })
      success++
      onProgress?.({ id: game.id, name: game.name, coverUrl, status: 'ok' })
    } catch (err) {
      failed++
      onProgress?.({ id: game.id, name: game.name, status: 'error', error: err.message })
    }

    // Respeita rate limit da IGDB (4 req/s no plano gratuito)
    await new Promise(r => setTimeout(r, 260))
  }

  return { success, failed, total: games.length }
}
