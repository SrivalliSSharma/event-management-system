const express = require('express');
const Registration = require('../models/Registration');
const Event = require('../models/Event');
const { protect, authorize } = require('../middleware/authMiddleware');
const nodemailer = require('nodemailer');

const router = express.Router();

// Helper to send email via Ethereal 
const sendEmailNotification = async (userEmail, eventName) => {
    try {
        // Generate test SMTP service account from ethereal.email
        let testAccount = await nodemailer.createTestAccount();

        let transporter = nodemailer.createTransport({
            host: "smtp.ethereal.email",
            port: 587,
            secure: false, 
            auth: {
                user: testAccount.user,
                pass: testAccount.pass,
            },
        });

        let info = await transporter.sendMail({
            from: '"Event System" <no-reply@eventsys.com>',
            to: userEmail,
            subject: "Event Registration Confirmation",
            text: `You have successfully registered for ${eventName}.`,
            html: `<b>You have successfully registered for ${eventName}.</b>`,
        });

        console.log("Message sent: %s", info.messageId);
        console.log("Preview URL: %s", nodemailer.getTestMessageUrl(info));
    } catch (error) {
        console.error("Email sending failed:", error);
    }
};

// @desc    Register for an event
// @route   POST /api/registrations/:eventId
// @access  Private/User
router.post('/:eventId', protect, async (req, res) => {
    try {
        const eventId = req.params.eventId;
        
        // Ensure event exists
        const eventCheck = await Event.findById(eventId);
        if (!eventCheck) {
            return res.status(404).json({ success: false, error: 'Event not found' });
        }
        if (eventCheck.availableSeats <= 0) {
            return res.status(400).json({ success: false, error: 'No seats available for this event' });
        }

        // Check if already registered first
        const existingReg = await Registration.findOne({ user: req.user.id, event: eventId });
        if (existingReg) {
            return res.status(400).json({ success: false, error: 'You are already registered for this event' });
        }

        // Secure seat decrement first, then register
        // If two users hit concurrently, only one will succeed if 1 seat left.
        const event = await Event.findOneAndUpdate(
            { _id: eventId, availableSeats: { $gt: 0 } },
            { $inc: { availableSeats: -1 } },
            { new: true }
        );

        if (!event) {
            return res.status(400).json({ success: false, error: 'No seats available for this event' });
        }

        // Try creating registration
        try {
            const registration = await Registration.create({
                user: req.user.id,
                event: eventId
            });

            // Send email
            sendEmailNotification(req.user.email, event.name);

            return res.status(201).json({ success: true, data: registration });
        } catch (regError) {
             // Rollback the seat if registration creation failed (e.g. duplicate key via race condition)
             await Event.findByIdAndUpdate(eventId, { $inc: { availableSeats: 1 } });
             if (regError.code === 11000) {
                 return res.status(400).json({ success: false, error: 'You are already registered for this event' });
             }
             throw regError;
        }

    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @desc    Get user's registrations
// @route   GET /api/registrations/me
// @access  Private/User
router.get('/me', protect, async (req, res) => {
    try {
        const registrations = await Registration.find({ user: req.user.id }).populate('event');
        res.status(200).json({ success: true, count: registrations.length, data: registrations });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @desc    Get all registrations (Admin only)
// @route   GET /api/registrations
// @access  Private/Admin
router.get('/', protect, authorize('admin'), async (req, res) => {
    try {
        const registrations = await Registration.find().populate('user', 'name email').populate('event', 'name date');
        res.status(200).json({ success: true, count: registrations.length, data: registrations });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
