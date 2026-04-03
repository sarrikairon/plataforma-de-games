import 'dotenv/config'
import { PrismaClient } from '@prisma/client'
import { fetchCover } from './igdb.js'

const prisma = new PrismaClient()

// [name, status, releaseYear, metacritic, marketPrice, igdbSearchName?]
// igdbSearchName usado quando o nome no IGDB difere do nome local
const games = [
  // ── TOP 20 ─────────────────────────────────────────────────────────────
  ['The Legend of Zelda: A Link to the Past',          'have', 1991, 95, 199.90],
  ['Chrono Trigger',                                   'have', 1995, 92, 249.90],
  ['Super Metroid',                                    'have', 1994, 89, 199.90],
  ['Final Fantasy III',                                'have', 1994, 92, 149.90, 'Final Fantasy VI'],
  ['Super Mario World',                                'have', 1990, 94, 149.90],
  ['Street Fighter II Turbo: Hyper Fighting',          'have', 1993, 91, 99.90,  'Street Fighter II Turbo'],
  ["Super Mario World 2: Yoshi's Island",              'have', 1995, 96, 149.90],
  ['Super Mario Kart',                                 'have', 1992, 88, 149.90],
  ['Star Fox',                                         'have', 1993, 88, 99.90],
  ['Super Mario RPG: Legend of the Seven Stars',       'want', 1996, 87, null],
  ['Secret of Mana',                                   'want', 1993, 88, null],
  ['Mega Man X',                                       'want', 1993, 94, null],
  ['EarthBound',                                       'want', 1994, 93, null],
  ['Final Fantasy II',                                 'want', 1991, 92, null,   'Final Fantasy IV'],
  ['Tetris Attack',                                    'want', 1996, 78, null],
  ["Donkey Kong Country 2: Diddy's Kong Quest",        'have', 1995, 90, 149.90],
  ['Super Punch-Out!!',                                'have', 1994, 85, 99.90],
  ['F-Zero',                                           'have', 1990, 87, 99.90],
  ['ActRaiser',                                        'have', 1990, 80, 79.90],
  ['Super Mario All-Stars',                            'have', 1993, 89, 99.90],

  // ── OUTRAS ─────────────────────────────────────────────────────────────
  ['Dragon Ball Z: Super Gokuden: Totsugeki-Hen',      'have', 1995, 70, 79.90],
  ['Dragon Ball Z: Super Butōden',                     'have', 1993, 72, 79.90],
  ['Dragon Ball Z: Super Butōden 2',                   'have', 1993, 74, 79.90],
  ['Dragon Ball Z: Super Butōden 3',                   'have', 1994, 72, 79.90],
  ['Top Gear 2',                                       'have', 1993, 75, 49.90],
  ['The Mask',                                         'have', 1994, 68, 79.90],
  ['Mega Man 7',                                       'have', 1995, 80, 99.90],
  ['Sunset Riders',                                    'have', 1992, 80, 99.90],
  ['Final Fight 3',                                    'have', 1995, 72, 79.90],
  ['Donkey Kong Country',                              'have', 1994, 85, 99.90],
  ['X-Men: Mutant Apocalypse',                         'have', 1994, 80, 79.90],
  ['Pilotwings',                                       'have', 1990, 80, 79.90],
  ['Top Gear',                                         'have', 1992, 74, 49.90],
  ['The Lion King',                                    'have', 1994, 74, 79.90],
  ['Ultimate Mortal Kombat 3',                         'have', 1995, 78, 79.90],
  ['Mortal Kombat II',                                 'have', 1994, 83, 79.90],
  ['NBA Jam',                                          'have', 1994, 87, 79.90],
  ['Tiny Toon Adventures: Buster Busts Loose!',        'have', 1992, 76, 79.90,  'Tiny Toon Adventures'],
  ['Disney\'s Aladdin',                                'have', 1993, 83, 79.90,  'Aladdin'],
  ['Teenage Mutant Ninja Turtles IV: Turtles in Time', 'have', 1992, 86, 99.90],
  ['Jurassic Park',                                    'have', 1993, 70, 49.90],
  ['Super Star Wars',                                  'have', 1992, 78, 79.90],
  ['Super Star Wars: The Empire Strikes Back',         'have', 1993, 82, 79.90],
  ['Super Star Wars: Return of the Jedi',              'have', 1994, 78, 79.90],
  ['Goof Troop',                                       'have', 1993, 75, 79.90],
  ['The Magical Quest Starring Mickey Mouse',          'have', 1992, 80, 79.90],
  ['Mickey Mania',                                     'have', 1994, 78, 79.90,  'Mickey Mania: The Timeless Adventures of Mickey Mouse'],
  ['International Superstar Soccer',                   'have', 1994, 78, 49.90],
  ['Super Street Fighter II',                          'have', 1993, 82, 79.90],
  ['Mario Paint',                                      'have', 1992, 72, 49.90],
  ['Killer Instinct',                                  'have', 1995, 81, 99.90],
  ['Batman Forever',                                   'have', 1995, 60, 49.90],
  ['Super Bomberman 2',                                'have', 1994, 73, 79.90],

  // want - Outras
  ['Dragon Ball Z: Saya Desentsu',                     'want', 1992, 70, null],
  ['Dragon Ball Z: Super Gokuden: Kakusei-Hen',        'want', 1995, 70, null],
  ['Dragon Ball Z: Hyper Dimension',                   'want', 1996, 76, null],
  ['Top Gear 3000',                                    'want', 1995, 72, null],
  ['Mega Man X2',                                      'want', 1994, 88, null],
  ['Mega Man X3',                                      'want', 1995, 83, null],
  ['Street Fighter Alpha 2',                           'want', 1996, 88, null],
  ['Metal Warriors',                                   'want', 1995, 81, null],
  ['Earthworm Jim 2',                                  'want', 1995, 82, null],
  ['Contra III: The Alien Wars',                       'want', 1992, 90, null],
  ['Final Fight',                                      'want', 1990, 72, null],
  ['Harvest Moon',                                     'want', 1996, 83, null],
  ['Final Fight 2',                                    'want', 1993, 69, null],
  ['Final Fight Guy',                                  'want', 1992, 72, null],
  ['Teenage Mutant Ninja Turtles: Tournament Fighters','want', 1993, 75, null],
  ['Mortal Kombat',                                    'want', 1993, 80, null],
  ['Mortal Kombat III',                                'want', 1995, 72, null,   'Mortal Kombat 3'],
  ['The Magical Quest 3 Starring Mickey & Donald',     'want', 1995, 75, null,   'Magical Quest 3 Starring Mickey & Donald'],
  ['The Great Circus Mystery',                         'want', 1994, 74, null],
  ['Super Castlevania IV',                             'want', 1991, 88, null],
  ['Castlevania: Dracula X',                           'want', 1995, 71, null],
  ['Star Fox 2',                                       'want', 1995, 78, null],
  ['Spider-Man',                                       'want', 1995, 72, null],
  ['Spider-Man and Venom: Maximum Carnage',            'want', 1994, 76, null],
  ['Marvel Super Heroes: War of the Gems',             'want', 1996, 73, null],
  ['Super Mario All-Stars + Super Mario World',        'want', 1994, 90, null],
  ['Final Fantasy: Mystic Quest',                      'want', 1992, 73, null],
  ['Batman Returns',                                   'want', 1992, 74, null],
  ['Shadowrun',                                        'want', 1993, 83, null],
  ['Super Bomberman 4',                                'want', 1996, 72, null],
  ['Earthworm Jim',                                    'want', 1994, 83, null],
]

