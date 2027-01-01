import mongoose, {Schema, type Document, type Types} from 'mongoose';

export interface IConversation extends Document {
  collegeId: Types.ObjectId;
  listingId?: Types.ObjectId;
  requestId?: Types.ObjectId;
  participantIds: Types.ObjectId[];
  lastMessageAt: Date;
  lastMessagePreview: string;
  unreadCounts: Map<string, number>;
  createdAt: Date;
  updatedAt: Date;
}

const ConversationSchema = new Schema<IConversation>(
  {
    collegeId: {type: Schema.Types.ObjectId, ref: 'College', required: true, index: true},
    listingId: {type: Schema.Types.ObjectId, ref: 'Listing', index: true},
    requestId: {type: Schema.Types.ObjectId, ref: 'Request', index: true},
    participantIds: {
      type: [{type: Schema.Types.ObjectId, ref: 'User'}],
      required: true,
      index: true,
    },
    lastMessageAt: {type: Date, default: Date.now, index: true},
    lastMessagePreview: {type: String, default: ''},
    unreadCounts: {type: Map, of: Number, default: {}},
  },
  {timestamps: true}
);

export const Conversation = mongoose.model<IConversation>(
  'Conversation',
  ConversationSchema
);
