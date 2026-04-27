const Joi = require("joi");

const createTaskSchema = Joi.object({
  title: Joi.string().trim().max(100).required().messages({
    "string.empty": "Title cannot be empty",
    "any.required": "Title is required",
  }),
  description: Joi.string().trim().max(500).allow("").optional(),
  status: Joi.string().valid("pending", "in-progress", "completed").default("pending").optional(),
  priority: Joi.string().valid("low", "medium", "high").default("medium").optional(),
  dueDate: Joi.date().iso().allow(null).optional(),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().trim().max(100).optional(),
  description: Joi.string().trim().max(500).allow("").optional(),
  status: Joi.string().valid("pending", "in-progress", "completed").optional(),
  priority: Joi.string().valid("low", "medium", "high").optional(),
  dueDate: Joi.date().iso().allow(null).optional(),
}).min(1).messages({ "object.min": "At least one field must be provided" });

const validate = (schema) => (req, res, next) => {
  const { error, value } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: error.details.map((d) => d.message),
    });
  }
  req.body = value;
  next();
};

module.exports = {
  validateCreateTask: validate(createTaskSchema),
  validateUpdateTask: validate(updateTaskSchema),
};
