const express = require('express');
const multer = require('multer');
const path = require('path');
const Bug = require('../models/Bugg');
const Company = require('../models/Ccompany');
const auth = require('../middleware/auth');

const router = express.Router();

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),
    filename: (req, file, cb) => cb(null, Date.now() + path.extname(file.originalname))
});
const upload = multer({ storage });

router.post('/', auth(['developer']), upload.single('image'), async (req, res) => {
    const { title, description, code, priority, environment, steps, companyId } = req.body;
    try {
        if (!title || !description || !priority || !environment || !steps || !companyId) {
            return res.status(400).json({ error: 'All required fields must be provided' });
        }
        const bug = new Bug({
            title,
            description,
            code,
            image: req.file ? req.file.filename : null,
            priority,
            environment,
            steps,
            reportedBy: req.user.id,
            companyId
        });
        await bug.save();
        res.status(201).json({ id: bug._id, title, priority, status: bug.status });
    } catch (error) {
        res.status(400).json({ error: 'Failed to report bug: ' + error.message });
    }
});

router.get('/developer/:userId', auth(['developer']), async (req, res) => {
    try {
        if (req.user.id !== req.params.userId) {
            return res.status(403).json({ error: 'Access denied' });
        }
        const bugs = await Bug.find({ $or: [{ reportedBy: req.user.id }, { assignedTo: req.user.id }] });
        res.json(bugs);
    } catch (error) {
        res.status(500).json({ error: 'Server error fetching bugs' });
    }
});

router.get('/company/:companyId', auth(['manager']), async (req, res) => {
    try {
        const company = await Company.findById(req.params.companyId);
        if (!company || company.managerId.toString() !== req.user.id) {
            return res.status(403).json({ error: 'Access denied' });
        }
        const bugs = await Bug.find({ companyId: req.params.companyId });
        res.json(bugs);
    } catch (error) {
        res.status(500).json({ error: 'Server error fetching bugs' });
    }
});

router.put('/:id', auth(['developer', 'manager']), async (req, res) => {
    const { status, assignedTo } = req.body;
    try {
        const bug = await Bug.findById(req.params.id);
        if (!bug) return res.status(404).json({ error: 'Bug not found' });
        if (req.user.role === 'developer' && bug.assignedTo?.toString() !== req.user.id) {
            return res.status(403).json({ error: 'Access denied' });
        }
        if (req.user.role === 'developer' && status && !['In Progress', 'Fixed'].includes(status)) {
            return res.status(403).json({ error: 'Developers can only set In Progress or Fixed' });
        }
        if (req.user.role === 'manager') {
            if (assignedTo) bug.assignedTo = assignedTo;
            if (status) bug.status = status;
        } else if (status) {
            bug.status = status;
        }
        await bug.save();
        res.json({ id: bug._id, status: bug.status, assignedTo: bug.assignedTo });
    } catch (error) {
        res.status(500).json({ error: 'Server error updating bug' });
    }
});

module.exports = router;