const User = require("../models/user.model")

// מחזירה את רשימת המשתמשים לפי מסנני החיפוש שנשלחו
const getAllUsersByQuery = async (
  query,
) => {
  const filter = {}

  if (query.name) {
    filter.name = {
      $regex: query.name,
      $options: "i",
    }
  }

  if (query.email) {
    filter.email = {
      $regex: query.email,
      $options: "i",
    }
  }

  return User.find(filter)
    .select("-password")
    .sort({ createdAt: -1 })
}

// מחזירה משתמש יחיד לפי המזהה שלו ללא הסיסמה
const getUserById = async (id) => {
  return User.findById(id)
    .select("-password")
}

// יוצרת משתמש חדש ומחזירה אותו ללא הסיסמה
const createUser = async (userData) => {
  const userCreated =
    await User.create(userData)

  const userObject =
    userCreated.toObject()

  delete userObject.password

  return {
    userCreated: userObject,
    message:
      "User created successfully",
  }
}

// מעדכנת רק את השדות שמותר לשנות בעדכון משתמש רגיל
const updateUser = async (
  id,
  userData,
) => {
  const allowedUpdates = {
    name: userData.name,
    email: userData.email,
    birthday: userData.birthday,
    age: userData.age,
    phone: userData.phone,
    city: userData.city,
    language: userData.language,
    profileImage: userData.profileImage,
    profileImagePublicId:
      userData.profileImagePublicId,
  }

  // מסירה מהעדכון שדות שלא נשלחו בבקשה
  Object.keys(allowedUpdates).forEach(
    (field) => {
      if (
        allowedUpdates[field] ===
        undefined
      ) {
        delete allowedUpdates[field]
      }
    },
  )

  return User.findByIdAndUpdate(
    id,
    allowedUpdates,
    {
      new: true,
      runValidators: true,
    },
  ).select("-password")
}

// משנה רק את תפקיד המשתמש ומחזירה אותו ללא הסיסמה
const updateUserRole = async (
  id,
  role,
) => {
  return User.findByIdAndUpdate(
    id,
    {
      role,
    },
    {
      new: true,
      runValidators: true,
    },
  ).select("-password")
}

// מוחקת משתמש לפי המזהה שלו ומחזירה אותו ללא הסיסמה
const deleteUser = async (id) => {
  return User.findByIdAndDelete(id)
    .select("-password")
}

// מחפשת משתמש לפי כתובת האימייל לצורך התחברות
const findByEmail = async (email) => {
  return User.findOne({
    email: email.toLowerCase(),
  })
}

// מעדכנת את כתובת תמונת הפרופיל והמזהה שלה ב־Cloudinary
const updateProfileImage = async (
  userId,
  imageData,
) => {
  return User.findByIdAndUpdate(
    userId,
    {
      profileImage: imageData.url,
      profileImagePublicId:
        imageData.publicId,
    },
    {
      new: true,
      runValidators: true,
    },
  ).select("-password")
}

module.exports = {
  getAllUsersByQuery,
  getUserById,
  createUser,
  updateUser,
  updateUserRole,
  deleteUser,
  findByEmail,
  updateProfileImage,
}