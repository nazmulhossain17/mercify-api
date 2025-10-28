const mongoose = require('mongoose');

const contactSchema = new mongoose.Schema({
  subject: {
    type: String,
    required: true
  },
  priorityLevel: {
    type: String,
    required: true,
  },
  message: {
    type: String,
    required: true
  },
  attachment: {
    type: String,
    default: null
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

const Contact = mongoose.model('Contact', contactSchema);

export default Contact;