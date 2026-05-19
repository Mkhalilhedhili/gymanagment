import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../db/mongoose.js';
import { Coach, Member, Notification, Payment, Settings, Subscription, SubscriptionPlan, User, WorkoutPlan } from '../models/index.js';

const oid = (value) => new mongoose.Types.ObjectId(value);

const ids = {
  users: {
    admin: oid('665000000000000000000001'),
    coach1: oid('665000000000000000000002'),
    coach2: oid('665000000000000000000003'),
    member1: oid('665000000000000000000004'),
    member2: oid('665000000000000000000005'),
    member3: oid('665000000000000000000006'),
    member4: oid('665000000000000000000007'),
    member5: oid('665000000000000000000008'),
    member6: oid('665000000000000000000009')
  },
  coaches: {
    coach1: oid('666000000000000000000001'),
    coach2: oid('666000000000000000000002')
  },
  members: {
    member1: oid('667000000000000000000001'),
    member2: oid('667000000000000000000002'),
    member3: oid('667000000000000000000003'),
    member4: oid('667000000000000000000004'),
    member5: oid('667000000000000000000005'),
    member6: oid('667000000000000000000006')
  },
  plans: {
    monthly: oid('668000000000000000000001'),
    three: oid('668000000000000000000002'),
    six: oid('668000000000000000000003'),
    yearly: oid('668000000000000000000004')
  },
  subscriptions: {
    one: oid('669000000000000000000001'),
    two: oid('669000000000000000000002'),
    three: oid('669000000000000000000003'),
    four: oid('669000000000000000000004'),
    five: oid('669000000000000000000005'),
    six: oid('669000000000000000000006')
  },
  workouts: {
    one: oid('66a000000000000000000001'),
    two: oid('66a000000000000000000002'),
    three: oid('66a000000000000000000003'),
    four: oid('66a000000000000000000004')
  }
};

