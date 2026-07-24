/**
 * Idempotent seed: upserts users by email, tickets by title, comments by
 * (ticket title + message). Safe to run multiple times without duplicates.
 *
 * Usage (from apps/api): npm run seed
 */
const path = require('path');
const { createRequire } = require('module');

const apiRoot = path.resolve(__dirname, '../apps/api');
const requireFromApi = createRequire(path.join(apiRoot, 'package.json'));

const dotenv = requireFromApi('dotenv');
dotenv.config({ path: path.join(apiRoot, '.env') });

const mongoose = requireFromApi('mongoose');
const { connectDb } = require(path.join(apiRoot, 'src/config/db'));
const { User, Ticket, Comment } = require(path.join(apiRoot, 'src/models'));

const USERS = [
  {
    name: 'Alex Rivera',
    email: 'alex.rivera@example.com',
    role: 'agent',
  },
  {
    name: 'Jordan Lee',
    email: 'jordan.lee@example.com',
    role: 'agent',
  },
  {
    name: 'Sam Patel',
    email: 'sam.patel@example.com',
    role: 'admin',
  },
  {
    name: 'Casey Nguyen',
    email: 'casey.nguyen@example.com',
    role: 'agent',
  },
];

/** Seed tickets keyed by unique title for upsert. */
const TICKETS = [
  {
    title: 'Cannot reset password',
    description: 'User receives an error when requesting a password reset email.',
    priority: 'High',
    status: 'Open',
    createdByEmail: 'alex.rivera@example.com',
    assignedToEmail: null,
  },
  {
    title: 'Login page loads slowly',
    description: 'Login sometimes takes more than 10 seconds on corporate VPN.',
    priority: 'Medium',
    status: 'Open',
    createdByEmail: 'jordan.lee@example.com',
    assignedToEmail: 'alex.rivera@example.com',
  },
  {
    title: 'Typo on help center homepage',
    description: 'The heading says "Suport" instead of "Support".',
    priority: 'Low',
    status: 'Open',
    createdByEmail: 'casey.nguyen@example.com',
    assignedToEmail: null,
  },
  {
    title: 'Export CSV missing columns',
    description: 'Ticket export omits createdAt and assignee columns.',
    priority: 'High',
    status: 'In Progress',
    createdByEmail: 'sam.patel@example.com',
    assignedToEmail: 'jordan.lee@example.com',
  },
  {
    title: 'Mobile layout breaks on ticket detail',
    description: 'Status buttons overflow the viewport on iPhone SE.',
    priority: 'Medium',
    status: 'In Progress',
    createdByEmail: 'alex.rivera@example.com',
    assignedToEmail: 'casey.nguyen@example.com',
  },
  {
    title: 'Search ignores hyphenated words',
    description: 'Query for "check-in" does not match tickets containing that phrase.',
    priority: 'Low',
    status: 'In Progress',
    createdByEmail: 'jordan.lee@example.com',
    assignedToEmail: 'alex.rivera@example.com',
  },
  {
    title: 'Email notifications delayed',
    description: 'Assignment emails arrive 15–30 minutes late during peak hours.',
    priority: 'High',
    status: 'Resolved',
    createdByEmail: 'casey.nguyen@example.com',
    assignedToEmail: 'sam.patel@example.com',
  },
  {
    title: 'Duplicate comment submitted on double-click',
    description: 'Rapid double-click on Add Comment creates two identical comments.',
    priority: 'Medium',
    status: 'Resolved',
    createdByEmail: 'sam.patel@example.com',
    assignedToEmail: 'jordan.lee@example.com',
  },
  {
    title: 'Dark mode contrast on status badges',
    description: 'Closed badges are hard to read against the dark background.',
    priority: 'Low',
    status: 'Closed',
    createdByEmail: 'alex.rivera@example.com',
    assignedToEmail: 'casey.nguyen@example.com',
  },
  {
    title: 'Stale assignee after user rename',
    description: 'Renaming a seeded user left old display names on historical tickets.',
    priority: 'Medium',
    status: 'Closed',
    createdByEmail: 'jordan.lee@example.com',
    assignedToEmail: 'alex.rivera@example.com',
  },
  {
    title: 'Spam ticket from external form',
    description: 'Bot-submitted ticket with gibberish title; cancel after triage.',
    priority: 'Low',
    status: 'Cancelled',
    createdByEmail: 'sam.patel@example.com',
    assignedToEmail: null,
  },
  {
    title: 'Wrong priority set by reporter',
    description: 'Reporter marked a cosmetic issue as High; cancelled after review.',
    priority: 'High',
    status: 'Cancelled',
    createdByEmail: 'casey.nguyen@example.com',
    assignedToEmail: 'sam.patel@example.com',
  },
];

