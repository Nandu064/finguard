import mongoose, { Schema, Document, Model } from 'mongoose'

export interface IPortfolio extends Document {
  _id: mongoose.Types.ObjectId
  userId: mongoose.Types.ObjectId
  name: string
  description?: string
  currency: 'USD' | 'EUR' | 'GBP'
  isDefault: boolean
  createdAt: Date
  updatedAt: Date
}

const PortfolioSchema = new Schema<IPortfolio>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    currency: {
      type: String,
      enum: ['USD', 'EUR', 'GBP'],
      default: 'USD',
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
)

PortfolioSchema.index({ userId: 1, isDefault: 1 })
PortfolioSchema.index({ userId: 1, createdAt: -1 })

export const Portfolio: Model<IPortfolio> =
  (() => { try { return mongoose.model<IPortfolio>("Portfolio") } catch { return mongoose.model<IPortfolio>("Portfolio", PortfolioSchema) } })()
