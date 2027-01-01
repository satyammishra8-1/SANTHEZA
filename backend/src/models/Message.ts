import mongoose, {Schema, type Document, type Types} from 'mongoose';

export interface IMessage extends Document {
  conversationId: Types.ObjectId;
  senderId: Types.ObjectId;
  text: string;
  readBy: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    conversationId: {
      type: Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
      index: true,
    },
    senderId: {type: Schema.Types.ObjectId, ref: 'User', required: true},
    text: {type: String, required: true, trim: true, maxlength: 2000},
    readBy: {type: [{type: Schema.Types.ObjectId, ref: 'User'}], default: []},
  },
  {timestamps: true}
);

MessageSchema.index({conversationId: 1, createdAt: 1});

export const Message = mongoose.model<IMessage>('Message', MessageSchema);
