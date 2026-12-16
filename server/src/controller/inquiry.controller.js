const Inquiry = require('../models/inquiry.model.js');
const jwtProvider = require('../config/jwtProvider.js');
const userService = require('../services/user.service.js');

/**
 * Optionally resolves authenticated user from Bearer token without failing for guests.
 */
async function resolveOptionalUser(req) {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.startsWith('Bearer ')
      ? authHeader.split(' ')[1]
      : null;
    if (!token) return null;

    const userId = jwtProvider.getUserIdFromToken(token);
    if (!userId) return null;

    return await userService.findUserById(userId);
  } catch {
    return null;
  }
}

const createInquiry = async (req, res) => {
  try {
    const authUser = await resolveOptionalUser(req);
    const {
      source = 'Website WhatsApp',
      productId = null,
      productSnapshot = {},
      message = '',
      pageUrl = '',
      guestInfo = {},
    } = req.body || {};

    const isValidObjectId = (id) =>
      typeof id === 'string' && /^[0-9a-fA-F]{24}$/.test(id);

    const userInfo = authUser
      ? {
          firstName: authUser.firstName || '',
          lastName: authUser.lastName || '',
          email: authUser.email || '',
          mobile: authUser.mobile || '',
          isGuest: false,
        }
      : {
          firstName: guestInfo.firstName || '',
          lastName: guestInfo.lastName || '',
          email: guestInfo.email || '',
          mobile: guestInfo.mobile || '',
          isGuest: true,
        };

    const inquiry = await Inquiry.create({
      user: authUser ? authUser._id : null,
      userInfo,
      source,
      product: isValidObjectId(productId) ? productId : null,
      productSnapshot: {
        title: productSnapshot.title || '',
        productCode: productSnapshot.productCode || '',
        priceText: productSnapshot.priceText || '',
        metalColor: productSnapshot.metalColor || '',
        imageUrl: productSnapshot.imageUrl || '',
        videoUrl: productSnapshot.videoUrl || '',
        pageUrl: productSnapshot.pageUrl || pageUrl || '',
      },
      message,
      pageUrl: pageUrl || productSnapshot.pageUrl || '',
      status: 'NEW',
    });

    return res.status(201).json(inquiry);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const getAllInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find()
      .populate('user', 'firstName lastName email mobile role')
      .populate('product', 'title productCode imageUrls minPrice maxPrice discountedPrice price')
      .sort({ createdAt: -1 });

    return res.status(200).json(inquiries);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const updateInquiryStatus = async (req, res) => {
  try {
    const { inquiryId } = req.params;
    const { status, adminNotes } = req.body || {};
    const allowed = ['NEW', 'CONTACTED', 'CONVERTED', 'CLOSED'];

    const update = {};
    if (status) {
      if (!allowed.includes(status)) {
        return res.status(400).json({ error: 'Invalid inquiry status' });
      }
      update.status = status;
    }
    if (typeof adminNotes === 'string') {
      update.adminNotes = adminNotes;
    }

    const updated = await Inquiry.findByIdAndUpdate(inquiryId, update, { new: true })
      .populate('user', 'firstName lastName email mobile role')
      .populate('product', 'title productCode imageUrls minPrice maxPrice discountedPrice price');

    if (!updated) {
      return res.status(404).json({ error: 'Inquiry not found' });
    }

    return res.status(200).json(updated);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

const deleteInquiry = async (req, res) => {
  try {
    const { inquiryId } = req.params;
    const deleted = await Inquiry.findByIdAndDelete(inquiryId);
    if (!deleted) {
      return res.status(404).json({ error: 'Inquiry not found' });
    }
    return res.status(200).json({ message: 'Inquiry deleted successfully', inquiryId });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  createInquiry,
  getAllInquiries,
  updateInquiryStatus,
  deleteInquiry,
};
