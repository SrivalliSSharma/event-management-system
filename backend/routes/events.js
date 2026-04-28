const express = require('express');
const { check, validationResult } = require('express-validator');
const Event = require('../models/Event');
const User = require('../models/User');
const Registration = require('../models/Registration');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/upload');
const { buildInterestProfile, recommendEvents } = require('../utils/recommendationEngine');

const router = express.Router();

const eventValidation = [
    check('name', 'Please add an event name').not().isEmpty().trim().escape(),
    check('description', 'Please add a description').not().isEmpty().trim().escape(),
    check('date', 'Please add a valid date').isISO8601().toDate(),
    check('location', 'Please add a location').not().isEmpty().trim().escape(),
    check('availableSeats', 'Please specify available seats as an integer').isInt({ min: 0 }),
    check('totalSeats', 'Please specify total seats as an integer').isInt({ min: 1 })
];

const validateRequest = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, errors: errors.array() });
    }
    next();
};

// @desc    Get all events
// @route   GET /api/events
// @access  Public
router.get('/', async (req, res) => {
    try {
        // Allow simple search via query parameter ?search=keyword
        let query = {};
        if (req.query.search) {
            query.name = { $regex: req.query.search, $options: 'i' };
        }
        
        const events = await Event.find(query).sort({ date: 1 });
        res.status(200).json({ success: true, count: events.length, data: events });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @desc    Get recommended events
// @route   GET /api/events/recommendations
// @access  Private/User
router.get('/recommendations', protect, async (req, res) => {
    try {
        // Fetch user with viewedEvents populated
        const user = await User.findById(req.user.id).populate('viewedEvents');
        
        // Fetch user's registered events
        const registrations = await Registration.find({ user: req.user.id }).populate('event');
        const registeredEvents = registrations.map(reg => reg.event).filter(e => e != null);

        // Build interest profile from viewed + registered
        const allInteracted = [...(user.viewedEvents || []), ...registeredEvents];
        const profile = buildInterestProfile(allInteracted);

        // Fetch all upcoming events (exclude ones already registered for)
        const registeredEventIds = registeredEvents.map(e => e._id.toString());
        const candidateEvents = await Event.find({
            _id: { $nin: registeredEventIds },
            date: { $gte: new Date() } // only upcoming
        });

        const limit = 5; // Recommendation Count set to 5 per requirements
        let recommendations = recommendEvents(profile, candidateEvents, limit);

        res.status(200).json({ success: true, count: recommendations.length, data: recommendations });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
router.get('/:id', async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({ success: false, error: 'Event not found' });
        }
        res.status(200).json({ success: true, data: event });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @desc    Track event view
// @route   POST /api/events/:id/view
// @access  Private/User
router.post('/:id/view', protect, async (req, res) => {
    try {
        const eventId = req.params.id;
        // Don't add duplicate viewed events
        await User.findByIdAndUpdate(req.user.id, {
            $addToSet: { viewedEvents: eventId }
        });
        res.status(200).json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @desc    Create new event
// @route   POST /api/events
// @access  Private/Admin
router.post('/', protect, authorize('admin'), upload.single('image'), eventValidation, validateRequest, async (req, res) => {
    try {
        const eventData = { ...req.body };
        
        if (req.file) {
            eventData.image = req.file.filename;
        }

        const event = await Event.create(eventData);
        res.status(201).json({ success: true, data: event });
    } catch (error) {
        // Clean up uploaded file if creation fails? Normally yes, assuming simple case here
        res.status(500).json({ success: false, error: error.message });
    }
});

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private/Admin
router.put('/:id', protect, authorize('admin'), upload.single('image'), eventValidation, validateRequest, async (req, res) => {
    try {
        let event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({ success: false, error: 'Event not found' });
        }

        const eventData = { ...req.body };
        
        if (req.file) {
            eventData.image = req.file.filename;
        }

        event = await Event.findByIdAndUpdate(req.params.id, eventData, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: event });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private/Admin
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
    try {
        const event = await Event.findById(req.params.id);
        if (!event) {
            return res.status(404).json({ success: false, error: 'Event not found' });
        }

        await event.deleteOne();
        res.status(200).json({ success: true, data: {} });
    } catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});

module.exports = router;
