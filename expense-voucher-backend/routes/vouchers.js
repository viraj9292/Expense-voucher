const express = require('express');
const Voucher = require('../models/Voucher');
const { protect, allow } = require('../middleware/auth');

const router = express.Router();
router.use(protect);

const pickFields = (b) => ({
  title: b.title,
  category: b.category,
  amount: Number(b.amount),
  expenseDate: b.expenseDate,
  description: b.description,
});

// Employee: submit a voucher
router.post('/', allow('employee'), async (req, res) => {
  try {
    const voucher = await Voucher.create({
      ...pickFields(req.body),
      employee: req.user._id,
      history: [{ action: 'submitted', by: req.user._id, byName: req.user.name }],
    });
    res.status(201).json(voucher);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Employee: list own vouchers
router.get('/mine', allow('employee'), async (req, res) => {
  const vouchers = await Voucher.find({ employee: req.user._id }).sort('-createdAt');
  res.json(vouchers);
});

// Employee: edit a voucher while it is still pending
router.put('/:id', allow('employee'), async (req, res) => {
  try {
    const voucher = await Voucher.findOne({ _id: req.params.id, employee: req.user._id });
    if (!voucher) return res.status(404).json({ message: 'Voucher not found.' });
    if (voucher.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending vouchers can be edited.' });
    }
    Object.assign(voucher, pickFields(req.body));
    voucher.history.push({ action: 'edited', by: req.user._id, byName: req.user.name });
    await voucher.save();
    res.json(voucher);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Employee: withdraw a pending voucher
router.delete('/:id', allow('employee'), async (req, res) => {
  const voucher = await Voucher.findOne({ _id: req.params.id, employee: req.user._id });
  if (!voucher) return res.status(404).json({ message: 'Voucher not found.' });
  if (voucher.status !== 'pending') {
    return res.status(400).json({ message: 'Only pending vouchers can be withdrawn.' });
  }
  await voucher.deleteOne();
  res.json({ message: 'Voucher withdrawn.' });
});

// Admin: list all vouchers (optional ?status=pending|approved|rejected)
router.get('/', allow('admin'), async (req, res) => {
  const filter = {};
  if (['pending', 'approved', 'rejected'].includes(req.query.status)) filter.status = req.query.status;
  const vouchers = await Voucher.find(filter).populate('employee', 'name email').sort('-createdAt');
  res.json(vouchers);
});

// Admin: approve or reject
router.put('/:id/review', allow('admin'), async (req, res) => {
  try {
    const { action, comment } = req.body;
    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ message: 'Action must be approve or reject.' });
    }
    if (action === 'reject' && !(comment || '').trim()) {
      return res.status(400).json({ message: 'Please add a reason when rejecting a voucher.' });
    }
    const voucher = await Voucher.findById(req.params.id);
    if (!voucher) return res.status(404).json({ message: 'Voucher not found.' });
    if (voucher.status !== 'pending') {
      return res.status(400).json({ message: 'This voucher has already been reviewed.' });
    }
    voucher.status = action === 'approve' ? 'approved' : 'rejected';
    voucher.reviewedBy = req.user._id;
    voucher.reviewedAt = new Date();
    voucher.history.push({
      action: voucher.status,
      by: req.user._id,
      byName: req.user.name,
      comment: (comment || '').trim(),
    });
    await voucher.save();
    await voucher.populate('employee', 'name email');
    res.json(voucher);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
