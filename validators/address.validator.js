const Joi = require("joi")

// מגדיר את מבנה הנתונים המותר בעת יצירת כתובת חדשה
const addressSchema = Joi.object({
  // מזהה המשתמש אינו מתקבל ישירות מהלקוח אלא מה־Token
  userId: Joi.forbidden(),

  street: Joi.string()
    .min(2)
    .max(100)
    .required(),

  zipCode: Joi.string()
    .min(3)
    .max(10)
    .required(),

  entrance: Joi.string()
    .min(1)
    .max(10)
    .required(),

  number: Joi.number()
    .integer()
    .min(1)
    .required(),

  buildingNumber: Joi.number()
    .integer()
    .min(1)
    .required(),

  comments: Joi.string()
    .max(300)
    .allow("")
    .optional(),

  placeType: Joi.string()
    .valid(
      "home",
      "work",
      "other",
    )
    .required(),

  isActive: Joi.boolean()
    .optional(),
})

// מגדיר את השדות שמותר לשנות בעת עדכון כתובת קיימת
const updateAddressSchema = Joi.object({
  // מונע העברת כתובת ממשתמש אחד למשתמש אחר
  userId: Joi.forbidden(),

  street: Joi.string()
    .min(2)
    .max(100)
    .optional(),

  zipCode: Joi.string()
    .min(3)
    .max(10)
    .optional(),

  entrance: Joi.string()
    .min(1)
    .max(10)
    .optional(),

  number: Joi.number()
    .integer()
    .min(1)
    .optional(),

  buildingNumber: Joi.number()
    .integer()
    .min(1)
    .optional(),

  comments: Joi.string()
    .max(300)
    .allow("")
    .optional(),

  placeType: Joi.string()
    .valid(
      "home",
      "work",
      "other",
    )
    .optional(),

  isActive: Joi.boolean()
    .optional(),
}).min(1)

// בודקת את נתוני יצירת הכתובת ומחזירה הודעת שגיאה כאשר הנתונים אינם תקינים
const validateAddress = (addressData) => {
  const { error, value } =
    addressSchema.validate(addressData)

  if (error) {
    return error.details[0].message
  }

  Object.assign(addressData, value)

  return null
}

// בודקת את נתוני עדכון הכתובת ומחזירה הודעת שגיאה כאשר הנתונים אינם תקינים
const validateUpdateAddress = (
  addressData,
) => {
  const { error, value } =
    updateAddressSchema.validate(addressData)

  if (error) {
    return error.details[0].message
  }

  Object.assign(addressData, value)

  return null
}

module.exports = {
  validateAddress,
  validateUpdateAddress,
}