// validate({ body, query, params }) with zod schemas. Parsed values land in req.valid.
module.exports = (schemas) => (req, res, next) => {
  req.valid = {};
  const errors = [];
  for (const part of ['params', 'query', 'body']) {
    if (!schemas[part]) continue;
    const result = schemas[part].safeParse(req[part] ?? {});
    if (result.success) req.valid[part] = result.data;
    else
      errors.push(
        ...result.error.issues.map((i) => ({ in: part, field: i.path.join('.') || part, message: i.message }))
      );
  }
  if (errors.length) {
    const err = new (require('../utils/AppError'))(400, 'Validation failed', errors);
    return next(err);
  }
  next();
};
