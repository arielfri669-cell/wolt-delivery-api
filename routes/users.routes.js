const router = require("express").Router()

const {
  getUsers,
  getUser,
  updateExistingUser,
  updateExistingUserRole,
  removeUser,
  login,
  register,
  uploadProfileImage,
} = require(
  "../controllers/users.controller",
)

const {
  authMiddleware,
  checkAdmin,
  checkSelfOrAdmin,
} = require(
  "../middlewares/auth.middleware",
)

const validateObjectId = require(
  "../middlewares/validateObjectId.middleware",
)

const upload = require(
  "../middlewares/upload.middleware",
)

const {
  loginLimiter,
  uploadLimiter,
} = require(
  "../middlewares/rateLimit.middleware",
)

// מתחבר למערכת ומחזיר Token כאשר פרטי ההתחברות תקינים
router.post(
  "/login",
  loginLimiter,
  login,
)

// רושם משתמש חדש בתפקיד user בלבד
router.post(
  "/register",
  register,
)

// מחזיר את כל המשתמשים ומאפשר גישה למנהל בלבד
router.get(
  "/list",
  authMiddleware,
  checkAdmin,
  getUsers,
)

// מחזיר משתמש יחיד כאשר המזהה תקין והמשתמש מורשה לצפות בו
router.get(
  "/single/:id",
  authMiddleware,
  validateObjectId,
  checkSelfOrAdmin,
  getUser,
)

// מעדכן משתמש כאשר המזהה תקין והמשתמש מורשה לעדכן אותו
router.put(
  "/update/:id",
  authMiddleware,
  validateObjectId,
  checkSelfOrAdmin,
  updateExistingUser,
)

// משנה תפקיד של משתמש ומאפשר את הפעולה למנהל בלבד
router.patch(
  "/role/:id",
  authMiddleware,
  checkAdmin,
  validateObjectId,
  updateExistingUserRole,
)

// מוחק משתמש כאשר המזהה תקין והמשתמש מורשה למחוק אותו
router.delete(
  "/delete/:id",
  authMiddleware,
  validateObjectId,
  checkSelfOrAdmin,
  removeUser,
)

// מעלה תמונת פרופיל עבור המשתמש המחובר
router.patch(
  "/profile-image",
  authMiddleware,
  uploadLimiter,
  upload.single("image"),
  uploadProfileImage,
)

module.exports = router