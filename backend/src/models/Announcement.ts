import mongoose, {Schema, type Document, type Types} from 'mongoose';

export interface IAnnouncement extends Document {
  collegeId: Types.ObjectId;
  title: string;
  body: string;
  category: 'Notice' | 'Exam Week' | 'Safety' | 'Campus';
  pinned: boolean;
  active: boolean;
  publishedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const AnnouncementSchema = new Schema<IAnnouncement>(
  {
    collegeId: {type: Schema.Types.ObjectId, ref: 'College', required: true, index: true},
    title: {type: String, required: true, trim: true, minlength: 4, maxlength: 140},
    body: {type: String, required: true, trim: true, minlength: 10, maxlength: 1000},
    category: {
      type: String,
      enum: ['Notice', 'Exam Week', 'Safety', 'Campus'],
      default: 'Notice',
    },
    pinned: {type: Boolean, default: false},
    active: {type: Boolean, default: true, index: true},
    publishedBy: {type: String, required: true, trim: true},
  },
  {timestamps: true}
);

export const Announcement = mongoose.model<IAnnouncement>(
  'Announcement',
  AnnouncementSchema
);
