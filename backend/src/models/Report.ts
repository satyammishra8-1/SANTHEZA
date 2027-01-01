import mongoose, {Schema, type Document, type Types} from 'mongoose';

export interface IReport extends Document {
  collegeId: Types.ObjectId;
  targetType: 'listing' | 'user' | 'request';
  targetId: Types.ObjectId;
  targetLabel: string;
  reporterId: Types.ObjectId;
  reason: string;
  details: string;
  status: 'pending' | 'reviewed' | 'dismissed';
  adminNote?: string;
  resolvedBy?: Types.ObjectId;
  resolvedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ReportSchema = new Schema<IReport>(
  {
    collegeId: {type: Schema.Types.ObjectId, ref: 'College', required: true, index: true},
    targetType: {type: String, enum: ['listing', 'user', 'request'], required: true},
    targetId: {type: Schema.Types.ObjectId, required: true, index: true},
    targetLabel: {type: String, required: true, trim: true},
    reporterId: {type: Schema.Types.ObjectId, ref: 'User', required: true},
    reason: {type: String, required: true, trim: true},
    details: {type: String, required: true, trim: true, maxlength: 1000},
    status: {
      type: String,
      enum: ['pending', 'reviewed', 'dismissed'],
      default: 'pending',
      index: true,
    },
    adminNote: {type: String, trim: true},
    resolvedBy: {type: Schema.Types.ObjectId, ref: 'User'},
    resolvedAt: {type: Date},
  },
  {timestamps: true}
);

export const Report = mongoose.model<IReport>('Report', ReportSchema);
