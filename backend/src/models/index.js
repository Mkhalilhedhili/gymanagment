import mongoose from 'mongoose';

const { Schema } = mongoose;

const baseOptions = {
  timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  versionKey: false
};

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password_hash: { type: String, required: true },
    phone: String,
    role: { type: String, enum: ['admin', 'coach', 'member'], required: true },
    avatar_url: String,
    status: { type: String, enum: ['active', 'inactive'], default: 'active' }
  },
  baseOptions
);

const coachSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    specialty: String,
    bio: String,
    hourly_rate: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' }
  },
  baseOptions
);

const memberSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    coach_id: { type: Schema.Types.ObjectId, ref: 'Coach' },
    dob: Date,
    gender: { type: String, enum: ['female', 'male', 'other', null], default: null },
    emergency_contact: String,
    joined_at: { type: Date, required: true },
    goal: String,
    height_cm: Number,
    weight_kg: Number,
    status: { type: String, enum: ['active', 'inactive', 'frozen'], default: 'active' }
  },
  baseOptions
);

const subscriptionPlanSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    duration_months: { type: Number, required: true },
    price: { type: Number, required: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' }
  },
  baseOptions
);

const subscriptionSchema = new Schema(
  {
    member_id: { type: Schema.Types.ObjectId, ref: 'Member', required: true },
    plan_id: { type: Schema.Types.ObjectId, ref: 'SubscriptionPlan', required: true },
    start_date: { type: Date, required: true },
    end_date: { type: Date, required: true },
    status: { type: String, enum: ['active', 'expired', 'cancelled'], default: 'active' },
    auto_renew: { type: Boolean, default: false },
    created_by: { type: Schema.Types.ObjectId, ref: 'User' }
  },
  baseOptions
);

const paymentSchema = new Schema(
  {
    member_id: { type: Schema.Types.ObjectId, ref: 'Member', required: true },
    subscription_id: { type: Schema.Types.ObjectId, ref: 'Subscription' },
    amount: { type: Number, required: true },
    method: { type: String, enum: ['cash', 'card', 'bank_transfer', 'mobile_money'], default: 'card' },
    status: { type: String, enum: ['paid', 'unpaid', 'refunded'], required: true },
    paid_at: Date,
    due_date: Date,
    invoice_number: { type: String, required: true, unique: true },
    notes: String
  },
  baseOptions
);

const workoutExerciseSchema = new Schema(
  {
    name: { type: String, required: true },
    sets: Number,
    reps: String,
    weight: String,
    rest_seconds: Number,
    day_order: { type: Number, default: 1 },
    completed: { type: Boolean, default: false },
    completed_at: Date
  },
  { ...baseOptions, _id: true }
);

const workoutPlanSchema = new Schema(
  {
    coach_id: { type: Schema.Types.ObjectId, ref: 'Coach', required: true },
    member_id: { type: Schema.Types.ObjectId, ref: 'Member', required: true },
    title: { type: String, required: true },
    description: String,
    level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
    start_date: Date,
    end_date: Date,
    status: { type: String, enum: ['active', 'completed', 'archived'], default: 'active' },
    exercises: [workoutExerciseSchema]
  },
  baseOptions
);

const notificationSchema = new Schema(
  {
    user_id: { type: Schema.Types.ObjectId, ref: 'User' },
    role: { type: String, enum: ['admin', 'coach', 'member', null], default: null },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['subscription', 'payment', 'workout', 'system'], default: 'system' },
    status: { type: String, enum: ['unread', 'read'], default: 'unread' }
  },
  baseOptions
);

const settingsSchema = new Schema(
  {
    key: { type: String, unique: true, default: 'default' },
    gym_name: { type: String, required: true },
    email: String,
    phone: String,
    address: String,
    timezone: { type: String, default: 'Africa/Lagos' },
    currency: { type: String, default: 'USD' },
    theme: { type: String, enum: ['dark', 'light'], default: 'dark' }
  },
  baseOptions
);

userSchema.index({ role: 1, status: 1 });
memberSchema.index({ coach_id: 1, status: 1 });
subscriptionSchema.index({ status: 1, end_date: 1 });
paymentSchema.index({ status: 1, paid_at: 1, due_date: 1 });
workoutPlanSchema.index({ coach_id: 1, member_id: 1, status: 1 });
notificationSchema.index({ user_id: 1, status: 1 });
notificationSchema.index({ role: 1, status: 1 });

export const User = mongoose.model('User', userSchema);
export const Coach = mongoose.model('Coach', coachSchema);
export const Member = mongoose.model('Member', memberSchema);
export const SubscriptionPlan = mongoose.model('SubscriptionPlan', subscriptionPlanSchema);
export const Subscription = mongoose.model('Subscription', subscriptionSchema);
export const Payment = mongoose.model('Payment', paymentSchema);
export const WorkoutPlan = mongoose.model('WorkoutPlan', workoutPlanSchema);
export const Notification = mongoose.model('Notification', notificationSchema);
export const Settings = mongoose.model('Settings', settingsSchema);
