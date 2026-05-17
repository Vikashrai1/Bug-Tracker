const express = require('express');
const User = require('../models/Uuser');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/:userId', auth(['manager']), async (req, res) => {
    try {
        const user = await User.findById(req.params.userId).select('email');
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: 'Server error fetching user' });
    }
});

router.get('/company/:companyId', auth(['manager']), async (req, res) => {
    try {
        const users = await User.find({ companyId: req.params.companyId, role: 'developer' }).select('email _id');
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: 'Server error fetching developers' });
    }
});

module.exports = router;