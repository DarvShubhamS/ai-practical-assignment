/** Shared Mongoose toJSON option: expose `id` string, hide `_id` / `__v`. */
function toJsonId(_doc, ret) {
  ret.id = ret._id.toString();
  delete ret._id;
  delete ret.__v;
  return ret;
}

module.exports = { toJsonId };
