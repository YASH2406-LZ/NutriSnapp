const express = require('express');
const User = require('../models/User');
const MemberProfile = require('../models/MemberProfile');
const CoachProfile = require('../models/CoachProfile');

const router = express.Router();

// Member Onboarding
router.post('/member', async (req, res) => {
    try {
        const { userId, data } = req.body;

        if (!userId || !data) {
            return res.status(400).json({ success: false, error: 'User ID and data are required' });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });
        if (user.role !== 'member') return res.status(400).json({ success: false, error: 'User is not a member' });

        // Coerce frontend string values to proper types for Mongoose schema
        const profileData = {
            firstName: data.firstName || 'User',
            lastName: data.lastName || '',
            dob: data.dob ? new Date(data.dob) : new Date(),
            gender: data.gender || 'other',
            heightCm: parseFloat(data.heightCm) || 170,
            weightKg: parseFloat(data.weightKg) || 70,
            goal: data.goal || 'maintain',
            experience: data.experience || 'Beginner',
            activityLevel: data.activityLevel || 'moderate',
            targetCalories: parseFloat(data.targetCalories) || 2000,
            targetProtein: parseFloat(data.targetProtein) || 150,
            targetCarbs: parseFloat(data.targetCarbs) || 200,
            targetFat: parseFloat(data.targetFat) || 60,
            aiAdaptive: data.aiAdaptive !== undefined ? data.aiAdaptive : true,
            notifications: data.notifications !== undefined ? data.notifications : true,
        };

        // Update or Create profile
        let profile = await MemberProfile.findOne({ user: userId });
        if (profile) {
            Object.assign(profile, profileData);
            await profile.save();
        } else {
            profile = await MemberProfile.create({ user: userId, ...profileData });
        }

        user.onboardingComplete = true;
        if (profileData.firstName) user.firstName = profileData.firstName;
        if (profileData.lastName) user.lastName = profileData.lastName;
        await user.save();

        res.status(200).json({ success: true, data: profile });
    } catch (error) {
        console.error('Member onboarding error:', error);
        res.status(500).json({ success: false, error: 'Server error' });
    }
});

// Coach Onboarding
router.post('/coach', async (req, res) => {
    try {
        const { userId, data } = req.body;

        if (!userId || !data) {
            return res.status(400).json({ success: false, error: 'User ID and data are required' });
        }

        const user = await User.findById(userId);
        if (!user) return res.status(404).json({ success: false, error: 'User not found' });
        if (user.role !== 'coach') return res.status(400).json({ success: false, error: 'User is not a coach' });

        // Update or Create profile
        let profile = await CoachProfile.findOne({ user: userId });
        if (profile) {
            Object.assign(profile, data);
            await profile.save();
        } else {
            profile = await CoachProfile.create({ user: userId, ...data });
        }

        user.onboardingComplete = true;
        if (data.firstName) user.firstName = data.firstName;
        if (data.lastName) user.lastName = data.lastName;
        await user.save();

        res.status(200).json({ success: true, data: profile });
    } catch (error) {
        console.error('Coach onboarding error:', error);
        res.status(500).json({ success: false, error: 'Server error' });
    }
});

module.exports = router;
