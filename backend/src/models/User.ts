import mongoose, {Schema, type Document, type Types} from 'mongoose';

export type UserRole = 'student' | 'admin';
export type AccountStatus = 'active' | 'suspended';

export interface IUser extends Document {
  collegeId: Types.ObjectId;
  role: UserRole;
  accountStatus: AccountStatus;
  name: string;
  email: string;
  passwordHash: string;
  usn?: string;
  phone?: string;
  showPhoneInChat: boolean;
  department?: string;
  semester?: number;
  hostelOrArea?: string;
  bio?: string;
  ratingAvg: number;
  ratingCount: number;
  completedSalesCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    collegeId: {type: Schema.Types.ObjectId, ref: 'College', required: true, index: true},
    role: {type: String, enum: ['student', 'admin'], default: 'student', index: true},
    accountStatus: {type: String, enum: ['active', 'suspended'], default: 'active', index: true},
    name: {type: String, required: true, trim: true, minlength: 2, maxlength: 80},
    email: {type: String, required: true, unique: true, lowercase: true, trim: true},
    passwordHash: {type: String, required: true, select: false},
    usn: {type: String, trim: true, uppercase: true, maxlength: 20},
    phone: {type: String, trim: true, maxlength: 20},
    showPhoneInChat: {type: Boolean, default: false},
    department: {type: String, trim: true, maxlength: 80},
    semester: {type: Number, min: 1, max: 8},
    hostelOrArea: {type: String, trim: true, maxlength: 100},
    bio: {type: String, trim: true, maxlength: 240},
    ratingAvg: {type: Number, default: 0, min: 0, max: 5},
    ratingCount: {type: Number, default: 0, min: 0},
    completedSalesCount: {type: Number, default: 0, min: 0},
  },
  {timestamps: true}
);

UserSchema.index({collegeId: 1, usn: 1}, {unique: true, sparse: true});

export const User = mongoose.model<IUser>('User', UserSchema);
