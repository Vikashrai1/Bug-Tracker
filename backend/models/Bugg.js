const mongoose = require('mongoose');

const bugSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    code: String,
    image: String,
    priority: { type: String, required: true, enum: ['Low', 'Medium', 'High', 'Critical'] },
    environment: { type: String, required: true },
    steps: { type: String, required: true },
    status: { type: String, default: 'Open', enum: ['Open', 'Assigned', 'In Progress', 'Fixed', 'Deployed', 'Closed', 'Reopened'] },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true }
});

module.exports = mongoose.model('Bug', bugSchema);