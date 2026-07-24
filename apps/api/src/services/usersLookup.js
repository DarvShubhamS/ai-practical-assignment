const mongoose = require('mongoose');
const { User } = require('../models');
const { validationError } = require('../utils/errors');

async function userExists(id) {
  if (!mongoose.isValidObjectId(id)) {
    return false;
  }
  const found = await User.exists({ _id: id });
  return Boolean(found);
}

async function assertUserExists(id, fieldName) {
  if (!(await userExists(id))) {
    throw validationError(`${fieldName} must reference an existing user`, {
      [fieldName]: id,
    });
  }
}

module.exports = { userExists, assertUserExists };
