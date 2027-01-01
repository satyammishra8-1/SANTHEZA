import mongoose, {Schema, type Document, type Types} from 'mongoose';

export type NotificationType =
  | 'message'
  | 'offer_received'
  | 'offer_accepted'
  | 'offer_declined'
  | 'offer_countered'
  | 'reservation_update'
  | 'transaction_completed'
  | 'request_response'
  | 'listing_status'
  | 'announcement';

export interface INotification extends Document {
  userId: Types.ObjectId;
  type: NotificationType;
  title: string;
  body: string;
  link?: string;
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NotificationSchema = new Schema<INotification>(
  {
    userId: {type: Schema.Types.ObjectId, ref: 'User', required: true, index: true},
    type: {
      type: String,
      enum: [
        'message',
        'offer_received',
        'offer_accepted',
        'offer_declined',
        'offer_countered',
        'reservation_update',
        'transaction_completed',
        'request_response',
        'listing_status',
        'announcement',
      ],
      required: true,
    },
    title: {type: String, required: true, trim: true},
    body: {type: String, required: true, trim: true},
    link: {type: String, trim: true},
    read: {type: Boolean, default: false, index: true},
  },
  {timestamps: true}
);

NotificationSchema.index({userId: 1, createdAt: -1});

export const Notification = mongoose.model<INotification>(
  'Notification',
  NotificationSchema
);
