import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { fetchCover } from './igdb.js'

const prisma = new PrismaClient()

// Jogos que o usuário tem — mapeamento nome Figma → nome no banco
const owned = [
  'God of War',
  'God of War: Ragnarök',
  'The Last of Us Remastered',
  'The Last of Us Part II',
  'God of War III Remastered',
  'Bloodborne',
  'The Witcher 3: Wild Hunt',
  'Grand Theft Auto V',
  'Horizon Zero Dawn',
  'Horizon Forbidden West',
  "Marvel's Spider-Man",
  "Marvel's Spider-Man: Miles Morales",
  'Control',
  'Red Dead Redemption 2',
  'Ghost of Tsushima',
  'Resident Evil 2 (Remake)',
  'Resident Evil 7: Biohazard',
  "Uncharted 4: A Thief's End",
  'Crash Bandicoot N. Sane Trilogy',
  'Overwatch',
  'Batman: Arkham Knight',
  'Cyberpunk 2077',
  'Street Fighter V',
  'Death Stranding',
  'Shadow of the Colossus',
  'inFamous Second Son',
  'Detroit: Become Human',
  'Dark Souls III',
  'Elden Ring',
  'Uncharted: The Lost Legacy',
  'Nioh',
  'Uncharted: The Nathan Drake Collection',
  'Metal Gear Solid V: The Phantom Pain',
  'Knack',
  'Sekiro: Shadows Die Twice',
]

// Jogos que não estão no banco — precisam ser inseridos
const toAdd = [
  { name: 'Resident Evil 3', console: 'PS4', releaseYear: 2020, metacritic: 73, marketPrice: 149.90 },
  { name: 'Dragon Ball Z: Kakarot', console: 'PS4', releaseYear: 2020, metacritic: 71, marketPrice: 149.90 },
  { name: 'Grand Theft Auto: The Trilogy', console: 'PS4', releaseYear: 2021, metacritic: 56, marketPrice: 149.90 },
  { name: 'Minecraft', console: 'PS4', releaseYear: 2014, metacritic: 79, marketPrice: 99.90 },
  { name: 'Star Wars Battlefront II', console: 'PS4', releaseYear: 2017, metacritic: 68, marketPrice: 49.90 },
  { name: 'Horizon Chase Turbo', console: 'PS4', releaseYear: 2018, metacritic: 82, marketPrice: 49.90 },
  { name: 'Destiny', console: 'PS4', releaseYear: 2014, metacritic: 76, marketPrice: 29.90 },
  { name: 'Metal Gear Solid V: Ground Zeroes', console: 'PS4', releaseYear: 2014, metacritic: 75, marketPrice: 49.90 },
  { name: 'Fallout 4', console: 'PS4', releaseYear: 2015, metacritic: 84, marketPrice: 79.90 },
  { name: 'FIFA 18', console: 'PS4', releaseYear: 2017, metacritic: 82, marketPrice: 29.90 },
]

async function main() {
  // 1. Marcar como "have" os que já estão no banco
  let updated = 0
  let notFound = []

  for (const name of owned) {
    const result = await prisma.game.updateMany({
      where: { name, console: 'PS4' },
      data: { status: 'have' },
    })
    if (result.count > 0) {
      updated++
      console.log(`✓ have  ${name}`)
    } else {
      notFound.push(name)
      console.log(`? miss  ${name}`)
    }
  }

  // 2. Inserir jogos que faltam e buscar cover
  console.log(`\nInserindo ${toAdd.length} jogos novos...`)
  for (const g of toAdd) {
    let coverUrl = null
    try {
      const r = await fetchCover(g.name, g.console)
      coverUrl = r.coverUrl
    } catch (_) {}

    await prisma.game.create({
      data: {
        name: g.name,
        console: g.console,
        releaseYear: g.releaseYear,
        metacritic: g.metacritic,
        marketPrice: g.marketPrice,
        status: 'have',
        favorite: false,
        coverUrl,
      },
    })
    console.log(`✓ add   ${g.name}${coverUrl ? ' (cover ok)' : ' (sem cover)'}`)
    await new Promise(r => setTimeout(r, 280))
  }

  // Resumo
  const haveCount = await prisma.game.count({ where: { status: 'have', console: 'PS4' } })
  console.log(`\n✓ ${updated} atualizados para "have"`)
  console.log(`✓ ${toAdd.length} novos jogos inseridos`)
  console.log(`✓ Total PS4 com status "have": ${haveCount}`)
  if (notFound.length) console.log(`\nNão encontrados no banco:\n`, notFound)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
