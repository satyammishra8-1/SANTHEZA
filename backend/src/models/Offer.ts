import mongoose, {Schema, type Document, type Types} from 'mongoose';

export type OfferStatus =
  | 'pending'
  | 'accepted'
  | 'declined'
  | 'countered'
  | 'withdrawn'
  | 'expired';

export interface IOffer extends Document {
  collegeId: Types.ObjectId;
  listingId: Types.ObjectId;
  buyerId: Types.ObjectId;
  sellerId: Types.ObjectId;
  amountInr: number;
  message?: string;
  pickupPoint?: string;
  proposedTime?: string;
  status: OfferStatus;
  counterAmountInr?: number;
  counterMessage?: string;
  expiresAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const OfferSchema = new Schema<IOffer>(
  {
    collegeId: {type: Schema.Types.ObjectId, ref: 'College', required: true, index: true},
    listingId: {type: Schema.Types.ObjectId, ref: 'Listing', required: true, index: true},
    buyerId: {type: Schema.Types.ObjectId, ref: 'User', required: true, index: true},
    sellerId: {type: Schema.Types.ObjectId, ref: 'User', required: true, index: true},
    amountInr: {type: Number, required: true, min: 0},
    message: {type: String, trim: true, maxlength: 500},
    pickupPoint: {type: String, trim: true, maxlength: 120},
    proposedTime: {type: String, trim: true, maxlength: 100},
    status: {
      type: String,
      enum: ['pending', 'accepted', 'declined', 'countered', 'withdrawn', 'expired'],
      default: 'pending',
      index: true,
    },
    counterAmountInr: {type: Number, min: 0},
    counterMessage: {type: String, trim: true, maxlength: 500},
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 48 * 60 * 60 * 1000),
    },
  },
  {timestamps: true}
);

export const Offer = mongoose.model<IOffer>('Offer', OfferSchema);
