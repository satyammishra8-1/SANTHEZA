import mongoose, {Schema, type Document} from 'mongoose';

export interface ICategory extends Document {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  active: boolean;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const CategorySchema = new Schema<ICategory>(
  {
    slug: {type: String, required: true, unique: true, lowercase: true, trim: true},
    name: {type: String, required: true, trim: true},
    shortName: {type: String, required: true, trim: true},
    description: {type: String, required: true, trim: true},
    active: {type: Boolean, default: true, index: true},
    sortOrder: {type: Number, default: 0},
  },
  {timestamps: true}
);

export const Category = mongoose.model<ICategory>('Category', CategorySchema);
