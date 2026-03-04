const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Bill = require('../models/Bill');

// @desc    Get top-level dashboard statistics
// @route   GET /api/reports/stats
// @access  Private (Admin)
const getDashboardStats = async (req, res) => {
  try {
    const totalPatients = await Patient.countDocuments();
    const totalAppointments = await Appointment.countDocuments();
    const totalDoctors = await User.countDocuments({ role: 'Doctor' });
    const totalStaff = await User.countDocuments({ role: 'Staff' });
    const totalBills = await Bill.countDocuments();
    
    const revenueData = await Bill.aggregate([
      { $match: { status: 'Paid' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    
    const totalRevenue = revenueData.length > 0 ? revenueData[0].total : 0;

    res.json({
      totalPatients,
      totalAppointments,
      totalDoctors,
      totalStaff,
      totalBills,
      totalRevenue,
      activeCases: totalAppointments - (await Appointment.countDocuments({ status: { $in: ['Completed', 'Cancelled'] } }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get workload for all doctors
// @route   GET /api/reports/doctor-workload
// @access  Private (Admin)
const getDoctorWorkload = async (req, res) => {
  try {
    const workload = await Appointment.aggregate([
      { $match: { attended: true } },
      {
        $group: {
          _id: '$doctor',
          patientsSeen: { $sum: 1 }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'doctorInfo'
        }
      },
      { $unwind: '$doctorInfo' },
      {
        $project: {
          name: '$doctorInfo.name',
          patientsSeen: 1
        }
      }
    ]);
    res.json(workload);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get activity logs for staff (billing)
// @route   GET /api/reports/staff-activity
// @access  Private (Admin)
const getStaffActivity = async (req, res) => {
  try {
    const activity = await Bill.aggregate([
      {
        $group: {
          _id: '$createdBy',
          billsGenerated: { $sum: 1 },
          totalValue: { $sum: '$totalAmount' }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'staffInfo'
        }
      },
      { $unwind: '$staffInfo' },
      {
        $project: {
          name: '$staffInfo.name',
          billsGenerated: 1,
          totalValue: 1
        }
      }
    ]);
    res.json(activity);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get revenue trends (last 6 months)
// @route   GET /api/reports/revenue-trends
// @access  Private (Admin)
const getRevenueTrends = async (req, res) => {
  try {
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const trends = await Bill.aggregate([
      {
        $match: {
          status: 'Paid',
          createdAt: { $gte: sixMonthsAgo }
        }
      },
      {
        $group: {
          _id: { $month: '$createdAt' },
          amount: { $sum: '$totalAmount' }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // Map month numbers to names for frontend
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const formattedTrends = trends.map(t => ({
      month: monthNames[t._id - 1],
      revenue: t.amount
    }));

    res.json(formattedTrends);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get appointment status breakdown
// @route   GET /api/reports/appointments-summary
// @access  Private (Admin)
const getAppointmentSummary = async (req, res) => {
  try {
    const summary = await Appointment.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const formattedSummary = summary.map(s => ({
      status: s._id,
      count: s.count
    }));

    res.json(formattedSummary);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getRevenueTrends,
  getAppointmentSummary,
  getDoctorWorkload,
  getStaffActivity
};
