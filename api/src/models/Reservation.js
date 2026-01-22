/**
 * @file Reservation.js
 * @description Mongoose model representing a table reservation.
 * @module models/Reservation
 */

import mongoose from 'mongoose';

/**
 * Reservation status enum
 * - PENDING: Reservation created, awaiting confirmation
 * - CONFIRMED: Reservation confirmed
 * - CANCELLED: Reservation cancelled by customer or staff
 * - COMPLETED: Customer has arrived and been seated
 * - NO_SHOW: Customer did not arrive
 */
const RESERVATION_STATUS = ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW'];

/**
 * Time slots for reservations (restaurant hours: 12:00-14:30 lunch, 19:00-22:30 dinner)
 */
export const TIME_SLOTS = [
  // Lunch service
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
  // Dinner service  
  '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '22:30'
];

/**
 * Mongoose schema defining a reservation.
 *
 * @typedef {Object} ReservationDocument
 * @property {ObjectId} tableId - Reference to the reserved table.
 * @property {string} customerName - Name for the reservation.
 * @property {string} customerEmail - Email for confirmation/contact.
 * @property {string} customerPhone - Phone number for contact.
 * @property {Date} date - Date of the reservation.
 * @property {string} timeSlot - Time slot (e.g., "12:00", "19:30").
 * @property {number} partySize - Number of guests.
 * @property {string} status - Reservation status.
 * @property {string} note - Special requests or notes.
 * @property {Date} createdAt - Creation timestamp.
 * @property {Date} updatedAt - Last update timestamp.
 */
const reservationSchema = new mongoose.Schema({
  tableId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Table', 
    required: true 
  },
  customerName: { 
    type: String, 
    required: true, 
    trim: true,
    minlength: 2,
    maxlength: 100
  },
  customerEmail: { 
    type: String, 
    trim: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Email invalide']
  },
  customerPhone: { 
    type: String, 
    required: true,
    trim: true
  },
  date: { 
    type: Date, 
    required: true 
  },
  timeSlot: { 
    type: String, 
    required: true,
    enum: TIME_SLOTS
  },
  partySize: { 
    type: Number, 
    required: true, 
    min: 1, 
    max: 20 
  },
  status: { 
    type: String, 
    enum: RESERVATION_STATUS, 
    default: 'CONFIRMED' 
  },
  note: { 
    type: String, 
    trim: true,
    maxlength: 500
  }
}, { timestamps: true });

// Index for finding reservations by date and table
reservationSchema.index({ date: 1, tableId: 1, timeSlot: 1 });
// Index for finding reservations by status
reservationSchema.index({ status: 1, date: 1 });
// Index for customer lookup
reservationSchema.index({ customerPhone: 1 });

/**
 * Virtual to get table details
 */
reservationSchema.virtual('table', {
  ref: 'Table',
  localField: 'tableId',
  foreignField: '_id',
  justOne: true
});

reservationSchema.set('toJSON', { virtuals: true });
reservationSchema.set('toObject', { virtuals: true });

export const Reservation = mongoose.model('Reservation', reservationSchema);