async function seed() {
  await connectDatabase();

  await Promise.all([
    User.deleteMany({}),
    Coach.deleteMany({}),
    Member.deleteMany({}),
    SubscriptionPlan.deleteMany({}),
    Subscription.deleteMany({}),
    Payment.deleteMany({}),
    WorkoutPlan.deleteMany({}),
    Notification.deleteMany({}),
    Settings.deleteMany({})
  ]);

  const passwordHash = await bcrypt.hash('password', 10);

  await User.insertMany([
    { _id: ids.users.admin, name: 'Avery Stone', email: 'admin@gympro.com', password_hash: passwordHash, phone: '+1 555 0100', role: 'admin', status: 'active' },
    { _id: ids.users.coach1, name: 'Maya Brooks', email: 'coach1@gympro.com', password_hash: passwordHash, phone: '+1 555 0201', role: 'coach', status: 'active' },
    { _id: ids.users.coach2, name: 'Leo Carter', email: 'coach2@gympro.com', password_hash: passwordHash, phone: '+1 555 0202', role: 'coach', status: 'active' },
    { _id: ids.users.member1, name: 'Nina Patel', email: 'member1@gympro.com', password_hash: passwordHash, phone: '+1 555 0301', role: 'member', status: 'active' },
    { _id: ids.users.member2, name: 'Owen Rivera', email: 'member2@gympro.com', password_hash: passwordHash, phone: '+1 555 0302', role: 'member', status: 'active' },
    { _id: ids.users.member3, name: 'Priya Shah', email: 'member3@gympro.com', password_hash: passwordHash, phone: '+1 555 0303', role: 'member', status: 'active' },
    { _id: ids.users.member4, name: 'Marcus Chen', email: 'member4@gympro.com', password_hash: passwordHash, phone: '+1 555 0304', role: 'member', status: 'active' },
    { _id: ids.users.member5, name: 'Elena Reed', email: 'member5@gympro.com', password_hash: passwordHash, phone: '+1 555 0305', role: 'member', status: 'active' },
    { _id: ids.users.member6, name: 'Jon Bell', email: 'member6@gympro.com', password_hash: passwordHash, phone: '+1 555 0306', role: 'member', status: 'active' }
  ]);

  await Coach.insertMany([
    { _id: ids.coaches.coach1, user_id: ids.users.coach1, specialty: 'Strength and conditioning', bio: 'Builds practical strength programs with precise progression.', hourly_rate: 75, status: 'active' },
    { _id: ids.coaches.coach2, user_id: ids.users.coach2, specialty: 'Mobility and endurance', bio: 'Blends mobility, running mechanics, and sustainable conditioning.', hourly_rate: 65, status: 'active' }
  ]);

  await Member.insertMany([
    { _id: ids.members.member1, user_id: ids.users.member1, coach_id: ids.coaches.coach1, dob: '1995-04-18', gender: 'female', emergency_contact: 'Raj Patel +1 555 9001', joined_at: '2026-01-05', goal: 'Build lean muscle', height_cm: 168, weight_kg: 64, status: 'active' },
    { _id: ids.members.member2, user_id: ids.users.member2, coach_id: ids.coaches.coach1, dob: '1991-09-12', gender: 'male', emergency_contact: 'Ana Rivera +1 555 9002', joined_at: '2026-02-01', goal: 'Lose 15 pounds', height_cm: 180, weight_kg: 92.5, status: 'active' },
    { _id: ids.members.member3, user_id: ids.users.member3, coach_id: ids.coaches.coach2, dob: '1988-11-02', gender: 'female', emergency_contact: 'Isha Shah +1 555 9003', joined_at: '2025-12-15', goal: 'Improve mobility', height_cm: 163, weight_kg: 58, status: 'active' },
    { _id: ids.members.member4, user_id: ids.users.member4, coach_id: ids.coaches.coach2, dob: '1998-07-30', gender: 'male', emergency_contact: 'Wei Chen +1 555 9004', joined_at: '2026-03-10', goal: 'Run a 10K', height_cm: 176, weight_kg: 74.2, status: 'active' },
    { _id: ids.members.member5, user_id: ids.users.member5, coach_id: ids.coaches.coach1, dob: '1994-02-22', gender: 'female', emergency_contact: 'Theo Reed +1 555 9005', joined_at: '2025-10-20', goal: 'Powerlifting total', height_cm: 171, weight_kg: 72, status: 'frozen' },
    { _id: ids.members.member6, user_id: ids.users.member6, dob: '1986-06-14', gender: 'male', emergency_contact: 'Kate Bell +1 555 9006', joined_at: '2026-04-11', goal: 'General fitness', height_cm: 183, weight_kg: 85, status: 'inactive' }
  ]);

  await SubscriptionPlan.insertMany([
    { _id: ids.plans.monthly, name: 'Monthly', duration_months: 1, price: 59, status: 'active' },
    { _id: ids.plans.three, name: '3 Months', duration_months: 3, price: 159, status: 'active' },
    { _id: ids.plans.six, name: '6 Months', duration_months: 6, price: 299, status: 'active' },
    { _id: ids.plans.yearly, name: 'Yearly', duration_months: 12, price: 549, status: 'active' }
  ]);

  await Subscription.insertMany([
    { _id: ids.subscriptions.one, member_id: ids.members.member1, plan_id: ids.plans.three, start_date: '2026-04-01', end_date: '2026-07-01', status: 'active', auto_renew: true, created_by: ids.users.admin },
    { _id: ids.subscriptions.two, member_id: ids.members.member2, plan_id: ids.plans.monthly, start_date: '2026-05-01', end_date: '2026-06-01', status: 'active', auto_renew: false, created_by: ids.users.admin },
    { _id: ids.subscriptions.three, member_id: ids.members.member3, plan_id: ids.plans.yearly, start_date: '2025-11-01', end_date: '2026-11-01', status: 'active', auto_renew: true, created_by: ids.users.admin },
    { _id: ids.subscriptions.four, member_id: ids.members.member4, plan_id: ids.plans.monthly, start_date: '2026-01-01', end_date: '2026-02-01', status: 'expired', auto_renew: false, created_by: ids.users.admin },
    { _id: ids.subscriptions.five, member_id: ids.members.member5, plan_id: ids.plans.six, start_date: '2025-08-15', end_date: '2026-02-15', status: 'expired', auto_renew: false, created_by: ids.users.admin },
    { _id: ids.subscriptions.six, member_id: ids.members.member6, plan_id: ids.plans.monthly, start_date: '2026-04-01', end_date: '2026-05-01', status: 'expired', auto_renew: false, created_by: ids.users.admin }
  ]);

  await Payment.insertMany([
    { member_id: ids.members.member1, subscription_id: ids.subscriptions.one, amount: 159, method: 'card', status: 'paid', paid_at: '2026-04-01T10:20:00.000Z', due_date: '2026-04-01', invoice_number: 'INV-26040101', notes: '3 month plan paid in full' },
    { member_id: ids.members.member2, subscription_id: ids.subscriptions.two, amount: 59, method: 'cash', status: 'paid', paid_at: '2026-05-01T09:10:00.000Z', due_date: '2026-05-01', invoice_number: 'INV-26050102', notes: 'Monthly renewal' },
    { member_id: ids.members.member3, subscription_id: ids.subscriptions.three, amount: 549, method: 'bank_transfer', status: 'paid', paid_at: '2025-11-01T16:30:00.000Z', due_date: '2025-11-01', invoice_number: 'INV-25110103', notes: 'Yearly membership' },
    { member_id: ids.members.member4, subscription_id: ids.subscriptions.four, amount: 59, method: 'card', status: 'unpaid', due_date: '2026-02-01', invoice_number: 'INV-26020104', notes: 'Payment reminder sent' },
    { member_id: ids.members.member5, subscription_id: ids.subscriptions.five, amount: 299, method: 'mobile_money', status: 'paid', paid_at: '2025-08-15T12:00:00.000Z', due_date: '2025-08-15', invoice_number: 'INV-25081505', notes: 'Six month plan' },
    { member_id: ids.members.member6, subscription_id: ids.subscriptions.six, amount: 59, method: 'cash', status: 'unpaid', due_date: '2026-05-01', invoice_number: 'INV-26050106', notes: 'Inactive account balance' }
  ]);

  await WorkoutPlan.insertMany([
    {
      _id: ids.workouts.one,
      coach_id: ids.coaches.coach1,
      member_id: ids.members.member1,
      title: 'Lean Strength Foundation',
      description: 'Three day strength cycle with steady volume progression.',
      level: 'intermediate',
      start_date: '2026-05-01',
      end_date: '2026-06-15',
      status: 'active',
      exercises: [
        { name: 'Back Squat', sets: 4, reps: '6', weight: '70%', rest_seconds: 120, day_order: 1, completed: false },
        { name: 'Bench Press', sets: 4, reps: '8', weight: 'moderate', rest_seconds: 90, day_order: 1, completed: true },
        { name: 'Romanian Deadlift', sets: 3, reps: '10', weight: 'moderate', rest_seconds: 90, day_order: 2, completed: false }
      ]
    },
    {
      _id: ids.workouts.two,
      coach_id: ids.coaches.coach1,
      member_id: ids.members.member2,
      title: 'Fat Loss Circuit Block',
      description: 'Low rest full-body circuits and incline cardio.',
      level: 'beginner',
      start_date: '2026-05-06',
      end_date: '2026-06-06',
      status: 'active',
      exercises: [
        { name: 'Kettlebell Swing', sets: 5, reps: '15', weight: 'light', rest_seconds: 45, day_order: 1, completed: true },
        { name: 'Incline Walk', sets: 1, reps: '20 min', weight: 'zone 2', rest_seconds: 0, day_order: 1, completed: false }
      ]
    },
    {
      _id: ids.workouts.three,
      coach_id: ids.coaches.coach2,
      member_id: ids.members.member3,
      title: 'Mobility Reset',
      description: 'Daily controlled mobility and light strength work.',
      level: 'beginner',
      start_date: '2026-04-15',
      end_date: '2026-06-01',
      status: 'active',
      exercises: [
        { name: 'Hip CARs', sets: 3, reps: '6 each', weight: 'bodyweight', rest_seconds: 30, day_order: 1, completed: true },
        { name: 'Goblet Squat Hold', sets: 4, reps: '30 sec', weight: 'light', rest_seconds: 60, day_order: 2, completed: false }
      ]
    },
    {
      _id: ids.workouts.four,
      coach_id: ids.coaches.coach2,
      member_id: ids.members.member4,
      title: '10K Base Builder',
      description: 'Run/walk intervals, posterior chain strength, and recovery.',
      level: 'intermediate',
      start_date: '2026-05-01',
      end_date: '2026-07-01',
      status: 'active',
      exercises: [
        { name: 'Run Walk Intervals', sets: 1, reps: '30 min', weight: 'easy', rest_seconds: 0, day_order: 1, completed: false },
        { name: 'Single Leg Deadlift', sets: 3, reps: '8 each', weight: 'light', rest_seconds: 60, day_order: 2, completed: false }
      ]
    }
  ]);

  await Notification.insertMany([
    { user_id: ids.users.admin, title: 'Two subscriptions expired', message: 'Marcus and Elena need renewal follow-up this week.', type: 'subscription', status: 'unread' },
    { role: 'coach', title: 'New member assignment', message: 'Review your assigned members and add workouts for active starters.', type: 'workout', status: 'unread' },
    { user_id: ids.users.member1, title: 'Workout updated', message: 'Maya added new lower-body strength work to your plan.', type: 'workout', status: 'unread' },
    { user_id: ids.users.member2, title: 'Payment received', message: 'Your latest membership payment has been recorded.', type: 'payment', status: 'read' },
    { user_id: ids.users.member4, title: 'Subscription expired', message: 'Your membership expired on 2026-02-01. Renew to keep training.', type: 'subscription', status: 'unread' }
  ]);

  await Settings.create({
    key: 'default',
    gym_name: 'GymPro Performance Club',
    email: 'hello@gympro.local',
    phone: '+1 555 0000',
    address: '120 Iron Avenue, Fitness District',
    timezone: 'Africa/Lagos',
    currency: 'USD',
    theme: 'dark'
  });

  console.log('MongoDB seed complete. Demo password for every user is: password');
}

seed()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
