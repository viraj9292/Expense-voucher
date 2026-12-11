const express = require('express');
const Voucher = require('../models/Voucher');
const { protect, allow } = require('../middleware/auth');

const router = express.Router();
router.use(protect, allow('admin'));

// Expense summary for the admin dashboard
router.get('/summary', async (req, res) => {
  const [byStatus, byCategory, byMonth, byEmployee] = await Promise.all([
    Voucher.aggregate([{ $group: { _id: '$status', count: { $sum: 1 }, total: { $sum: '$amount' } } }]),
    Voucher.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$category', count: { $sum: 1 }, total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
    ]),
    Voucher.aggregate([
      { $match: { status: 'approved' } },
      {
        $group: {
          _id: { y: { $year: '$expenseDate' }, m: { $month: '$expenseDate' } },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.y': -1, '_id.m': -1 } },
      { $limit: 6 },
    ]),
    Voucher.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: '$employee', count: { $sum: 1 }, total: { $sum: '$amount' } } },
      { $sort: { total: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $project: { count: 1, total: 1, name: { $arrayElemAt: ['$user.name', 0] } } },
    ]),
  ]);

  const status = { pending: { count: 0, total: 0 }, approved: { count: 0, total: 0 }, rejected: { count: 0, total: 0 } };
  byStatus.forEach((s) => (status[s._id] = { count: s.count, total: s.total }));

  res.json({
    status,
    byCategory: byCategory.map((c) => ({ category: c._id, count: c.count, total: c.total })),
    byMonth: byMonth.map((m) => ({ year: m._id.y, month: m._id.m, count: m.count, total: m.total })).reverse(),
    topEmployees: byEmployee.map((e) => ({ name: e.name || 'Unknown', count: e.count, total: e.total })),
  });
});

module.exports = router;
