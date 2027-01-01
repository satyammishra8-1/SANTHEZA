import mongoose, {Schema, type Document} from 'mongoose';

export interface ICollege extends Document {
  slug: string;
  name: string;
  shortName: string;
  city: string;
  campusLocation: string;
  pickupPoints: string[];
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CollegeSchema = new Schema<ICollege>(
  {
    slug: {type: String, required: true, unique: true, lowercase: true, trim: true},
    name: {type: String, required: true, trim: true},
    shortName: {type: String, required: true, trim: true},
    city: {type: String, required: true, trim: true},
    campusLocation: {type: String, required: true, trim: true},
    pickupPoints: {type: [String], default: []},
    active: {type: Boolean, default: true},
  },
  {timestamps: true}
);

export const College = mongoose.model<ICollege>('College', CollegeSchema);
