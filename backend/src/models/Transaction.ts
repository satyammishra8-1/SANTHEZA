import mongoose, {Schema, type Document, type Types} from 'mongoose';

export type TransactionStatus = 'handover_planned' | 'completed' | 'cancelled';

export interface ITransaction extends Document {
  collegeId: Types.ObjectId;
  listingId: Types.ObjectId;
  offerId?: Types.ObjectId;
  buyerId: Types.ObjectId;
  sellerId: Types.ObjectId;
  agreedAmountInr: number;
  pickupPoint: string;
  scheduledAt?: string;
  status: TransactionStatus;
  buyerConfirmed: boolean;
  sellerConfirmed: boolean;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    collegeId: {type: Schema.Types.ObjectId, ref: 'College', required: true, index: true},
    listingId: {type: Schema.Types.ObjectId, ref: 'Listing', required: true, index: true},
    offerId: {type: Schema.Types.ObjectId, ref: 'Offer'},
    buyerId: {type: Schema.Types.ObjectId, ref: 'User', required: true, index: true},
    sellerId: {type: Schema.Types.ObjectId, ref: 'User', required: true, index: true},
    agreedAmountInr: {type: Number, required: true, min: 0},
    pickupPoint: {type: String, required: true, trim: true, maxlength: 120},
    scheduledAt: {type: String, trim: true, maxlength: 100},
    status: {
      type: String,
      enum: ['handover_planned', 'completed', 'cancelled'],
      default: 'handover_planned',
      index: true,
    },
    buyerConfirmed: {type: Boolean, default: false},
    sellerConfirmed: {type: Boolean, default: false},
    completedAt: {type: Date},
  },
  {timestamps: true}
);

export const Transaction = mongoose.model<ITransaction>(
  'Transaction',
  TransactionSchema
);
