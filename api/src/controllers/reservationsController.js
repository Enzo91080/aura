/**
 * @file reservationsController.js
 * @description Controller handling reservation operations.
 * @module controllers/reservationsController
 */

import { Reservation, TIME_SLOTS } from '../models/Reservation.js';
import { Table } from '../models/Table.js';

/**
 * Get available time slots configuration
 */
export const getTimeSlots = async (req, res, next) => {
  try {
    res.json({
      timeSlots: TIME_SLOTS,
      lunchSlots: TIME_SLOTS.filter(s => s.startsWith('12') || s.startsWith('13') || s.startsWith('14')),
      dinnerSlots: TIME_SLOTS.filter(s => s.startsWith('19') || s.startsWith('20') || s.startsWith('21') || s.startsWith('22'))
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Get available tables for a specific date, time slot and party size
 */
export const getAvailableTables = async (req, res, next) => {
  try {
    const { date, timeSlot, partySize } = req.query;

    if (!date || !timeSlot) {
      return res.status(400).json({ message: 'Date et créneau horaire requis' });
    }

    const reservationDate = new Date(date);
    reservationDate.setHours(0, 0, 0, 0);

    const minCapacity = partySize ? parseInt(partySize) : 1;

    // Find all active tables with sufficient capacity
    const allTables = await Table.find({ 
      isActive: true,
      capacity: { $gte: minCapacity }
    }).sort({ capacity: 1, sortOrder: 1 });

    // Find reservations for this date and time slot that block tables
    const existingReservations = await Reservation.find({
      date: reservationDate,
      timeSlot: timeSlot,
      status: { $in: ['PENDING', 'CONFIRMED'] }
    }).select('tableId');

    const reservedTableIds = existingReservations.map(r => r.tableId.toString());

    // Filter out reserved tables
    const availableTables = allTables.filter(
      table => !reservedTableIds.includes(table._id.toString())
    );

    res.json(availableTables);
  } catch (err) {
    next(err);
  }
};

/**
 * Create a new reservation (public endpoint)
 */
export const createReservation = async (req, res, next) => {
  try {
    const { tableId, customerName, customerEmail, customerPhone, date, timeSlot, partySize, note } = req.body;

    // Validate required fields
    if (!tableId || !customerName || !customerPhone || !date || !timeSlot || !partySize) {
      return res.status(400).json({ message: 'Tous les champs obligatoires doivent être remplis' });
    }

    // Validate time slot
    if (!TIME_SLOTS.includes(timeSlot)) {
      return res.status(400).json({ message: 'Créneau horaire invalide' });
    }

    const reservationDate = new Date(date);
    reservationDate.setHours(0, 0, 0, 0);

    // Check if date is not in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (reservationDate < today) {
      return res.status(400).json({ message: 'Impossible de réserver pour une date passée' });
    }

    // Check if table exists and is active
    const table = await Table.findById(tableId);
    if (!table || !table.isActive) {
      return res.status(400).json({ message: 'Table non disponible' });
    }

    // Check table capacity
    if (partySize > table.capacity) {
      return res.status(400).json({ 
        message: `Cette table a une capacité de ${table.capacity} personnes maximum` 
      });
    }

    // Check if table is already reserved for this slot
    const existingReservation = await Reservation.findOne({
      tableId,
      date: reservationDate,
      timeSlot,
      status: { $in: ['PENDING', 'CONFIRMED'] }
    });

    if (existingReservation) {
      return res.status(409).json({ message: 'Cette table est déjà réservée pour ce créneau' });
    }

    const reservation = await Reservation.create({
      tableId,
      customerName: customerName.trim(),
      customerEmail: customerEmail?.trim(),
      customerPhone: customerPhone.trim(),
      date: reservationDate,
      timeSlot,
      partySize: parseInt(partySize),
      note: note?.trim(),
      status: 'CONFIRMED'
    });

    // Populate table info for response
    await reservation.populate('table');

    res.status(201).json(reservation);
  } catch (err) {
    next(err);
  }
};

/**
 * Get all reservations (admin endpoint)
 */
export const listReservations = async (req, res, next) => {
  try {
    const { date, status, tableId } = req.query;
    
    const filter = {};
    
    if (date) {
      const filterDate = new Date(date);
      filterDate.setHours(0, 0, 0, 0);
      const nextDay = new Date(filterDate);
      nextDay.setDate(nextDay.getDate() + 1);
      filter.date = { $gte: filterDate, $lt: nextDay };
    }
    
    if (status) {
      filter.status = status;
    }
    
    if (tableId) {
      filter.tableId = tableId;
    }

    const reservations = await Reservation.find(filter)
      .populate('table')
      .sort({ date: 1, timeSlot: 1 });

    res.json(reservations);
  } catch (err) {
    next(err);
  }
};

/**
 * Get reservations for a specific date (for calendar view)
 */
export const getReservationsByDate = async (req, res, next) => {
  try {
    const { date } = req.params;
    
    const filterDate = new Date(date);
    filterDate.setHours(0, 0, 0, 0);
    const nextDay = new Date(filterDate);
    nextDay.setDate(nextDay.getDate() + 1);

    const reservations = await Reservation.find({
      date: { $gte: filterDate, $lt: nextDay },
      status: { $in: ['PENDING', 'CONFIRMED', 'COMPLETED'] }
    })
      .populate('table')
      .sort({ timeSlot: 1 });

    res.json(reservations);
  } catch (err) {
    next(err);
  }
};

/**
 * Get a single reservation by ID
 */
export const getReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id).populate('table');
    
    if (!reservation) {
      return res.status(404).json({ message: 'Réservation non trouvée' });
    }

    res.json(reservation);
  } catch (err) {
    next(err);
  }
};

