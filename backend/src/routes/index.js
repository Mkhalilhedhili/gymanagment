import { Router } from 'express';
import { authRoutes } from './auth.routes.js';
import { memberRoutes } from './member.routes.js';
import { coachRoutes } from './coach.routes.js';
import { subscriptionRoutes } from './subscription.routes.js';
import { paymentRoutes } from './payment.routes.js';
import { workoutRoutes } from './workout.routes.js';
import { notificationRoutes } from './notification.routes.js';
import { settingsRoutes } from './settings.routes.js';

export const apiRoutes = Router();

apiRoutes.get('/health', (req, res) => res.json({ ok: true, service: 'GymPro Manager API' }));
apiRoutes.use('/auth', authRoutes);
apiRoutes.use('/members', memberRoutes);
apiRoutes.use('/coaches', coachRoutes);
apiRoutes.use('/subscriptions', subscriptionRoutes);
apiRoutes.use('/payments', paymentRoutes);
apiRoutes.use('/workout-plans', workoutRoutes);
apiRoutes.use('/notifications', notificationRoutes);
apiRoutes.use('/settings', settingsRoutes);
