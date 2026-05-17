const express = require('express');
const Company = require('../models/Ccompany');
const User = require('../models/Uuser');
const auth = require('../middleware/auth');

const router = express.Router();

router.post('/', auth(['manager']), async (req, res) => {
    const { name, description } = req.body;
    try {
        if (!name) return res.status(400).json({ error: 'Company name is required' });
        const company = new Company({ name, description, managerId: req.user.id });
        await company.save();
        res.status(201).json({ id: company._id, name, description });
    } catch (error) {
        res.status(400).json({ error: 'Failed to create company: ' + error.message });
    }
});

router.get('/:managerId', auth(['manager']), async (req, res) => {
    try {
        if (req.user.id !== req.params.managerId) {
            return res.status(403).json({ error: 'Access denied' });
        }
        const companies = await Company.find({ managerId: req.params.managerId });
        res.json(companies);
    } catch (error) {
        res.status(500).json({ error: 'Server error fetching companies' });
    }
});

router.get('/company/:companyId', auth(['manager']), async (req, res) => {
    try {
        const company = await Company.findById(req.params.companyId);
        if (!company) return res.status(404).json({ error: 'Company not found' });
        if (company.managerId.toString() !== req.user.id) {
            return res.status(403).json({ error: 'Access denied' });
        }
        res.json({ _id: company._id, name: company.name, description: company.description });
    } catch (error) {
        res.status(500).json({ error: 'Server error fetching company' });
    }
});

router.post('/:companyId/add-developer', auth(['manager']), async (req, res) => {
    const { email } = req.body;
    try {
        const company = await Company.findById(req.params.companyId);
        if (!company) return res.status(404).json({ error: 'Company not found' });
        if (company.managerId.toString() !== req.user.id) {
            return res.status(403).json({ error: 'Access denied' });
        }
        const developer = await User.findOne({ email, role: 'developer' });
        if (!developer) return res.status(404).json({ error: 'Developer not found' });
        developer.companyId = req.params.companyId;
        await developer.save();
        res.json({ message: 'Developer added to company' });
    } catch (error) {
        res.status(500).json({ error: 'Server error adding developer' });
    }
});

module.exports = router;