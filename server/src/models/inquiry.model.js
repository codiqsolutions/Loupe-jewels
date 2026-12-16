const mongoose = require('mongoose');

const inquirySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: false,
      default: null,
    },
    userInfo: {
      firstName: { type: String, default: '' },
      lastName: { type: String, default: '' },
      email: { type: String, default: '' },
      mobile: { type: String, default: '' },
      isGuest: { type: Boolean, default: true },
    },
    source: {
      type: String,
      required: true,
      default: 'Website WhatsApp',
    },
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'products',
      required: false,
      default: null,
    },
    productSnapshot: {
      title: { type: String, default: '' },
      productCode: { type: String, default: '' },
      priceText: { type: String, default: '' },
      metalColor: { type: String, default: '' },
      imageUrl: { type: String, default: '' },
      videoUrl: { type: String, default: '' },
      pageUrl: { type: String, default: '' },
    },
    message: {
      type: String,
      default: '',
    },
    pageUrl: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['NEW', 'CONTACTED', 'CONVERTED', 'CLOSED'],
      default: 'NEW',
    },
    adminNotes: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

const Inquiry = mongoose.model('inquiries', inquirySchema);

module.exports = Inquiry;
