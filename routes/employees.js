const express = require('express');
const { Employee, Log, Team } = require('../models');
const auth = require('../middleware/auth');
const logger = require('../utils/logger');
const router = express.Router();

router.get('/', auth, async (req, res) => {
    try {
        const employees = await Employee.findAll({ include: Team });
        res.json(employees);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch employees' });
    }
});

router.post('/', auth, async (req, res) => {
    try {
        const { name, email, position, department } = req.body;
        const employee = await Employee.create({ name, email, position, department });

        await Log.create({
            userId: req.user.id,
            action: 'CREATE_EMPLOYEE',
            details: `User '${req.user.id}' added a new employee with ID ${employee.id}.`
        });

        res.status(201).json(employee);
    } catch (error) {
        logger.error(`Create employee error: ${error.message}`);
        res.status(500).json({ error: 'Failed to create employee' });
    }
});

router.put('/:id', auth, async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, position, department } = req.body;
        await Employee.update({ name, email, position, department }, { where: { id } });

        await Log.create({
            userId: req.user.id,
            action: 'UPDATE_EMPLOYEE',
            details: `User '${req.user.id}' updated employee ${id}.`
        });

        res.json({ message: 'Employee updated' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to update employee' });
    }
});

router.delete('/:id', auth, async (req, res) => {
    try {
        const { id } = req.params;
        await Employee.destroy({ where: { id } });

        await Log.create({
            userId: req.user.id,
            action: 'DELETE_EMPLOYEE',
            details: `User '${req.user.id}' deleted employee ${id}.`
        });

        res.json({ message: 'Employee deleted' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete employee' });
    }
});

// Assign to team
router.post('/:id/assign', auth, async (req, res) => {
    try {
        const { id } = req.params;
        const { teamId } = req.body;
        const employee = await Employee.findByPk(id);
        const team = await Team.findByPk(teamId);

        if (!employee || !team) {
            return res.status(404).json({ error: 'Employee or Team not found' });
        }

        await employee.addTeam(team);

        await Log.create({
            userId: req.user.id,
            action: 'ASSIGN_EMPLOYEE',
            details: `User '${req.user.id}' assigned employee ${id} to team ${teamId}.`
        });

        res.json({ message: 'Employee assigned to team' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to assign employee' });
    }
});

module.exports = router;
