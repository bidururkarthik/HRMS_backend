const express = require('express');
const { Team, Log, Employee } = require('../models');
const auth = require('../middleware/auth');
const logger = require('../utils/logger');
const router = express.Router();

router.get('/', auth, async (req, res) => {
    try {
        const teams = await Team.findAll({ include: Employee });
        res.json(teams);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch teams' });
    }
});

router.post('/', auth, async (req, res) => {
    try {
        const { name, description } = req.body;
        const team = await Team.create({ name, description });

        await Log.create({
            userId: req.user.id,
            action: 'CREATE_TEAM',
            details: `User '${req.user.id}' added a new team with ID ${team.id}.`
        });

        res.status(201).json(team);
    } catch (error) {
        logger.error(`Create team error: ${error.message}`);
        res.status(500).json({ error: 'Failed to create team' });
    }
});

router.put('/:id', auth, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description } = req.body;
        await Team.update({ name, description }, { where: { id } });

        await Log.create({
            userId: req.user.id,
            action: 'UPDATE_TEAM',
            details: `User '${req.user.id}' updated team ${id}.`
        });

        res.json({ message: 'Team updated' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update team' });
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        const { id } = req.params;
        await Team.destroy({ where: { id } });

        await Log.create({
            userId: req.user.id,
            action: 'DELETE_TEAM',
            details: `User '${req.user.id}' deleted team ${id}.`
        });

        res.json({ message: 'Team deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete team' });
    }
});

module.exports = router;
