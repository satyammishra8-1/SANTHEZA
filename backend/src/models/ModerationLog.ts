import mongoose, {Schema, type Document, type Types} from 'mongoose';

export interface IModerationLog extends Document {
  collegeId: Types.ObjectId;
  adminId: Types.ObjectId;
  adminName: string;
  action: string;
  targetType: 'student' | 'listing' | 'report' | 'category' | 'announcement' | 'request';
  targetId?: Types.ObjectId;
  targetLabel: string;
  details: string;
  createdAt: Date;
}

const ModerationLogSchema = new Schema<IModerationLog>(
  {
    collegeId: {type: Schema.Types.ObjectId, ref: 'College', required: true, index: true},
    adminId: {type: Schema.Types.ObjectId, ref: 'User', required: true},
    adminName: {type: String, required: true, trim: true},
    action: {type: String, required: true, trim: true},
    targetType: {
      type: String,
      enum: ['student', 'listing', 'report', 'category', 'announcement', 'request'],
      required: true,
    },
    targetId: {type: Schema.Types.ObjectId},
    targetLabel: {type: String, required: true, trim: true},
    details: {type: String, required: true, trim: true},
  },
  {timestamps: {createdAt: true, updatedAt: false}}
);

ModerationLogSchema.index({collegeId: 1, createdAt: -1});

export const ModerationLog = mongoose.model<IModerationLog>(
  'ModerationLog',
  ModerationLogSchema
);
