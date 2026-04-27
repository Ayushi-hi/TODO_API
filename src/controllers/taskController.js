const Task = require("../models/Task");
const asyncHandler = require("../utils/asyncHandler");
const { sendSuccess, sendError } = require("../utils/apiResponse");

const createTask = asyncHandler(async (req, res) => {
  const task = await Task.create(req.body);
  return sendSuccess(res, 201, "Task created successfully", task);
});

const getAllTasks = asyncHandler(async (req, res) => {
  const { status, priority, search, page = 1, limit = 10, sortBy = "createdAt", order = "desc" } = req.query;

  const filter = { isDeleted: false };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (search) filter.$text = { $search: search };

  const pageNum = Math.max(1, parseInt(page));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
  const skip = (pageNum - 1) * limitNum;
  const sortObj = { [sortBy]: order === "asc" ? 1 : -1 };

  const [total, tasks] = await Promise.all([
    Task.countDocuments(filter),
    Task.find(filter).sort(sortObj).skip(skip).limit(limitNum),
  ]);

  const totalPages = Math.ceil(total / limitNum);

  return sendSuccess(res, 200, "Tasks fetched successfully", tasks, {
    total, page: pageNum, limit: limitNum, totalPages,
    hasNextPage: pageNum < totalPages,
    hasPrevPage: pageNum > 1,
  });
});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, isDeleted: false });
  if (!task) return sendError(res, 404, "Task not found");
  return sendSuccess(res, 200, "Task fetched successfully", task);
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    req.body,
    { new: true, runValidators: true }
  );
  if (!task) return sendError(res, 404, "Task not found");
  return sendSuccess(res, 200, "Task updated successfully", task);
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, isDeleted: false },
    { isDeleted: true, deletedAt: new Date() },
    { new: true }
  );
  if (!task) return sendError(res, 404, "Task not found");
  return sendSuccess(res, 200, "Task deleted successfully");
});

const restoreTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, isDeleted: true },
    { isDeleted: false, deletedAt: null },
    { new: true }
  );
  if (!task) return sendError(res, 404, "Task not found or not deleted");
  return sendSuccess(res, 200, "Task restored successfully", task);
});

module.exports = { createTask, getAllTasks, getTaskById, updateTask, deleteTask, restoreTask };
