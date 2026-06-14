import Group from '../models/Group.js';
import User from '../models/User.js';

// Shapes a group document for the client, including its current member count.
const serialize = (group, memberCount = 0) => ({
  id: group._id,
  name: group.name,
  color: group.color,
  memberCount,
  createdAt: group.createdAt,
});

/**
 * GET /api/admin/groups
 * Lists all groups with a live member count (active employees only).
 */
export const listGroups = async (req, res, next) => {
  try {
    const groups = await Group.find({}).sort({ name: 1 });

    // Count active employees per group in one pass.
    const counts = await User.aggregate([
      { $match: { role: 'employee', isActive: true, group: { $ne: null } } },
      { $group: { _id: '$group', count: { $sum: 1 } } },
    ]);
    const countByGroup = new Map(counts.map((c) => [String(c._id), c.count]));

    res.json({
      groups: groups.map((g) => serialize(g, countByGroup.get(String(g._id)) || 0)),
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/admin/groups
 * Creates a new group.
 */
export const createGroup = async (req, res, next) => {
  try {
    const { name, color } = req.body;

    const exists = await Group.findOne({ name }).collation({ locale: 'en', strength: 2 });
    if (exists) {
      return res.status(409).json({ message: 'A group with that name already exists' });
    }

    const group = await Group.create({ name, color });
    res.status(201).json({ group: serialize(group, 0) });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/admin/groups/:id
 * Renames a group and/or changes its colour.
 */
export const updateGroup = async (req, res, next) => {
  try {
    const { name, color } = req.body;

    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    if (name && name !== group.name) {
      const clash = await Group.findOne({ name, _id: { $ne: group._id } }).collation({
        locale: 'en',
        strength: 2,
      });
      if (clash) {
        return res.status(409).json({ message: 'A group with that name already exists' });
      }
      group.name = name;
    }
    if (color) group.color = color;

    await group.save();
    res.json({ group: serialize(group) });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/admin/groups/:id
 * Deletes a group and unassigns every member (their accounts are untouched).
 */
export const deleteGroup = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) {
      return res.status(404).json({ message: 'Group not found' });
    }

    await User.updateMany({ group: group._id }, { $set: { group: null } });
    await group.deleteOne();

    res.json({ message: 'Group deleted', id: group._id });
  } catch (err) {
    next(err);
  }
};
