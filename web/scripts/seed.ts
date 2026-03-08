/**
 * Demo data seed script — adds realistic portfolio data to any FinGuard account.
 *
 * Usage (from the web/ directory):
 *
 *   npm run seed                        # seeds every registered user in the DB
 *   npm run seed -- your@email.com      # seeds only that specific account
 *
 * What it creates per user:
 *   • 2 portfolios  → "Tech Giants" (default) + "Dividend Income"
 *   • 13 holdings spread across both portfolios
 *   • Watchlist with 7 popular tickers
 *
 * Fully idempotent — safe to run multiple times (upserts, never duplicates).
 */

import mongoose from 'mongoose'
import * as dotenv from 'dotenv'
import { resolve } from 'path'

dotenv.config({ path: resolve(__dirname, '../.env.local') })

const MONGODB_URI = process.env.MONGODB_URI
if (!MONGODB_URI) {
  console.error('❌  MONGODB_URI not found in .env.local')
  process.exit(1)
}

// ─── Inline schemas (avoids importing Next.js app code) ──────────────────────

const PortfolioSchema = new mongoose.Schema(
  {
    userId:      { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    name:        { type: String, required: true },
    description: String,
    currency:    { type: String, default: 'USD' },
    isDefault:   { type: Boolean, default: false },
  },
  { timestamps: true },
)

const HoldingSchema = new mongoose.Schema(
  {
    portfolioId:      { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'Portfolio' },
    userId:           { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
    ticker:           { type: String, required: true, uppercase: true },
    shares:           { type: Number, required: true },
    averageCostBasis: Number,
    notes:            String,
    addedAt:          { type: Date, default: Date.now },
  },
  { timestamps: false },
)

const WatchlistSchema = new mongoose.Schema({
  userId:  { type: mongoose.Schema.Types.ObjectId, required: true, ref: 'User' },
  ticker:  { type: String, required: true, uppercase: true },
  addedAt: { type: Date, default: Date.now },
})

// ─── Demo Data ────────────────────────────────────────────────────────────────

/**
 * "Tech Giants" — high-conviction large-cap technology.
 * Shows high Sharpe, sector concentration, and meaningful drawdown.
 */
const TECH_PORTFOLIO = {
  name:        'Tech Giants',
  description: 'High-conviction large-cap technology stocks',
  isDefault:   true,
  holdings: [
    { ticker: 'AAPL',  shares: 50,  averageCostBasis: 148.20, notes: 'Core position — strong cash flow & buybacks'   },
    { ticker: 'MSFT',  shares: 30,  averageCostBasis: 285.00, notes: 'Azure & AI tailwind'                           },
    { ticker: 'GOOGL', shares: 20,  averageCostBasis: 105.50, notes: 'Search moat + cloud growth'                   },
    { ticker: 'NVDA',  shares: 15,  averageCostBasis: 420.00, notes: 'AI GPU leader — high vol, high reward'        },
    { ticker: 'META',  shares: 25,  averageCostBasis: 230.00, notes: 'Social monetization + VR optionality'         },
    { ticker: 'AMZN',  shares: 18,  averageCostBasis: 135.00, notes: 'AWS + e-commerce flywheel'                    },
  ],
}

/**
 * "Dividend Income" — defensive large-caps across multiple sectors.
 * Shows lower volatility, broad sector diversification, positive Sharpe.
 */
const DIVIDEND_PORTFOLIO = {
  name:        'Dividend Income',
  description: 'Defensive dividend-paying stocks across multiple sectors',
  isDefault:   false,
  holdings: [
    { ticker: 'JNJ',  shares: 40,  averageCostBasis: 148.00, notes: 'Healthcare stalwart — 60yr dividend streak'   },
    { ticker: 'KO',   shares: 80,  averageCostBasis:  57.50, notes: 'Consumer staple — iconic brand moat'          },
    { ticker: 'PG',   shares: 35,  averageCostBasis: 142.00, notes: 'Household products — pricing power'           },
    { ticker: 'VZ',   shares: 100, averageCostBasis:  40.00, notes: 'Telecom yield play'                           },
    { ticker: 'JPM',  shares: 25,  averageCostBasis: 145.00, notes: 'Best-in-class banking franchise'              },
    { ticker: 'WMT',  shares: 45,  averageCostBasis:  52.00, notes: 'Retail defensive + growing e-commerce'        },
    { ticker: 'NEE',  shares: 50,  averageCostBasis:  65.00, notes: 'Renewable energy utility — ESG friendly'      },
  ],
}

const WATCHLIST_TICKERS = ['TSLA', 'SPY', 'QQQ', 'AMD', 'NFLX', 'PLTR', 'BRK-B']

// ─── Seed one user ────────────────────────────────────────────────────────────

async function seedUser(
  user: { _id: mongoose.Types.ObjectId; email: string },
  Portfolio: mongoose.Model<unknown>,
  Holding:   mongoose.Model<unknown>,
  Watchlist: mongoose.Model<unknown>,
) {
  console.log(`\n👤  Seeding: ${user.email}  (id: ${user._id})`)

  // Determine whether the user's current default portfolio is empty.
  // If so, we promote Tech Giants as the new default (better demo experience).
  // If the existing default already has holdings, we leave it alone.
  const PortfolioTyped = Portfolio as mongoose.Model<{
    _id: mongoose.Types.ObjectId; name: string
  }>

  const existingDefault = await PortfolioTyped.findOne({ userId: user._id, isDefault: true })

  const existingDefaultIsEmpty = existingDefault
    ? (await Holding.countDocuments({ portfolioId: existingDefault._id })) === 0
    : true  // no portfolios yet → treat as "empty default"

  for (const pData of [TECH_PORTFOLIO, DIVIDEND_PORTFOLIO]) {
    // Promote Tech Giants to default when:
    //   a) it is marked as the intended default (pData.isDefault = true), AND
    //   b) no portfolios exist yet, OR the current default has zero holdings
    const shouldBeDefault = pData.isDefault && existingDefaultIsEmpty

    if (shouldBeDefault) {
      // Clear any existing default so there is always exactly one
      await Portfolio.updateMany({ userId: user._id }, { $set: { isDefault: false } })
    }

    const portfolio = await PortfolioTyped.findOneAndUpdate(
      { userId: user._id, name: pData.name },
      {
        $set: {
          userId:      user._id,
          name:        pData.name,
          description: pData.description,
          isDefault:   shouldBeDefault,
          currency:    'USD',
        },
      },
      { upsert: true, new: true },
    )

    console.log(
      `   📁  "${portfolio.name}"  (${portfolio._id})${shouldBeDefault ? '  ← default' : ''}`,
    )

    for (const h of pData.holdings) {
      await Holding.findOneAndUpdate(
        { portfolioId: portfolio._id, ticker: h.ticker },
        {
          $set: {
            portfolioId:      portfolio._id,
            userId:           user._id,
            ticker:           h.ticker,
            shares:           h.shares,
            averageCostBasis: h.averageCostBasis,
            notes:            h.notes,
          },
        },
        { upsert: true, new: true },
      )
      process.stdout.write(
        `       📈  ${h.ticker.padEnd(6)} × ${String(h.shares).padStart(4)} shares @ $${h.averageCostBasis}\n`,
      )
    }
  }

  // Watchlist
  for (const ticker of WATCHLIST_TICKERS) {
    await Watchlist.findOneAndUpdate(
      { userId: user._id, ticker },
      { $setOnInsert: { userId: user._id, ticker, addedAt: new Date() } },
      { upsert: true },
    )
  }
  console.log(`   👀  Watchlist: ${WATCHLIST_TICKERS.join(', ')}`)
}

// ─── Runner ───────────────────────────────────────────────────────────────────

async function seed() {
  await mongoose.connect(MONGODB_URI as string)
  console.log('✅  Connected to MongoDB')

  const db = mongoose.connection.db!

  const Portfolio = mongoose.models['Portfolio'] ?? mongoose.model('Portfolio', PortfolioSchema)
  const Holding   = mongoose.models['Holding']   ?? mongoose.model('Holding', HoldingSchema)
  const Watchlist = mongoose.models['WatchlistItem'] ?? mongoose.model('WatchlistItem', WatchlistSchema)

  await Watchlist.collection.createIndex({ userId: 1, ticker: 1 }, { unique: true })

  // Accept optional email argument: `npm run seed -- your@email.com`
  const targetEmail = process.argv[2]?.trim().toLowerCase()

  let usersToSeed: Array<{ _id: mongoose.Types.ObjectId; email: string }>

  if (targetEmail) {
    // Seed only the specified account
    const found = await db.collection('users').findOne({ email: targetEmail })
    if (!found) {
      console.error(`\n❌  No user found with email: ${targetEmail}`)
      console.error('    Run the app and register first, then re-run the seed.')
      process.exit(1)
    }
    usersToSeed = [{ _id: found._id as mongoose.Types.ObjectId, email: found.email as string }]
  } else {
    // Seed ALL registered users (skip the demo account if other users exist)
    const allUsers = await db
      .collection('users')
      .find({}, { projection: { email: 1 } })
      .sort({ createdAt: 1 })
      .toArray()

    if (allUsers.length === 0) {
      console.error('\n❌  No users in the database yet.')
      console.error('    Register an account at http://localhost:3000/register first.')
      process.exit(1)
    }

    // Prefer real users over the demo account when both exist
    const realUsers = allUsers.filter((u) => u.email !== 'demo@finguard.app')
    usersToSeed = (realUsers.length > 0 ? realUsers : allUsers).map((u) => ({
      _id: u._id as mongoose.Types.ObjectId,
      email: u.email as string,
    }))
  }

  for (const user of usersToSeed) {
    await seedUser(user, Portfolio, Holding, Watchlist)
  }

  console.log('\n───────────────────────────────────────────────────────────')
  console.log('🎉  Seed complete!')
  console.log(`\n   Seeded ${usersToSeed.length} account(s):`)
  usersToSeed.forEach((u) => console.log(`   → ${u.email}`))
  console.log(`\n   Open http://localhost:3000 and log in with your account.`)
  console.log('───────────────────────────────────────────────────────────\n')

  await mongoose.disconnect()
}

seed().catch((err) => {
  console.error('❌  Seed failed:', err.message)
  process.exit(1)
})
