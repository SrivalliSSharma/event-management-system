const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please add an event name'],
        trim: true,
        maxlength: [100, 'Name can not be more than 100 characters']
    },
    description: {
        type: String,
        required: [true, 'Please add a description'],
        maxlength: [1000, 'Description can not be more than 1000 characters']
    },
    date: {
        type: Date,
        required: [true, 'Please add a date and time for the event']
    },
    location: {
        type: String,
        required: [true, 'Please add a location']
    },
    image: {
        type: String,
        default: 'no-photo.jpg'
    },
    availableSeats: {
        type: Number,
        required: [true, 'Please specify the number of available seats'],
        min: 0
    },
    totalSeats: {
        type: Number,
        required: [true, 'Please specify the total number of seats']
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Event', EventSchema);
