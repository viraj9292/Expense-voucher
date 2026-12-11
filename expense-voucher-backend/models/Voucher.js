const mongoose = require('mongoose');

const CATEGORIES = ['Travel', 'Food', 'Accommodation', 'Office Supplies', 'Software', 'Client Meeting', 'Other'];

const historySchema = new mongoose.Schema(
  {
    action: { type: String, enum: ['submitted', 'edited', 'approved', 'rejected'], required: true },
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    byName: { type: String, required: true },
    comment: { type: String, default: '' },
    at: { type: Date, default: Date.now },
  },
  { _id: false }
);

const voucherSchema = new mongoose.Schema(
  {
    employee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, enum: CATEGORIES, required: true },
    amount: { type: Number, required: true, min: 1 },
    expenseDate: { type: Date, required: true },
    description: { type: String, default: '', trim: true },
    status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
    history: [historySchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Voucher', voucherSchema);
module.exports.CATEGORIES = CATEGORIES;