/**
 * Update reservation status (admin endpoint)
 */
export const updateReservationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const validStatuses = ['PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'NO_SHOW'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Statut invalide' });
    }

    const reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('table');

    if (!reservation) {
      return res.status(404).json({ message: 'Réservation non trouvée' });
    }

    res.json(reservation);
  } catch (err) {
    next(err);
  }
};

/**
 * Update a reservation (admin endpoint)
 */
export const updateReservation = async (req, res, next) => {
  try {
    const { tableId, customerName, customerEmail, customerPhone, date, timeSlot, partySize, note, status } = req.body;

    const reservation = await Reservation.findById(req.params.id);
    if (!reservation) {
      return res.status(404).json({ message: 'Réservation non trouvée' });
    }

    // If changing table or time, check availability
    if ((tableId && tableId !== reservation.tableId.toString()) || 
        (timeSlot && timeSlot !== reservation.timeSlot) ||
        (date && new Date(date).toDateString() !== reservation.date.toDateString())) {
      
      const checkDate = date ? new Date(date) : reservation.date;
      checkDate.setHours(0, 0, 0, 0);
      
      const existingReservation = await Reservation.findOne({
        _id: { $ne: req.params.id },
        tableId: tableId || reservation.tableId,
        date: checkDate,
        timeSlot: timeSlot || reservation.timeSlot,
        status: { $in: ['PENDING', 'CONFIRMED'] }
      });

      if (existingReservation) {
        return res.status(409).json({ message: 'Ce créneau n\'est plus disponible' });
      }
    }

    const updates = {};
    if (tableId) updates.tableId = tableId;
    if (customerName) updates.customerName = customerName.trim();
    if (customerEmail !== undefined) updates.customerEmail = customerEmail?.trim();
    if (customerPhone) updates.customerPhone = customerPhone.trim();
    if (date) {
      const newDate = new Date(date);
      newDate.setHours(0, 0, 0, 0);
      updates.date = newDate;
    }
    if (timeSlot) updates.timeSlot = timeSlot;
    if (partySize) updates.partySize = parseInt(partySize);
    if (note !== undefined) updates.note = note?.trim();
    if (status) updates.status = status;

    const updated = await Reservation.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }
    ).populate('table');

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

/**
 * Cancel a reservation (public endpoint - by phone lookup)
 */
export const cancelReservation = async (req, res, next) => {
  try {
    const { phone } = req.body;
    const { id } = req.params;

    const reservation = await Reservation.findById(id);
    
    if (!reservation) {
      return res.status(404).json({ message: 'Réservation non trouvée' });
    }

    // Verify phone number matches (simple security)
    if (reservation.customerPhone !== phone) {
      return res.status(403).json({ message: 'Numéro de téléphone incorrect' });
    }

    if (reservation.status === 'CANCELLED') {
      return res.status(400).json({ message: 'Cette réservation est déjà annulée' });
    }

    reservation.status = 'CANCELLED';
    await reservation.save();

    res.json({ message: 'Réservation annulée avec succès', reservation });
  } catch (err) {
    next(err);
  }
};

/**
 * Delete a reservation (admin endpoint)
 */
export const deleteReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findByIdAndDelete(req.params.id);
    
    if (!reservation) {
      return res.status(404).json({ message: 'Réservation non trouvée' });
    }

    res.json({ message: 'Réservation supprimée' });
  } catch (err) {
    next(err);
  }
};

/**
 * Get upcoming reservations count by date (for calendar dots)
 */
export const getReservationsCalendar = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);

    const reservations = await Reservation.aggregate([
      {
        $match: {
          date: { $gte: start, $lte: end },
          status: { $in: ['PENDING', 'CONFIRMED'] }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$date' } },
          count: { $sum: 1 }
        }
      }
    ]);

    const calendar = {};
    reservations.forEach(r => {
      calendar[r._id] = r.count;
    });

    res.json(calendar);
  } catch (err) {
    next(err);
  }
};
