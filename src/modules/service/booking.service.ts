import { ServiceSlot } from './service-slot.model';
import { Appointment } from './appointment.model';
import mongoose from 'mongoose';

export class BookingService {
    /**
     * Generates 30-min slots for a staff member for a given day.
     */
    static async generateDailySlots(businessId: string, staffId: string, date: Date, startTime: string, endTime: string) {
        const slots = [];
        let [currentHour, currentMin] = startTime.split(':').map(Number);
        const [endHour, endMin] = endTime.split(':').map(Number);

        while (currentHour < endHour || (currentHour === endHour && currentMin < endMin)) {
            const slotStart = `${currentHour.toString().padStart(2, '0')}:${currentMin.toString().padStart(2, '0')}`;
            
            currentMin += 30;
            if (currentMin >= 60) {
                currentHour += 1;
                currentMin -= 60;
            }

            const slotEnd = `${currentHour.toString().padStart(2, '0')}:${currentMin.toString().padStart(2, '0')}`;
            
            slots.push({
                startTime: slotStart,
                endTime: slotEnd,
                status: 'available'
            });
        }

        return await ServiceSlot.create({
            businessId,
            staffId,
            date: new Date(date).setHours(0, 0, 0, 0),
            slots
        });
    }

    /**
     * Books a specific slot for a customer.
     */
    static async createBooking(businessId: string, customerId: string, staffId: string, serviceId: string, date: Date, slotTime: string) {
        const d = new Date(date);
        d.setHours(0, 0, 0, 0);

        const serviceSlot = await ServiceSlot.findOne({ businessId, staffId, date: d });
        if (!serviceSlot) throw { statusCode: 404, message: 'No slots found for this day' };

        const slotIndex = serviceSlot.slots.findIndex(s => s.startTime === slotTime);
        if (slotIndex === -1) throw { statusCode: 404, message: 'Specific slot not found' };
        if (serviceSlot.slots[slotIndex].status !== 'available') {
            throw { statusCode: 400, message: 'Slot is no longer available' };
        }

        // Create Appointment
        const appointment = await Appointment.create({
            businessId,
            customerId,
            staffId,
            serviceId,
            scheduledAt: new Date(date), // Should ideally combine date + slotTime
            status: 'requested'
        });

        // Mark slot as booked
        serviceSlot.slots[slotIndex].status = 'booked';
        serviceSlot.slots[slotIndex].bookingId = appointment._id;
        await serviceSlot.save();

        return appointment;
    }

    /**
     * Confirms a booking and updates slot status if needed.
     */
    static async confirmBooking(bookingId: string) {
        const appointment = await Appointment.findById(bookingId);
        if (!appointment) throw { statusCode: 404, message: 'Booking not found' };

        appointment.status = 'confirmed';
        await appointment.save();

        // Trigger notification logic here (WhatsApp/Email)
        return appointment;
    }
}
