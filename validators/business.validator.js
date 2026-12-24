const Joi = require("joi")

// מגדיר יום פעילות אחד של העסק
const businessDaySchema = Joi.object({
  day: Joi.number()
    .integer()
    .min(1)
    .max(7)
    .required(),

  start: Joi.string()
    .pattern(
      /^([01]\d|2[0-3]):[0-5]\d$/,
    )
    .required(),

  end: Joi.string()
    .pattern(
      /^([01]\d|2[0-3]):[0-5]\d$/,
    )
    .required(),
})

// מגדיר את מבנה המיקום של העסק
const businessLocationSchema =
  Joi.object({
    street: Joi.string()
      .min(2)
      .max(100)
      .required(),

    number: Joi.number()
      .integer()
      .min(1)
      .required(),

    zipCode: Joi.string()
      .min(3)
      .max(10)
      .required(),
  })

// מגדיר את מבנה הנתונים המותר בעת יצירת עסק חדש
const businessSchema = Joi.object({
  ownerId: Joi.string()
    .hex()
    .length(24)
    .required(),

  imageBackground: Joi.string()
    .uri()
    .allow(null, "")
    .optional(),

  imageLogo: Joi.string()
    .uri()
    .allow(null, "")
    .optional(),

  isKosher: Joi.boolean()
    .optional(),

  name: Joi.string()
    .min(2)
    .max(100)
    .required(),

  description: Joi.string()
    .min(10)
    .max(500)
    .required(),

  label: Joi.string()
    .min(2)
    .max(50)
    .required(),

  // הדירוג אינו מתקבל ישירות בעת יצירת עסק
  rating: Joi.forbidden(),

  // העסק נוצר פעיל לפי ברירת המחדל ב־Model
  isActive: Joi.forbidden(),

  openingHours: Joi.array()
    .items(businessDaySchema)
    .unique("day")
    .default([]),

  // רשימת המועדפים מתעדכנת דרך פעולה נפרדת
  favoriteUsers: Joi.forbidden(),

  categoryId: Joi.string()
    .hex()
    .length(24)
    .required(),

  location:
    businessLocationSchema.required(),
})

// מגדיר את השדות שמותר לעדכן בפרטי עסק קיים
const updateBusinessSchema =
  Joi.object({
    // מונע העברת עסק לבעלים אחר דרך עדכון רגיל
    ownerId: Joi.forbidden(),

    imageBackground: Joi.string()
      .uri()
      .allow(null, "")
      .optional(),

    imageLogo: Joi.string()
      .uri()
      .allow(null, "")
      .optional(),

    isKosher: Joi.boolean()
      .optional(),

    name: Joi.string()
      .min(2)
      .max(100)
      .optional(),

    description: Joi.string()
      .min(10)
      .max(500)
      .optional(),

    label: Joi.string()
      .min(2)
      .max(50)
      .optional(),

    // הדירוג אינו משתנה דרך עדכון פרטי העסק
    rating: Joi.forbidden(),

    // השבתה והפעלה מחדש מתבצעות בפעולות נפרדות
    isActive: Joi.forbidden(),

    openingHours: Joi.array()
      .items(businessDaySchema)
      .unique("day")
      .optional(),

    // רשימת המועדפים אינה משתנה דרך עדכון פרטי העסק
    favoriteUsers: Joi.forbidden(),

    categoryId: Joi.string()
      .hex()
      .length(24)
      .optional(),

    location:
      businessLocationSchema.optional(),
  }).min(1)

// בודקת ששעת הסיום מאוחרת משעת ההתחלה בכל יום פעילות
const validateOpeningHours = (
  openingHours = [],
) => {
  const invalidDay =
    openingHours.find(
      (businessDay) =>
        businessDay.end <=
        businessDay.start,
    )

  if (invalidDay) {
    return `Closing time must be later than opening time on day ${invalidDay.day}`
  }

  return null
}

// בודקת את נתוני יצירת העסק ואת שעות הפעילות
const validateBusiness = (
  businessData,
) => {
  const { error, value } =
    businessSchema.validate(
      businessData,
    )

  if (error) {
    return error.details[0].message
  }

  const openingHoursError =
    validateOpeningHours(
      value.openingHours,
    )

  if (openingHoursError) {
    return openingHoursError
  }

  Object.assign(
    businessData,
    value,
  )

  return null
}

// בודקת את נתוני עדכון העסק ואת שעות הפעילות
const validateUpdateBusiness = (
  businessData,
) => {
  const { error, value } =
    updateBusinessSchema.validate(
      businessData,
    )

  if (error) {
    return error.details[0].message
  }

  if (value.openingHours) {
    const openingHoursError =
      validateOpeningHours(
        value.openingHours,
      )

    if (openingHoursError) {
      return openingHoursError
    }
  }

  Object.assign(
    businessData,
    value,
  )

  return null
}

module.exports = {
  validateBusiness,
  validateUpdateBusiness,
}