/** Comments reference tickets by title so re-runs stay stable. */
const COMMENTS = [
  {
    ticketTitle: 'Export CSV missing columns',
    message: 'Reproduced on staging — assignee column is dropped in the serializer.',
    createdByEmail: 'jordan.lee@example.com',
  },
  {
    ticketTitle: 'Export CSV missing columns',
    message: 'Fix is in progress; will include createdAt as an ISO string.',
    createdByEmail: 'sam.patel@example.com',
  },
  {
    ticketTitle: 'Email notifications delayed',
    message: 'Queue worker was under-provisioned; scaled to 3 replicas.',
    createdByEmail: 'sam.patel@example.com',
  },
  {
    ticketTitle: 'Email notifications delayed',
    message: 'Verified: assignment emails now arrive within a minute.',
    createdByEmail: 'casey.nguyen@example.com',
  },
  {
    ticketTitle: 'Mobile layout breaks on ticket detail',
    message: 'Started on a flex-wrap fix for the status action row.',
    createdByEmail: 'casey.nguyen@example.com',
  },
  {
    ticketTitle: 'Cannot reset password',
    message: 'Asked the reporter for a screenshot of the error banner.',
    createdByEmail: 'alex.rivera@example.com',
  },
];

async function upsertUsers() {
  const byEmail = {};
  for (const user of USERS) {
    const doc = await User.findOneAndUpdate(
      { email: user.email },
      { $set: { name: user.name, role: user.role, email: user.email } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    byEmail[user.email] = doc;
  }
  return byEmail;
}

async function upsertTickets(usersByEmail) {
  const byTitle = {};
  for (const ticket of TICKETS) {
    const createdBy = usersByEmail[ticket.createdByEmail]._id;
    const assignedTo = ticket.assignedToEmail
      ? usersByEmail[ticket.assignedToEmail]._id
      : null;

    const doc = await Ticket.findOneAndUpdate(
      { title: ticket.title },
      {
        $set: {
          title: ticket.title,
          description: ticket.description,
          priority: ticket.priority,
          status: ticket.status,
          createdBy,
          assignedTo,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    byTitle[ticket.title] = doc;
  }
  return byTitle;
}

async function upsertComments(ticketsByTitle, usersByEmail) {
  for (const comment of COMMENTS) {
    const ticket = ticketsByTitle[comment.ticketTitle];
    if (!ticket) {
      throw new Error(`Seed comment references unknown ticket: ${comment.ticketTitle}`);
    }

    await Comment.findOneAndUpdate(
      { ticketId: ticket._id, message: comment.message },
      {
        $set: {
          ticketId: ticket._id,
          message: comment.message,
          createdBy: usersByEmail[comment.createdByEmail]._id,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }
}

async function seed() {
  await connectDb();

  const usersByEmail = await upsertUsers();
  const ticketsByTitle = await upsertTickets(usersByEmail);
  await upsertComments(ticketsByTitle, usersByEmail);

  const [userCount, ticketCount, commentCount] = await Promise.all([
    User.countDocuments(),
    Ticket.countDocuments(),
    Comment.countDocuments(),
  ]);

  console.log(
    `Seed complete: ${userCount} users, ${ticketCount} tickets, ${commentCount} comments`
  );
}

seed()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
