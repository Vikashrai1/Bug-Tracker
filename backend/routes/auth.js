const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/Uuser');

const router = express.Router();

router.post('/signup', async (req, res) => {
    const { email, password, role, companyId } = req.body;
    try {
        const existingUser = await User.findOne({ email });
        if (existingUser) return res.status(400).json({ error: 'Email already exists' });
        const hashedPassword = await bcrypt.hash(password, 10);
        const user = new User({ email, password: hashedPassword, role, companyId });
        await user.save();
        res.status(201).json({ message: 'User created successfully', email, role });
    } catch (error) {
        res.status(400).json({ error: 'Failed to sign up: ' + error.message });
    }
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user || !await bcrypt.compare(password, user.password)) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        const token = jwt.sign({ id: user._id, role: user.role, companyId: user.companyId || '' }, 'secret_key', { expiresIn: '1h' });
        res.json({ token, id: user._id, role: user.role, companyId: user.companyId || '' });
    } catch (error) {
        res.status(500).json({ error: 'Server error during login' });
    }
});

module.exports = router;