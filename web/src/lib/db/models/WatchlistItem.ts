import mongoose, { Model, Schema } from "mongoose"

export interface IWatchlistItem {
  userId: mongoose.Types.ObjectId
  ticker: string
  addedAt: Date
}

const WatchlistItemSchema = new Schema<IWatchlistItem>(
  {
    userId: { type: Schema.Types.ObjectId, required: true, ref: "User", index: true },
    ticker: { type: String, required: true, uppercase: true, trim: true },
    addedAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
)

WatchlistItemSchema.index({ userId: 1, ticker: 1 }, { unique: true })

export const WatchlistItem: Model<IWatchlistItem> =
  (() => {
    try { return mongoose.model<IWatchlistItem>("WatchlistItem") }
    catch { return mongoose.model<IWatchlistItem>("WatchlistItem", WatchlistItemSchema) }
  })()
