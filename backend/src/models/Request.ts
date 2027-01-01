import mongoose, {Schema, type Document, type Types} from 'mongoose';

export type RequestStatus = 'open' | 'fulfilled' | 'closed';

export interface IRequest extends Document {
  collegeId: Types.ObjectId;
  requesterId: Types.ObjectId;
  title: string;
  description: string;
  categorySlug: string;
  maxBudgetInr: number;
  department?: string;
  semester?: number;
  neededBy?: Date;
  status: RequestStatus;
  responsesCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const RequestSchema = new Schema<IRequest>(
  {
    collegeId: {type: Schema.Types.ObjectId, ref: 'College', required: true, index: true},
    requesterId: {type: Schema.Types.ObjectId, ref: 'User', required: true, index: true},
    title: {type: String, required: true, trim: true, minlength: 4, maxlength: 140},
    description: {type: String, required: true, trim: true, minlength: 8, maxlength: 1200},
    categorySlug: {type: String, required: true, index: true},
    maxBudgetInr: {type: Number, required: true, min: 0},
    department: {type: String, trim: true},
    semester: {type: Number, min: 1, max: 8},
    neededBy: {type: Date},
    status: {
      type: String,
      enum: ['open', 'fulfilled', 'closed'],
      default: 'open',
      index: true,
    },
    responsesCount: {type: Number, default: 0, min: 0},
  },
  {timestamps: true}
);

RequestSchema.index({collegeId: 1, status: 1, createdAt: -1});

export const BuyerRequest = mongoose.model<IRequest>('Request', RequestSchema);
