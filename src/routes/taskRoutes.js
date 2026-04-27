const express = require("express");
const router = express.Router();
const { createTask, getAllTasks, getTaskById, updateTask, deleteTask, restoreTask } = require("../controllers/taskController");
const { validateCreateTask, validateUpdateTask } = require("../validators/taskValidator");

router.route("/").post(validateCreateTask, createTask).get(getAllTasks);
router.route("/:id").get(getTaskById).put(validateUpdateTask, updateTask).delete(deleteTask);
router.patch("/:id/restore", restoreTask);

module.exports = router;
