import mongoose, {Schema, type Document, type Types} from 'mongoose';

export interface IBlock extends Document {
  blockerId: Types.ObjectId;
  blockedId: Types.ObjectId;
  createdAt: Date;
}

const BlockSchema = new Schema<IBlock>(
  {
    blockerId: {type: Schema.Types.ObjectId, ref: 'User', required: true, index: true},
    blockedId: {type: Schema.Types.ObjectId, ref: 'User', required: true},
  },
  {timestamps: {createdAt: true, updatedAt: false}}
);

BlockSchema.index({blockerId: 1, blockedId: 1}, {unique: true});

export const Block = mongoose.model<IBlock>('Block', BlockSchema);
