const Joi = require("joi")

// מחשבת את גיל המשתמש לפי תאריך הלידה
const calculateAge = (birthday) => {
  const today = new Date()
  const birthDate = new Date(birthday)

  let age =
    today.getFullYear() -
    birthDate.getFullYear()

  const monthDifference =
    today.getMonth() -
    birthDate.getMonth()

  const birthdayNotPassed =
    monthDifference < 0 ||
    (
      monthDifference === 0 &&
      today.getDate() <
        birthDate.getDate()
    )

  if (birthdayNotPassed) {
    age--
  }

  return age
}

// מגדיר את מבנה הנתונים המותר בעת הרשמת משתמש חדש
const userSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(50)
    .required(),

  email: Joi.string()
    .email()
    .required(),

  password: Joi.string()
    .min(6)
    .max(14)
    .required(),

  birthday: Joi.date()
    .max("now")
    .required(),

  // מונע קבלת גיל מהמשתמש מפני שהוא מחושב מתאריך הלידה
  age: Joi.forbidden(),

  phone: Joi.string()
    .pattern(/^[0-9]{10}$/)
    .required(),

  city: Joi.string()
    .min(2)
    .max(50)
    .required(),

  language: Joi.string()
    .min(2)
    .max(10)
    .default("he"),

  // מונע ממשתמש לבחור לעצמו תפקיד בזמן ההרשמה
  role: Joi.forbidden(),

  profileImage: Joi.string()
    .uri()
    .allow(null, "")
    .optional(),

  profileImagePublicId: Joi.string()
    .allow(null, "")
    .optional(),
})

// מחשב ומוסיף את הגיל לאחר בדיקת תקינות נתוני ההרשמה
const userSchemaWithCalculatedAge =
  userSchema.custom((userData) => {
    return {
      ...userData,
      age: calculateAge(
        userData.birthday,
      ),
    }
  })

// מגדיר את השדות שמותר למשתמש לשנות בעת עדכון הפרטים שלו
const updateUserSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(50)
    .optional(),

  email: Joi.string()
    .email()
    .optional(),

  birthday: Joi.date()
    .max("now")
    .optional(),

  // מונע שינוי ידני של הגיל
  age: Joi.forbidden(),

  phone: Joi.string()
    .pattern(/^[0-9]{10}$/)
    .optional(),

  city: Joi.string()
    .min(2)
    .max(50)
    .optional(),

  language: Joi.string()
    .min(2)
    .max(10)
    .optional(),

  profileImage: Joi.string()
    .uri()
    .allow(null, "")
    .optional(),

  profileImagePublicId: Joi.string()
    .allow(null, "")
    .optional(),

  // מונע שינוי סיסמה דרך עדכון פרטים רגיל
  password: Joi.forbidden(),

  // מונע ממשתמש לשנות לעצמו את התפקיד
  role: Joi.forbidden(),

  // מונע שינוי ישיר של סל הקניות
  shoppingCart: Joi.forbidden(),
}).min(1)

// מגדיר את מבנה הנתונים המותר בשינוי תפקיד על ידי מנהל
const updateUserRoleSchema = Joi.object({
  role: Joi.string()
    .valid(
      "user",
      "business",
      "admin",
    )
    .required(),
})

// מחשב גיל חדש כאשר תאריך הלידה נשלח בעדכון
const updateUserSchemaWithCalculatedAge =
  updateUserSchema.custom(
    (userData) => {
      if (!userData.birthday) {
        return userData
      }

      return {
        ...userData,
        age: calculateAge(
          userData.birthday,
        ),
      }
    },
  )

// בודק את נתוני ההרשמה ומוסיף את הגיל המחושב
const validateUser = (userData) => {
  const { error, value } =
    userSchemaWithCalculatedAge.validate(
      userData,
    )

  if (error) {
    return error.details[0].message
  }

  Object.assign(userData, value)

  return null
}

// בודק את נתוני העדכון ומחשב מחדש את הגיל בעת הצורך
const validateUpdateUser = (
  userData,
) => {
  const { error, value } =
    updateUserSchemaWithCalculatedAge.validate(
      userData,
    )

  if (error) {
    return error.details[0].message
  }

  Object.assign(userData, value)

  return null
}

// בודק שנשלח תפקיד חוקי בלבד לצורך שינוי תפקיד על ידי מנהל
const validateUpdateUserRole = (
  roleData,
) => {
  const { error, value } =
    updateUserRoleSchema.validate(
      roleData,
    )

  if (error) {
    return error.details[0].message
  }

  Object.assign(roleData, value)

  return null
}

module.exports = {
  validateUser,
  validateUpdateUser,
  validateUpdateUserRole,
}