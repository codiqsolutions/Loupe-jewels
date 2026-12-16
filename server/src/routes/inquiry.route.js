const express = require('express');
const router = express.Router();
const inquiryController = require('../controller/inquiry.controller.js');
const authenticate = require('../middleware/authenticate.js');

// Public / optional-auth endpoint so both logged-in users and guests can log WhatsApp inquiries
router.post('/', inquiryController.createInquiry);

// Admin endpoints for viewing, updating, and deleting inquiries
router.get('/admin', authenticate, inquiryController.getAllInquiries);
router.put('/admin/:inquiryId', authenticate, inquiryController.updateInquiryStatus);
router.delete('/admin/:inquiryId', authenticate, inquiryController.deleteInquiry);

module.exports = router;
