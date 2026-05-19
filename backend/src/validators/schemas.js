import Joi from 'joi';

const password = Joi.string().min(6).max(100);
const id = Joi.string().hex().length(24);

export const registerSchema = Joi.object({
  name: Joi.string().min(2).max(120).required(),
  email: Joi.string().email().required(),
  password: password.required(),
  phone: Joi.string().allow('', null)
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

export const memberSchema = Joi.object({
  name: Joi.string().min(2).max(120).required(),
  email: Joi.string().email().required(),
  password: password.optional(),
  phone: Joi.string().allow('', null),
  coachId: id.allow(null),
  dob: Joi.date().allow(null),
  gender: Joi.string().valid('female', 'male', 'other').allow(null),
  emergencyContact: Joi.string().allow('', null),
  joinedAt: Joi.date().allow(null),
  goal: Joi.string().allow('', null),
  heightCm: Joi.number().precision(2).allow(null),
  weightKg: Joi.number().precision(2).allow(null),
  status: Joi.string().valid('active', 'inactive', 'frozen').default('active')
});

export const memberUpdateSchema = Joi.object({
  name: Joi.string().min(2).max(120).optional(),
  phone: Joi.string().allow('', null),
  coachId: id.allow(null),
  dob: Joi.date().allow(null),
  gender: Joi.string().valid('female', 'male', 'other').allow(null),
  emergencyContact: Joi.string().allow('', null),
  goal: Joi.string().allow('', null),
  heightCm: Joi.number().precision(2).allow(null),
  weightKg: Joi.number().precision(2).allow(null),
  status: Joi.string().valid('active', 'inactive', 'frozen').optional(),
  userStatus: Joi.string().valid('active', 'inactive').optional()
});

export const coachSchema = Joi.object({
  name: Joi.string().min(2).max(120).required(),
  email: Joi.string().email().required(),
  password: password.optional(),
  phone: Joi.string().allow('', null),
  specialty: Joi.string().allow('', null),
  bio: Joi.string().allow('', null),
  hourlyRate: Joi.number().precision(2).min(0).default(0),
  status: Joi.string().valid('active', 'inactive').default('active')
});

export const coachUpdateSchema = Joi.object({
  name: Joi.string().min(2).max(120).optional(),
  phone: Joi.string().allow('', null),
  specialty: Joi.string().allow('', null),
  bio: Joi.string().allow('', null),
  hourlyRate: Joi.number().precision(2).min(0).optional(),
  status: Joi.string().valid('active', 'inactive').optional(),
  userStatus: Joi.string().valid('active', 'inactive').optional()
});

export const assignMembersSchema = Joi.object({
  memberIds: Joi.array().items(id).min(1).required()
});

export const subscriptionSchema = Joi.object({
  memberId: id.required(),
  planId: id.required(),
  startDate: Joi.date().required(),
  endDate: Joi.date().allow(null),
  status: Joi.string().valid('active', 'expired', 'cancelled').optional(),
  autoRenew: Joi.boolean().default(false)
});

export const subscriptionUpdateSchema = subscriptionSchema.fork(['memberId', 'planId', 'startDate'], (schema) => schema.optional());

export const paymentSchema = Joi.object({
  memberId: id.required(),
  subscriptionId: id.allow(null),
  amount: Joi.number().precision(2).min(0).required(),
  method: Joi.string().valid('cash', 'card', 'bank_transfer', 'mobile_money').default('card'),
  status: Joi.string().valid('paid', 'unpaid', 'refunded').required(),
  paidAt: Joi.date().allow(null),
  dueDate: Joi.date().allow(null),
  notes: Joi.string().allow('', null)
});

export const paymentUpdateSchema = paymentSchema.fork(['memberId', 'amount', 'status'], (schema) => schema.optional());

export const workoutPlanSchema = Joi.object({
  coachId: id.allow(null),
  memberId: id.required(),
  title: Joi.string().min(2).max(160).required(),
  description: Joi.string().allow('', null),
  level: Joi.string().valid('beginner', 'intermediate', 'advanced').default('beginner'),
  startDate: Joi.date().allow(null),
  endDate: Joi.date().allow(null),
  status: Joi.string().valid('active', 'completed', 'archived').default('active'),
  exercises: Joi.array().items(
    Joi.object({
      name: Joi.string().min(2).max(160).required(),
      sets: Joi.number().integer().min(1).allow(null),
      reps: Joi.string().max(40).allow('', null),
      weight: Joi.string().max(40).allow('', null),
      restSeconds: Joi.number().integer().min(0).allow(null),
      dayOrder: Joi.number().integer().min(1).default(1)
    })
  ).default([])
});

export const workoutPlanUpdateSchema = workoutPlanSchema.fork(['memberId', 'title'], (schema) => schema.optional());

export const exerciseSchema = Joi.object({
  name: Joi.string().min(2).max(160).required(),
  sets: Joi.number().integer().min(1).allow(null),
  reps: Joi.string().max(40).allow('', null),
  weight: Joi.string().max(40).allow('', null),
  restSeconds: Joi.number().integer().min(0).allow(null),
  dayOrder: Joi.number().integer().min(1).default(1)
});

export const completeExerciseSchema = Joi.object({
  completed: Joi.boolean().required()
});

export const notificationSchema = Joi.object({
  userId: id.allow(null),
  role: Joi.string().valid('admin', 'coach', 'member').allow(null),
  title: Joi.string().min(2).max(160).required(),
  message: Joi.string().min(2).required(),
  type: Joi.string().valid('subscription', 'payment', 'workout', 'system').default('system')
});

export const settingsSchema = Joi.object({
  gymName: Joi.string().min(2).max(160).optional(),
  email: Joi.string().email().optional(),
  phone: Joi.string().allow('', null),
  address: Joi.string().allow('', null),
  timezone: Joi.string().allow('', null),
  currency: Joi.string().max(10).optional(),
  theme: Joi.string().valid('dark', 'light').optional()
});

export const profileUpdateSchema = Joi.object({
  name: Joi.string().min(2).max(120).optional(),
  phone: Joi.string().allow('', null),
  avatarUrl: Joi.string().allow('', null)
});

export const passwordChangeSchema = Joi.object({
  currentPassword: Joi.string().required(),
  newPassword: password.required()
});
