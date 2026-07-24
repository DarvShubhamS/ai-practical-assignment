const express = require('express');
const { listUsers } = require('../services/users');
const { asyncHandler } = require('../middleware/validate');

const router = express.Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    const users = await listUsers();
    res.status(200).json(users);
  })
);

module.exports = router;
