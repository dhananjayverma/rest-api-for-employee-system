const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { generateToken } = require('../middleware/auth');

// CREATE - Add a new user
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, age, role } = req.body;
    
    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required' });
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return res.status(400).json({ error: 'Invalid email format' });
    }

    // Validate age if provided
    if (age && (age < 0 || age > 150)) {
      return res.status(400).json({ error: 'Age must be between 0 and 150' });
    }

    const userData = { 
      name, 
      email, 
      phone, 
      age,
      role: role || 'user',
      createdAt: new Date()
    };
    
    if (req.file) {
      userData.file = req.file.path;
      userData.fileName = req.file.originalname;
    }

    const user = new User(userData);
    await user.save();
    
    const token = generateToken(user._id);
    
    res.status(201).json({ 
      user, 
      token,
      message: 'User created successfully' 
    });
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ error: 'Email already exists' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// GET - Get all users with search, filter, sort, and pagination
router.get('/', async (req, res) => {
  try {
    const { search, role, sortBy, sortOrder, page, limit } = req.query;
    
    let query = {};

    // Search by name or email
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by role
    if (role) {
      query.role = role;
    }

    // Pagination
    const pageNum = parseInt(page) || 1;
    const pageSize = parseInt(limit) || 10;
    const skip = (pageNum - 1) * pageSize;

    // Sorting
    let sortOption = {};
    if (sortBy) {
      const order = sortOrder === 'desc' ? -1 : 1;
      sortOption[sortBy] = order;
    } else {
      sortOption.createdAt = -1; // Default: newest first
    }

    const users = await User.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(pageSize)
      .select('-__v');

    const total = await User.countDocuments(query);

    res.json({
      data: users,
      pagination: {
        total,
        page: pageNum,
        limit: pageSize,
        pages: Math.ceil(total / pageSize)
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Get user statistics
router.get('/stats/dashboard', async (req, res) => {
  try {
    const total = await User.countDocuments();
    const adminCount = await User.countDocuments({ role: 'admin' });
    const userCount = await User.countDocuments({ role: 'user' });
    const withFiles = await User.countDocuments({ file: { $exists: true, $ne: null } });
    
    const ageStats = await User.aggregate([
      {
        $match: { age: { $exists: true, $ne: null } }
      },
      {
        $group: {
          _id: null,
          avgAge: { $avg: '$age' },
          minAge: { $min: '$age' },
          maxAge: { $max: '$age' }
        }
      }
    ]);

    res.json({
      totalUsers: total,
      admins: adminCount,
      users: userCount,
      usersWithFiles: withFiles,
      ageStatistics: ageStats[0] || { avgAge: 0, minAge: 0, maxAge: 0 }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET - Get a single user by ID
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-__v');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// UPDATE - Update a user
router.put('/:id', async (req, res) => {
  try {
    const { name, email, phone, age, role } = req.body;
    const updateData = {};
    
    if (name) {
      if (name.length < 2) {
        return res.status(400).json({ error: 'Name must be at least 2 characters' });
      }
      updateData.name = name;
    }

    if (email) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: 'Invalid email format' });
      }
      updateData.email = email;
    }

    if (phone) updateData.phone = phone;
    
    if (age !== undefined) {
      if (age < 0 || age > 150) {
        return res.status(400).json({ error: 'Age must be between 0 and 150' });
      }
      updateData.age = age;
    }

    if (role && ['user', 'admin'].includes(role)) {
      updateData.role = role;
    }

    if (req.file) {
      updateData.file = req.file.path;
      updateData.fileName = req.file.originalname;
    }

    updateData.updatedAt = new Date();

    const user = await User.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).select('-__v');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user, message: 'User updated successfully' });
  } catch (error) {
    if (error.code === 11000) {
      res.status(400).json({ error: 'Email already exists' });
    } else {
      res.status(500).json({ error: error.message });
    }
  }
});

// DELETE - Delete a user
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ message: 'User deleted successfully', user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// BULK DELETE - Delete multiple users
router.post('/bulk/delete', async (req, res) => {
  try {
    const { ids } = req.body;
    if (!Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ error: 'No user IDs provided' });
    }

    const result = await User.deleteMany({ _id: { $in: ids } });
    res.json({ 
      message: `${result.deletedCount} users deleted successfully`,
      deletedCount: result.deletedCount 
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// EXPORT - Export users as CSV
router.get('/export/csv', async (req, res) => {
  try {
    const users = await User.find().select('-__v');
    
    if (users.length === 0) {
      return res.status(400).json({ error: 'No users to export' });
    }

    // Create CSV header
    const headers = ['ID', 'Name', 'Email', 'Phone', 'Age', 'Role', 'File', 'Created At'];
    const csvRows = [headers.join(',')];

    // Add user data
    users.forEach(user => {
      const row = [
        user._id,
        `"${user.name}"`,
        user.email,
        user.phone || '',
        user.age || '',
        user.role || 'user',
        user.fileName || '',
        user.createdAt
      ];
      csvRows.push(row.join(','));
    });

    const csv = csvRows.join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="users_export.csv"');
    res.send(csv);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
