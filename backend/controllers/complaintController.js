import Complaint from '../models/Complaint.js';

export const getComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({ user: req.user.userId }).sort({ createdAt: -1 });
        res.json(complaints);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};

export const createComplaint = async (req, res) => {
    try {
        const { title, description } = req.body;
        const complaint = new Complaint({
            title,
            description,
            user: req.user.userId
        });
        await complaint.save();
        res.status(201).json(complaint);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};
