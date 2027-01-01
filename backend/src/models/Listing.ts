import mongoose, {Schema, type Document, type Types} from 'mongoose';

export type ListingCondition = 'Like New' | 'Good' | 'Fair' | 'Heavily Used';
export type ListingStatus =
  | 'active'
  | 'reserved'
  | 'sold'
  | 'archived'
  | 'removed'
  | 'expired';

export interface IListingImage {
  url: string;
  fileId?: string;
  publicId?: string;
}

export interface IListing extends Document {
  collegeId: Types.ObjectId;
  sellerId: Types.ObjectId;
  title: string;
  description: string;
  categorySlug: string;
  priceInr: number;
  isFree: boolean;
  originalPriceInr?: number;
  condition: ListingCondition;
  status: ListingStatus;
  images: IListingImage[];
  pickupPoint: string;
  negotiable: boolean;
  department?: string;
  semester?: number;
  viewsCount: number;
  reservedForBuyerId?: Types.ObjectId;
  reservedUntil?: Date;
  expiresAt: Date;
  removedReason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ListingImageSchema = new Schema<IListingImage>(
  {
    url: {type: String, required: true},
    fileId: {type: String},
    publicId: {type: String},
  },
  {_id: false}
);

const ListingSchema = new Schema<IListing>(
  {
    collegeId: {type: Schema.Types.ObjectId, ref: 'College', required: true, index: true},
    sellerId: {type: Schema.Types.ObjectId, ref: 'User', required: true, index: true},
    title: {type: String, required: true, trim: true, minlength: 3, maxlength: 140},
    description: {type: String, required: true, trim: true, minlength: 10, maxlength: 2000},
    categorySlug: {type: String, required: true, index: true},
    priceInr: {type: Number, required: true, min: 0},
    isFree: {type: Boolean, default: false, index: true},
    originalPriceInr: {type: Number, min: 0},
    condition: {
      type: String,
      enum: ['Like New', 'Good', 'Fair', 'Heavily Used'],
      required: true,
    },
    status: {
      type: String,
      enum: ['active', 'reserved', 'sold', 'archived', 'removed', 'expired'],
      default: 'active',
      index: true,
    },
    images: {type: [ListingImageSchema], default: []},
    pickupPoint: {type: String, required: true, trim: true, maxlength: 120},
    negotiable: {type: Boolean, default: true},
    department: {type: String, trim: true, index: true},
    semester: {type: Number, min: 1, max: 8, index: true},
    viewsCount: {type: Number, default: 0, min: 0},
    reservedForBuyerId: {type: Schema.Types.ObjectId, ref: 'User'},
    reservedUntil: {type: Date},
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
    removedReason: {type: String, trim: true},
  },
  {timestamps: true}
);

ListingSchema.index({collegeId: 1, status: 1, createdAt: -1});
ListingSchema.index({title: 'text', description: 'text', pickupPoint: 'text'});

export const Listing = mongoose.model<IListing>('Listing', ListingSchema);
