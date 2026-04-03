import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { fetchCover } from './igdb.js'

const prisma = new PrismaClient()

const games = [
  { name: 'Uncharted 2: Among Thieves',               releaseYear: 2009, metacritic: 96, marketPrice: 49.90 },
  { name: 'Red Dead Redemption',                       releaseYear: 2010, metacritic: 95, marketPrice: 79.90 },
  { name: 'Grand Theft Auto V',                        releaseYear: 2013, metacritic: 97, marketPrice: 49.90 },
  { name: 'Batman: Arkham City',                       releaseYear: 2011, metacritic: 96, marketPrice: 39.90 },
  { name: 'Uncharted 3: Drake\'s Deception',           releaseYear: 2011, metacritic: 92, marketPrice: 39.90 },
  { name: 'God of War III',                            releaseYear: 2010, metacritic: 92, marketPrice: 39.90 },
  { name: 'Metal Gear Solid V: The Phantom Pain',      releaseYear: 2015, metacritic: 93, marketPrice: 49.90 },
  { name: 'Metal Gear Solid V: Ground Zeroes',         releaseYear: 2014, metacritic: 75, marketPrice: 29.90 },
  { name: '2010 FIFA World Cup South Africa',          releaseYear: 2010, metacritic: 74, marketPrice: 19.90 },
  { name: '2014 FIFA World Cup Brazil',                releaseYear: 2014, metacritic: 72, marketPrice: 19.90 },
  { name: 'God of War: Ascension',                     releaseYear: 2013, metacritic: 80, marketPrice: 39.90 },
  { name: 'Grand Theft Auto IV',                       releaseYear: 2008, metacritic: 98, marketPrice: 39.90 },
  { name: 'Metal Gear Rising: Revengeance',            releaseYear: 2013, metacritic: 82, marketPrice: 49.90 },
  { name: 'Rocksmith',                                 releaseYear: 2011, metacritic: 77, marketPrice: 29.90 },
  { name: 'Resident Evil 6',                           releaseYear: 2012, metacritic: 74, marketPrice: 29.90 },
  { name: 'Heavy Rain',                                releaseYear: 2010, metacritic: 87, marketPrice: 39.90 },
  { name: 'Resident Evil 5',                           releaseYear: 2009, metacritic: 83, marketPrice: 29.90 },
  { name: 'Metal Gear Solid 4: Guns of the Patriots',  releaseYear: 2008, metacritic: 94, marketPrice: 49.90 },
  { name: 'Grand Theft Auto IV: The Complete Edition', releaseYear: 2010, metacritic: 96, marketPrice: 49.90 },
  { name: 'Street Fighter IV',                         releaseYear: 2009, metacritic: 94, marketPrice: 29.90 },
  { name: 'The Elder Scrolls V: Skyrim',               releaseYear: 2011, metacritic: 96, marketPrice: 39.90 },
  { name: 'Payday 2',                                  releaseYear: 2013, metacritic: 80, marketPrice: 29.90 },
  { name: 'Tomb Raider',                               releaseYear: 2013, metacritic: 87, marketPrice: 29.90 },
  { name: 'The Last of Us',                            releaseYear: 2013, metacritic: 95, marketPrice: 79.90 },
  { name: 'Battlefield 3',                             releaseYear: 2011, metacritic: 89, marketPrice: 19.90 },
  { name: 'Battlefield 4',                             releaseYear: 2013, metacritic: 85, marketPrice: 19.90 },
  { name: 'DmC: Devil May Cry',                        releaseYear: 2013, metacritic: 86, marketPrice: 29.90 },
  { name: 'Call of Duty: Modern Warfare 2',            releaseYear: 2009, metacritic: 86, marketPrice: 19.90 },
  { name: 'Call of Duty: Modern Warfare 3',            releaseYear: 2011, metacritic: 88, marketPrice: 19.90 },
  { name: 'Saints Row: The Third',                     releaseYear: 2011, metacritic: 84, marketPrice: 29.90 },
  { name: 'Beyond: Two Souls',                         releaseYear: 2013, metacritic: 72, marketPrice: 39.90 },
  { name: 'Gran Turismo 6',                            releaseYear: 2013, metacritic: 81, marketPrice: 39.90 },
]

async function main() {
  console.log(`Inserindo ${games.length} jogos de PS3...\n`)

  let inserted = 0
  let skipped = 0

  for (const g of games) {
    // Skip if already exists
    const existing = await prisma.game.findFirst({
      where: { name: g.name, console: 'PS3' },
    })
    if (existing) {
      console.log(`~ skip  ${g.name} (já existe)`)
      skipped++
      continue
    }

    let coverUrl = null
    try {
      const r = await fetchCover(g.name, 'PS3')
      coverUrl = r.coverUrl
    } catch (_) {}

    await prisma.game.create({
      data: {
        name: g.name,
        console: 'PS3',
        releaseYear: g.releaseYear,
        metacritic: g.metacritic,
        marketPrice: g.marketPrice,
        status: 'have',
        favorite: false,
        coverUrl,
      },
    })

    console.log(`✓ add   ${g.name}${coverUrl ? ' (cover ok)' : ' (sem cover)'}`)
    inserted++
    await new Promise(r => setTimeout(r, 280))
  }

  const total = await prisma.game.count({ where: { status: 'have', console: 'PS3' } })
  console.log(`\n✓ ${inserted} inseridos, ${skipped} pulados`)
  console.log(`✓ Total PS3 com status "have": ${total}`)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
