const jwt = require("jsonwebtoken")

const User = require(
  "../models/user.model",
)

const SECRET_KEY =
  process.env.SECRET_KEY ||
  "your_secret_key_here"

// בודקת את ה־Token וטוענת את פרטי המשתמש העדכניים ממסד הנתונים
const authMiddleware = async (
  req,
  res,
  next,
) => {
  const token =
    req.headers["x-api-key"]

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "Token missing",
    })
  }

  try {
    const decoded = jwt.verify(
      token,
      SECRET_KEY,
    )

    if (!decoded.userId) {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      })
    }

    const user = await User.findById(
      decoded.userId,
    ).select("email role")

    if (!user) {
      return res.status(401).json({
        success: false,
        message:
          "User no longer exists",
      })
    }

    // שומרת בבקשה את פרטי המשתמש העדכניים ממסד הנתונים
    req.user = {
      userId: user._id,
      email: user.email,
      role: user.role,
    }

    next()
  } catch (error) {
    if (
      error.name ===
        "JsonWebTokenError" ||
      error.name ===
        "TokenExpiredError"
    ) {
      return res.status(401).json({
        success: false,
        message:
          error.name ===
          "TokenExpiredError"
            ? "Token expired"
            : "Invalid token",
      })
    }

    next(error)
  }
}

// מאפשרת גישה רק למשתמש רגיל
const checkUser = (
  req,
  res,
  next,
) => {
  if (req.user.role !== "user") {
    return res.status(403).json({
      success: false,
      message:
        "This action is available to regular users only",
    })
  }

  next()
}

// מאפשרת גישה רק למשתמש בעל תפקיד admin
const checkAdmin = (
  req,
  res,
  next,
) => {
  if (
    req.user.role !== "admin"
  ) {
    return res.status(403).json({
      success: false,
      message: "Access denied",
    })
  }

  next()
}

// מאפשרת גישה למשתמש עסקי או למנהל מערכת
const checkBusinessOrAdmin = (
  req,
  res,
  next,
) => {
  if (
    req.user.role !==
      "business" &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({
      success: false,
      message: "Access denied",
    })
  }

  next()
}

// מאפשרת למשתמש לפעול על החשבון שלו או למנהל לפעול על כל חשבון
const checkSelfOrAdmin = (
  req,
  res,
  next,
) => {
  const loggedInUserId =
    req.user.userId.toString()

  const requestedUserId =
    req.params.id.toString()

  const isAdmin =
    req.user.role === "admin"

  const isOwnAccount =
    loggedInUserId ===
    requestedUserId

  if (
    !isAdmin &&
    !isOwnAccount
  ) {
    return res.status(403).json({
      success: false,
      message:
        "You can only access your own account",
    })
  }

  next()
}

module.exports = {
  authMiddleware,
  checkUser,
  checkAdmin,
  checkBusinessOrAdmin,
  checkSelfOrAdmin,
}