const Joi = require("joi")

// מגדיר את הנתונים המותרים בעת יצירת באנר חדש
const bannerSchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(100)
    .required(),

  description: Joi.string()
    .min(10)
    .max(500)
    .required(),

  image: Joi.string()
    .uri()
    .required(),

  businessId: Joi.string()
    .hex()
    .length(24)
    .required(),

  categoryId: Joi.string()
    .hex()
    .length(24)
    .required(),

  startDate: Joi.date()
    .iso()
    .required(),

  endDate: Joi.date()
    .iso()
    .greater(
      Joi.ref("startDate"),
    )
    .required(),

  isActive: Joi.boolean()
    .optional(),
})

// מגדיר את השדות שמותר לשנות בבאנר קיים
const updateBannerSchema =
  Joi.object({
    name: Joi.string()
      .min(2)
      .max(100)
      .optional(),

    description: Joi.string()
      .min(10)
      .max(500)
      .optional(),

    image: Joi.string()
      .uri()
      .optional(),

    businessId: Joi.string()
      .hex()
      .length(24)
      .optional(),

    categoryId: Joi.string()
      .hex()
      .length(24)
      .optional(),

    startDate: Joi.date()
      .iso()
      .optional(),

    endDate: Joi.date()
      .iso()
      .optional(),

    isActive: Joi.boolean()
      .optional(),
  }).min(1)

// בודק את נתוני יצירת הבאנר ואת סדר התאריכים
const validateBanner = (
  bannerData,
) => {
  const { error, value } =
    bannerSchema.validate(
      bannerData,
    )

  if (error) {
    return error.details[0].message
  }

  Object.assign(
    bannerData,
    value,
  )

  return null
}

// בודק את השדות שנשלחו לעדכון באנר
const validateUpdateBanner = (
  bannerData,
) => {
  const { error, value } =
    updateBannerSchema.validate(
      bannerData,
    )

  if (error) {
    return error.details[0].message
  }

  // בודקת את סדר התאריכים כאשר שניהם נשלחו באותה בקשה
  if (
    value.startDate &&
    value.endDate &&
    value.endDate <=
      value.startDate
  ) {
    return "End date must be later than start date"
  }

  Object.assign(
    bannerData,
    value,
  )

  return null
}

module.exports = {
  validateBanner,
  validateUpdateBanner,
}