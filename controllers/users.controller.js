const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")

const {
  getAllUsersByQuery,
  getUserById,
  updateUser,
  updateUserRole,
  deleteUser,
} = require("../services/users.service")

const userService = require(
  "../services/users.service",
)

const {
  validateUser,
  validateUpdateUser,
  validateUpdateUserRole,
} = require("../validators/user.validator")

const {
  uploadImageBuffer,
} = require("../services/upload.service")

const SECRET_KEY =
  process.env.SECRET_KEY ||
  "your_secret_key_here"

// מתחבר למערכת באמצעות אימייל וסיסמה ומחזיר Token
const login = async (req, res) => {
  try {
    const {
      email,
      password,
    } = req.body

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message:
          "Email and password are required",
      })
    }

    const user =
      await userService.findByEmail(email)

    if (!user || !user.password) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid email or password",
      })
    }

    const isMatch = bcrypt.compareSync(
      password,
      user.password,
    )

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message:
          "Invalid email or password",
      })
    }

    const token = jwt.sign(
      {
        userId: user._id,
        email: user.email,
        role: user.role,
      },
      SECRET_KEY,
      {
        expiresIn: "7d",
      },
    )

    res.status(200).json({
      success: true,
      token,
      role: user.role,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// רושם משתמש חדש בתפקיד user לאחר בדיקת הנתונים והצפנת הסיסמה
const register = async (req, res) => {
  try {
    const error =
      validateUser(req.body)

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      })
    }

    const hashedPassword =
      bcrypt.hashSync(
        req.body.password,
        10,
      )

    const result =
      await userService.createUser({
        ...req.body,
        password: hashedPassword,
      })

    res.status(201).json({
      success: true,
      message:
        "User registered successfully",
      data: result.userCreated,
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message:
          "Email already exists",
      })
    }

    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// מחזיר את רשימת המשתמשים בהתאם לפרמטרים שהתקבלו
const getUsers = async (req, res) => {
  try {
    const users =
      await getAllUsersByQuery(
        req.query,
      )

    res.status(200).json({
      success: true,
      data: users,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// מחזיר משתמש יחיד לפי המזהה שלו
const getUser = async (req, res) => {
  try {
    const user = await getUserById(
      req.params.id,
    )

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    res.status(200).json({
      success: true,
      data: user,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// מעדכן את פרטי המשתמש לאחר בדיקת הנתונים המותרים לעדכון
const updateExistingUser = async (
  req,
  res,
) => {
  try {
    const error =
      validateUpdateUser(req.body)

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      })
    }

    const user = await updateUser(
      req.params.id,
      req.body,
    )

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    res.status(200).json({
      success: true,
      message:
        "User updated successfully",
      data: user,
    })
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message:
          "Email already exists",
      })
    }

    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// משנה את תפקיד המשתמש לאחר בדיקת התפקיד שנשלח
const updateExistingUserRole = async (
  req,
  res,
) => {
  try {
    const error =
      validateUpdateUserRole(
        req.body,
      )

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      })
    }

    const user = await updateUserRole(
      req.params.id,
      req.body.role,
    )

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    res.status(200).json({
      success: true,
      message:
        "User role updated successfully",
      data: user,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// מוחק משתמש לפי המזהה שלו
const removeUser = async (req, res) => {
  try {
    const user = await deleteUser(
      req.params.id,
    )

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    res.status(200).json({
      success: true,
      message:
        "User deleted successfully",
      data: user,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

// מעלה תמונת פרופיל ומעדכן את פרטי התמונה של המשתמש
const uploadProfileImage = async (
  req,
  res,
) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message:
          "Image file is required",
      })
    }

    const uploadedImage =
      await uploadImageBuffer(
        req.file.buffer,
      )

    const user =
      await userService.updateProfileImage(
        req.user.userId,
        {
          url:
            uploadedImage.secure_url,
          publicId:
            uploadedImage.public_id,
        },
      )

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    res.status(200).json({
      success: true,
      message:
        "Profile image uploaded successfully",
      data: user,
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    })
  }
}

module.exports = {
  login,
  getUsers,
  getUser,
  register,
  updateExistingUser,
  updateExistingUserRole,
  removeUser,
  uploadProfileImage,
}