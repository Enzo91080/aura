/**
 * @file reservations.js
 * @description Express routes for reservation management.
 * @module routes/reservations
 */

import { Router } from 'express';
import { requireAuth, requireRole } from '../middlewares/auth.js';
import {
  getTimeSlots,
  getAvailableTables,
  createReservation,
  listReservations,
  getReservationsByDate,
  getReservation,
  updateReservationStatus,
  updateReservation,
  cancelReservation,
  deleteReservation,
  getReservationsCalendar
} from '../controllers/reservationsController.js';

const router = Router();

// ═══════════════════════════════════════════════════════════════
// PUBLIC ROUTES (no auth required)
// ═══════════════════════════════════════════════════════════════

/**
 * GET /api/reservations/time-slots
 * Get available time slots configuration
 */
router.get('/time-slots', getTimeSlots);

/**
 * GET /api/reservations/available-tables
 * Get available tables for a specific date, time slot and party size
 * Query params: date, timeSlot, partySize
 */
router.get('/available-tables', getAvailableTables);

/**
 * POST /api/reservations
 * Create a new reservation
 */
router.post('/', createReservation);

/**
 * POST /api/reservations/:id/cancel
 * Cancel a reservation (requires phone verification)
 */
router.post('/:id/cancel', cancelReservation);

// ═══════════════════════════════════════════════════════════════
// PROTECTED ROUTES (auth required)
// ═══════════════════════════════════════════════════════════════

/**
 * GET /api/reservations
 * List all reservations (admin)
 * Query params: date, status, tableId
 */
router.get('/', requireAuth(), listReservations);

/**
 * GET /api/reservations/calendar
 * Get reservations count by date for calendar view
 * Query params: startDate, endDate
 */
router.get('/calendar', requireAuth(), getReservationsCalendar);

/**
 * GET /api/reservations/date/:date
 * Get all reservations for a specific date
 */
router.get('/date/:date', requireAuth(), getReservationsByDate);

/**
 * GET /api/reservations/:id
 * Get a single reservation
 */
router.get('/:id', requireAuth(), getReservation);

/**
 * PATCH /api/reservations/:id/status
 * Update reservation status
 */
router.patch('/:id/status', requireAuth(), updateReservationStatus);

/**
 * PUT /api/reservations/:id
 * Update a reservation (manager only)
 */
router.put('/:id', requireAuth(), requireRole('MANAGER'), updateReservation);

/**
 * DELETE /api/reservations/:id
 * Delete a reservation (manager only)
 */
router.delete('/:id', requireAuth(), requireRole('MANAGER'), deleteReservation);

export default router;
