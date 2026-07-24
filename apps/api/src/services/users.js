const { User } = require('../models');
const { serializeUser } = require('../utils/serialize');

async function listUsers() {
  const users = await User.find().sort({ name: 1 });
  return users.map(serializeUser);
}

module.exports = { listUsers };
