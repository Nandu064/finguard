import { GraphQLError } from 'graphql'
import { connectDB } from '@/lib/db/connect'
import { User } from '@/lib/db/models/User'
import { Portfolio, IPortfolio } from '@/lib/db/models/Portfolio'
import { Holding } from '@/lib/db/models/Holding'

interface Context {
  session: { user: { id: string; email: string; name: string } } | null
}

function requireAuth(ctx: Context) {
  if (!ctx.session?.user?.id) {
    throw new GraphQLError('Unauthorized', { extensions: { code: 'UNAUTHORIZED' } })
  }
  return ctx.session.user.id
}

export const resolvers = {
  Query: {
    me: async (_: unknown, __: unknown, ctx: Context) => {
      const userId = requireAuth(ctx)
      await connectDB()
      return User.findById(userId).lean()
    },

    portfolios: async (_: unknown, __: unknown, ctx: Context) => {
      const userId = requireAuth(ctx)
      await connectDB()
      return Portfolio.find({ userId }).sort({ isDefault: -1, createdAt: -1 }).lean()
    },

    portfolio: async (_: unknown, { id }: { id: string }, ctx: Context) => {
      const userId = requireAuth(ctx)
      await connectDB()
      const p = await Portfolio.findOne({ _id: id, userId }).lean()
      if (!p) throw new GraphQLError('Portfolio not found', { extensions: { code: 'NOT_FOUND' } })
      return p
    },

    defaultPortfolio: async (_: unknown, __: unknown, ctx: Context) => {
      const userId = requireAuth(ctx)
      await connectDB()
      const p = await Portfolio.findOne({ userId, isDefault: true }).lean()
      return p ?? Portfolio.findOne({ userId }).sort({ createdAt: 1 }).lean()
    },
  },

  Mutation: {
    createPortfolio: async (
      _: unknown,
      { input }: { input: { name: string; description?: string; currency?: string } },
      ctx: Context
    ) => {
      const userId = requireAuth(ctx)
      await connectDB()
      const count = await Portfolio.countDocuments({ userId })
      return Portfolio.create({ ...input, userId, isDefault: count === 0 })
    },

    updatePortfolio: async (
      _: unknown,
      { id, input }: { id: string; input: Partial<IPortfolio> },
      ctx: Context
    ) => {
      const userId = requireAuth(ctx)
      await connectDB()
      const p = await Portfolio.findOneAndUpdate({ _id: id, userId }, input, { new: true })
      if (!p) throw new GraphQLError('Portfolio not found', { extensions: { code: 'NOT_FOUND' } })
      return p
    },

    deletePortfolio: async (_: unknown, { id }: { id: string }, ctx: Context) => {
      const userId = requireAuth(ctx)
      await connectDB()
      await Portfolio.deleteOne({ _id: id, userId })
      await Holding.deleteMany({ portfolioId: id, userId })
      return { success: true, message: 'Portfolio deleted' }
    },

    setDefaultPortfolio: async (_: unknown, { id }: { id: string }, ctx: Context) => {
      const userId = requireAuth(ctx)
      await connectDB()
      await Portfolio.updateMany({ userId }, { isDefault: false })
      const p = await Portfolio.findOneAndUpdate({ _id: id, userId }, { isDefault: true }, { new: true })
      if (!p) throw new GraphQLError('Portfolio not found', { extensions: { code: 'NOT_FOUND' } })
      return p
    },

    addHolding: async (
      _: unknown,
      { portfolioId, input }: { portfolioId: string; input: { ticker: string; shares: number; averageCostBasis?: number; notes?: string } },
      ctx: Context
    ) => {
      const userId = requireAuth(ctx)
      await connectDB()
      const portfolio = await Portfolio.findOne({ _id: portfolioId, userId })
      if (!portfolio) throw new GraphQLError('Portfolio not found', { extensions: { code: 'NOT_FOUND' } })

      return Holding.findOneAndUpdate(
        { portfolioId, ticker: input.ticker.toUpperCase() },
        { ...input, ticker: input.ticker.toUpperCase(), userId, portfolioId },
        { upsert: true, new: true, runValidators: true }
      )
    },

    updateHolding: async (
      _: unknown,
      { id, input }: { id: string; input: Partial<{ shares: number; averageCostBasis: number; notes: string }> },
      ctx: Context
    ) => {
      const userId = requireAuth(ctx)
      await connectDB()
      const h = await Holding.findOneAndUpdate({ _id: id, userId }, input, { new: true })
      if (!h) throw new GraphQLError('Holding not found', { extensions: { code: 'NOT_FOUND' } })
      return h
    },

    removeHolding: async (
      _: unknown,
      { portfolioId, ticker }: { portfolioId: string; ticker: string },
      ctx: Context
    ) => {
      const userId = requireAuth(ctx)
      await connectDB()
      await Holding.deleteOne({ portfolioId, ticker: ticker.toUpperCase(), userId })
      return { success: true, message: 'Holding removed' }
    },
  },

  User: {
    id: (p: { _id: { toString: () => string } }) => p._id.toString(),
    portfolios: async (parent: { _id: { toString: () => string } }) => {
      return Portfolio.find({ userId: parent._id }).lean()
    },
  },

  Portfolio: {
    id: (p: { _id: { toString: () => string } }) => p._id.toString(),
    holdings: async (parent: { _id: { toString: () => string } }) => {
      return Holding.find({ portfolioId: parent._id }).lean()
    },
    holdingsCount: async (parent: { _id: { toString: () => string } }) => {
      return Holding.countDocuments({ portfolioId: parent._id })
    },
  },

  Holding: {
    id: (p: { _id: { toString: () => string } }) => p._id.toString(),
    addedAt: (p: { addedAt: Date }) => p.addedAt?.toISOString(),
  },
}