async function main() {
  console.log(`Inserindo ${games.length} jogos de Super Nintendo...\n`)
  let inserted = 0
  let skipped = 0

  for (const [name, status, releaseYear, metacritic, marketPrice, igdbName] of games) {
    const existing = await prisma.game.findFirst({ where: { name, console: 'Super Nintendo' } })
    if (existing) {
      console.log(`~ skip  ${name} (já existe)`)
      skipped++
      continue
    }

    let coverUrl = null
    try {
      const r = await fetchCover(igdbName || name, 'Super Nintendo')
      coverUrl = r.coverUrl
    } catch (_) {}

    await prisma.game.create({
      data: {
        name,
        console: 'Super Nintendo',
        releaseYear,
        metacritic,
        marketPrice,
        status,
        favorite: false,
        coverUrl,
      },
    })

    console.log(`✓ ${status}  ${name}${coverUrl ? ' (cover ok)' : ' (sem cover)'}`)
    inserted++
    await new Promise(r => setTimeout(r, 280))
  }

  const haveCount = await prisma.game.count({ where: { status: 'have', console: 'Super Nintendo' } })
  const wantCount = await prisma.game.count({ where: { status: 'want', console: 'Super Nintendo' } })
  console.log(`\n✓ ${inserted} inseridos, ${skipped} pulados`)
  console.log(`✓ have: ${haveCount} | want: ${wantCount}`)
}

main()
  .catch(e => { console.error(e); process.exit(1) })
  .finally(() => prisma.$disconnect())
