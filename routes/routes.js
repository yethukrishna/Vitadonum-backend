const express = require("express");
const router = express.Router();

// controllers
const {registerController,loginController,editUserProfileController} = require("../controllers/authController");
const { editAdminProfileController } = require("../controllers/authController");
const { getAllUsersController } = require("../controllers/authController");


const {addRequestController,getAllRequestsController,getMyRequestsController,deleteRequestController} = require("../controllers/requestController");
const { deleteRequestByAdminController } = require("../controllers/requestController");

// middlewares
const jwtMiddleware = require("../middleware/jwtMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const multerConfig = require("../middleware/multerMiddleware");

// ===== AUTH =====
router.post("/register", registerController);
router.post("/login", loginController);

// ===== USER REQUEST =====
router.post("/add-request",jwtMiddleware,addRequestController);

// ===== PUBLIC (HOME PAGE) =====
router.get("/all-requests",getAllRequestsController);

// ===== USER PROFILE =====
router.put("/update-profile",jwtMiddleware,multerConfig.single("profile"),editUserProfileController);

//user requests
router.get("/my-requests", jwtMiddleware, getMyRequestsController);

// delete user request by user
router.delete("/delete-request/:id",jwtMiddleware,deleteRequestController);

// admic can see requests
router.get("/requests",jwtMiddleware,adminMiddleware,getAllRequestsController);

//edit admin details
router.put("/admin/update-profile",jwtMiddleware,adminMiddleware,editAdminProfileController);

// admin can see all users
router.get("/admin/users",jwtMiddleware,adminMiddleware,getAllUsersController);

// admin delete request by admin
//router.delete("/delete-request/:id", jwtMiddleware, adminMiddleware, deleteRequestByAdminController);

module.exports = router;
