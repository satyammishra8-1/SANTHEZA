import mongoose, {Schema, type Document, type Types} from 'mongoose';

export interface IWishlist extends Document {
  userId: Types.ObjectId;
  listingId: Types.ObjectId;
  createdAt: Date;
}

const WishlistSchema = new Schema<IWishlist>(
  {
    userId: {type: Schema.Types.ObjectId, ref: 'User', required: true, index: true},
    listingId: {type: Schema.Types.ObjectId, ref: 'Listing', required: true, index: true},
  },
  {timestamps: {createdAt: true, updatedAt: false}}
);

WishlistSchema.index({userId: 1, listingId: 1}, {unique: true});

export const Wishlist = mongoose.model<IWishlist>('Wishlist', WishlistSchema);
