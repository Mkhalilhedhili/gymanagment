import { ApiError } from '../utils/ApiError.js';

export const validate = (schema, property = 'body') => (req, res, next) => {
  const { error, value } = schema.validate(req[property], {
    abortEarly: false,
    stripUnknown: true,
    convert: true
  });

  if (error) {
    const details = error.details.map((item) => item.message);
    return next(new ApiError(422, 'Validation failed', details));
  }

  req[property] = value;
  next();
};
