const Business = require(
  "../models/business.model",
)

const User = require(
  "../models/user.model",
)

const Category = require(
  "../models/category.model",
)

const Product = require(
  "../models/product.model",
)

// יוצרת שגיאה עם קוד HTTP מתאים להעברה אל ה־Controller
const createServiceError = (
  message,
  statusCode,
) => {
  const error = new Error(message)

  error.statusCode = statusCode

  return error
}

// בודקת שבעל העסק קיים ושהתפקיד שלו הוא business
const validateBusinessOwner = async (
  ownerId,
) => {
  const owner = await User.findById(
    ownerId,
  ).select("name email role")

  if (!owner) {
    throw createServiceError(
      "Business owner not found",
      404,
    )
  }

  if (owner.role !== "business") {
    throw createServiceError(
      "Business owner must have the business role",
      400,
    )
  }

  return owner
}

// בודקת שהקטגוריה קיימת ושהיא פעילה
const validateBusinessCategory =
  async (categoryId) => {
    const category =
      await Category.findById(
        categoryId,
      ).select("name isActive")

    if (!category) {
      throw createServiceError(
        "Category not found",
        404,
      )
    }

    if (!category.isActive) {
      throw createServiceError(
        "Cannot assign a business to an inactive category",
        400,
      )
    }

    return category
  }

// מחזירה עסקים לפי מסננים ומסתירה עסקים לא פעילים ממשתמש רגיל
const getBusinesses = async (
  query,
  includeInactive = false,
) => {
  const filter = {}

  if (query.name) {
    filter.name = {
      $regex: query.name,
      $options: "i",
    }
  }

  if (query.categoryId) {
    filter.categoryId =
      query.categoryId
  }

  if (query.ownerId) {
    filter.ownerId =
      query.ownerId
  }

  if (
    query.isKosher !== undefined
  ) {
    filter.isKosher =
      query.isKosher === "true"
  }

  // מאפשרת סינון לפי סטטוס רק למנהל ומחזירה פעילים בלבד לאחרים
  if (
    includeInactive &&
    query.isActive !== undefined
  ) {
    filter.isActive =
      query.isActive === "true"
  } else if (!includeInactive) {
    filter.isActive = true
  }

  return Business.find(filter)
    .populate(
      "ownerId",
      "name email phone role",
    )
    .populate(
      "categoryId",
      "name description image isActive",
    )
    .sort({
      createdAt: -1,
    })
}

// מחזירה עסק יחיד ומסתירה עסק מושבת מנתיב ציבורי
const getBusinessById = async (
  id,
  includeInactive = false,
) => {
  const filter = {
    _id: id,
  }

  if (!includeInactive) {
    filter.isActive = true
  }

  return Business.findOne(filter)
    .populate(
      "ownerId",
      "name email phone role",
    )
    .populate(
      "categoryId",
      "name description image isActive",
    )
}

// יוצרת עסק רק לאחר בדיקת בעל העסק והקטגוריה
const createBusiness = async (
  businessData,
) => {
  await validateBusinessOwner(
    businessData.ownerId,
  )

  await validateBusinessCategory(
    businessData.categoryId,
  )

  return Business.create(
    businessData,
  )
}

// מעדכנת רק את השדות שמותר לשנות בפרטי העסק
const updateBusiness = async (
  id,
  businessData,
) => {
  const existingBusiness =
    await Business.findById(id)

  if (!existingBusiness) {
    return null
  }

  if (businessData.categoryId) {
    await validateBusinessCategory(
      businessData.categoryId,
    )
  }

  const allowedUpdates = {
    imageBackground:
      businessData.imageBackground,

    imageLogo:
      businessData.imageLogo,

    isKosher:
      businessData.isKosher,

    name:
      businessData.name,

    description:
      businessData.description,

    label:
      businessData.label,

    openingHours:
      businessData.openingHours,

    categoryId:
      businessData.categoryId,

    location:
      businessData.location,
  }

  // מסירה מהעדכון שדות שלא נשלחו בבקשה
  Object.keys(
    allowedUpdates,
  ).forEach((field) => {
    if (
      allowedUpdates[field] ===
      undefined
    ) {
      delete allowedUpdates[field]
    }
  })

  return Business.findByIdAndUpdate(
    id,
    allowedUpdates,
    {
      new: true,
      runValidators: true,
    },
  )
    .populate(
      "ownerId",
      "name email phone role",
    )
    .populate(
      "categoryId",
      "name description image isActive",
    )
}

// בודקת שאין לעסק מוצרים פעילים לפני השבתתו
const validateBusinessDeactivation =
  async (businessId) => {
    const activeProduct =
      await Product.exists({
        businessId,
        isActive: true,
      })

    if (activeProduct) {
      throw createServiceError(
        "Cannot deactivate a business with active products",
        409,
      )
    }
  }

// משביתה עסק במקום למחוק אותו לצמיתות
const deleteBusiness = async (id) => {
  const business =
    await Business.findById(id)

  if (!business) {
    return null
  }

  if (!business.isActive) {
    throw createServiceError(
      "Business is already inactive",
      400,
    )
  }

  await validateBusinessDeactivation(
    business._id,
  )

  business.isActive = false

  return business.save()
}

// מפעילה מחדש עסק לאחר בדיקת הבעלים והקטגוריה שלו
const reactivateBusiness = async (
  id,
) => {
  const business =
    await Business.findById(id)

  if (!business) {
    return null
  }

  if (business.isActive) {
    throw createServiceError(
      "Business is already active",
      400,
    )
  }

  await validateBusinessOwner(
    business.ownerId,
  )

  await validateBusinessCategory(
    business.categoryId,
  )

  business.isActive = true

  return business.save()
}

// מחפשת עסק לפי שמו
const findBusinessByName = async (
  name,
) => {
  return Business.findOne({
    name: name.trim(),
  })
}

// מחזירה את כל העסקים השייכים לבעל העסק המחובר
const getBusinessesByOwnerId = async (
  ownerId,
) => {
  return Business.find({
    ownerId,
  })
    .populate(
      "categoryId",
      "name description image isActive",
    )
    .sort({
      createdAt: -1,
    })
}

module.exports = {
  getBusinesses,
  getBusinessById,
  createBusiness,
  updateBusiness,
  deleteBusiness,
  reactivateBusiness,
  findBusinessByName,
  getBusinessesByOwnerId,
}