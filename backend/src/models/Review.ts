import mongoose, {Schema, type Document, type Types} from 'mongoose';

export interface IReview extends Document {
  transactionId: Types.ObjectId;
  listingId: Types.ObjectId;
  reviewerId: Types.ObjectId;
  revieweeId: Types.ObjectId;
  role: 'buyer_to_seller' | 'seller_to_buyer';
  rating: number;
  tags: string[];
  comment?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    transactionId: {type: Schema.Types.ObjectId, ref: 'Transaction', required: true},
    listingId: {type: Schema.Types.ObjectId, ref: 'Listing', required: true},
    reviewerId: {type: Schema.Types.ObjectId, ref: 'User', required: true},
    revieweeId: {type: Schema.Types.ObjectId, ref: 'User', required: true, index: true},
    role: {
      type: String,
      enum: ['buyer_to_seller', 'seller_to_buyer'],
      required: true,
    },
    rating: {type: Number, required: true, min: 1, max: 5},
    tags: {type: [String], default: []},
    comment: {type: String, trim: true, maxlength: 500},
  },
  {timestamps: true}
);

ReviewSchema.index({transactionId: 1, reviewerId: 1}, {unique: true});

export const Review = mongoose.model<IReview>('Review', ReviewSchema);
