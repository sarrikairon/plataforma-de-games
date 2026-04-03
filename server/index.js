import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { PrismaClient } from '@prisma/client'
import Papa from 'papaparse'
import { fetchCover, fetchAllMissingCovers } from './igdb.js'

const app = express()
const prisma = new PrismaClient()

app.use(cors({ origin: 'http://localhost:3000' }))
app.use(express.json())

// GET /api/games
app.get('/api/games', async (req, res) => {
  try {
    const { search, console: consoleName, sort, status } = req.query

    const where = {}

    if (search) {
      where.name = { contains: search, mode: 'insensitive' }
    }

    if (consoleName && consoleName !== 'Todos') {
      where.console = consoleName
    }

    if (status) {
      where.status = status
    }

    let orderBy = { createdAt: 'desc' }

    if (sort === 'price_asc') {
      orderBy = { pricePaid: 'asc' }
    } else if (sort === 'favorite') {
      orderBy = [{ favorite: 'desc' }, { createdAt: 'desc' }]
    } else if (sort === 'release') {
      orderBy = { releaseYear: 'desc' }
    }

    const games = await prisma.game.findMany({ where, orderBy })
    res.json(games)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/stats
app.get('/api/stats', async (req, res) => {
  try {
    const haveGames = await prisma.game.findMany({ where: { status: 'have' } })
    const wantCount = await prisma.game.count({ where: { status: 'want' } })

    const totalGames = haveGames.length
    const marketValue = haveGames.reduce((sum, g) => sum + (g.marketPrice || 0), 0)
    const paidValue = haveGames.reduce((sum, g) => sum + (g.pricePaid || 0), 0)

    const haveCount = totalGames
    let wishlistPercent = 0
    if (wantCount > 0) {
      wishlistPercent = Math.round((haveCount / (haveCount + wantCount)) * 100)
    }

    res.json({ totalGames, marketValue, paidValue, wishlistPercent })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// POST /api/games
app.post('/api/games', async (req, res) => {
  try {
    const {
      name, console: consoleName, coverUrl, pricePaid,
      marketPrice, status, favorite, releaseYear, metacritic
    } = req.body

    const game = await prisma.game.create({
      data: {
        name,
        console: consoleName,
        coverUrl: coverUrl || null,
        pricePaid: pricePaid != null ? parseFloat(pricePaid) : null,
        marketPrice: marketPrice != null ? parseFloat(marketPrice) : null,
        status: status || 'want',
        favorite: favorite || false,
        releaseYear: releaseYear != null ? parseInt(releaseYear) : null,
        metacritic: metacritic != null ? parseInt(metacritic) : null,
      }
    })

    res.status(201).json(game)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// PUT /api/games/:id
app.put('/api/games/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    const {
      name, console: consoleName, coverUrl, pricePaid,
      marketPrice, status, favorite, releaseYear, metacritic
    } = req.body

    const data = {}
    if (name !== undefined) data.name = name
    if (consoleName !== undefined) data.console = consoleName
    if (coverUrl !== undefined) data.coverUrl = coverUrl || null
    if (pricePaid !== undefined) data.pricePaid = pricePaid != null ? parseFloat(pricePaid) : null
    if (marketPrice !== undefined) data.marketPrice = marketPrice != null ? parseFloat(marketPrice) : null
    if (status !== undefined) data.status = status
    if (favorite !== undefined) data.favorite = favorite
    if (releaseYear !== undefined) data.releaseYear = releaseYear != null ? parseInt(releaseYear) : null
    if (metacritic !== undefined) data.metacritic = metacritic != null ? parseInt(metacritic) : null

    const game = await prisma.game.update({ where: { id }, data })
    res.json(game)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// DELETE /api/games/:id
app.delete('/api/games/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id)
    await prisma.game.delete({ where: { id } })
    res.json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/games/export
app.get('/api/games/export', async (req, res) => {
  try {
    const games = await prisma.game.findMany()
    const csv = Papa.unparse(games)
    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', 'attachment; filename="games.csv"')
    res.send(csv)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET /api/igdb/cover?name=Mario&console=Nintendo+Switch
app.get('/api/igdb/cover', async (req, res) => {
  try {
    const { name, console: consoleName } = req.query
    if (!name) return res.status(400).json({ error: 'Parâmetro "name" obrigatório' })

    const result = await fetchCover(name, consoleName || null)
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// POST /api/igdb/fetch-all-covers
// Busca e salva covers de todos os jogos sem capa (SSE para progresso em tempo real)
app.get('/api/igdb/fetch-all-covers', async (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Connection', 'keep-alive')
  res.flushHeaders()

  try {
    const result = await fetchAllMissingCovers(prisma, (progress) => {
      res.write(`data: ${JSON.stringify(progress)}\n\n`)
    })
    res.write(`data: ${JSON.stringify({ done: true, ...result })}\n\n`)
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: err.message })}\n\n`)
  } finally {
    res.end()
  }
})

const PORT = 3001
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`)
})
