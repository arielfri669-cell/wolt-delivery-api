const Banner = require(
  "../models/banner.model",
)

const Business = require(
  "../models/business.model",
)

const Category = require(
  "../models/category.model",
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

// בודקת שהעסק והקטגוריה קיימים, פעילים ומשויכים זה לזה
const validateBannerRelations =
  async (
    businessId,
    categoryId,
  ) => {
    const business =
      await Business.findOne({
        _id: businessId,
        isActive: true,
      }).select(
        "_id categoryId",
      )

    if (!business) {
      throw createServiceError(
        "Business not found or inactive",
        400,
      )
    }

    const category =
      await Category.findOne({
        _id: categoryId,
        isActive: true,
      }).select("_id")

    if (!category) {
      throw createServiceError(
        "Category not found or inactive",
        400,
      )
    }

    if (
      business.categoryId.toString() !==
      category._id.toString()
    ) {
      throw createServiceError(
        "Banner category must match the business category",
        400,
      )
    }
  }

// בודקת שתאריך הסיום מאוחר מתאריך ההתחלה
const validateBannerDates = (
  startDate,
  endDate,
) => {
  if (
    new Date(endDate) <=
    new Date(startDate)
  ) {
    throw createServiceError(
      "End date must be later than start date",
      400,
    )
  }
}

// מחזירה לציבור רק באנרים הפעילים בזמן הנוכחי
const getActiveBanners = async (
  query,
) => {
  const now = new Date()

  const filter = {
    isActive: true,

    startDate: {
      $lte: now,
    },

    endDate: {
      $gte: now,
    },
  }

  if (query.businessId) {
    filter.businessId =
      query.businessId
  }

  if (query.categoryId) {
    filter.categoryId =
      query.categoryId
  }

  if (query.name) {
    filter.name = {
      $regex: query.name,
      $options: "i",
    }
  }

  const banners =
    await Banner.find(filter)
      .populate({
        path: "businessId",
        select:
          "name imageLogo categoryId isActive",
        match: {
          isActive: true,
        },
      })
      .populate({
        path: "categoryId",
        select:
          "name image isActive",
        match: {
          isActive: true,
        },
      })
      .sort({
        startDate: -1,
      })

  // מסירה באנרים שהעסק או הקטגוריה שלהם הושבתו
  return banners.filter(
    (banner) =>
      banner.businessId &&
      banner.categoryId,
  )
}

// מחזירה למנהל את כל הבאנרים לפי מסננים
const getAllBanners = async (
  query,
) => {
  const filter = {}

  if (query.businessId) {
    filter.businessId =
      query.businessId
  }

  if (query.categoryId) {
    filter.categoryId =
      query.categoryId
  }

  if (
    query.isActive !== undefined
  ) {
    filter.isActive =
      query.isActive === "true"
  }

  if (query.name) {
    filter.name = {
      $regex: query.name,
      $options: "i",
    }
  }

  return Banner.find(filter)
    .populate(
      "businessId",
      "name imageLogo categoryId isActive",
    )
    .populate(
      "categoryId",
      "name image isActive",
    )
    .sort({
      createdAt: -1,
    })
}

// מחזירה באנר יחיד ומאפשרת להגביל את השליפה לבאנר פעיל בזמן הנוכחי
const getBannerById = async (
  id,
  activeOnly = false,
) => {
  const filter = {
    _id: id,
  }

  if (activeOnly) {
    const now = new Date()

    filter.isActive = true
    filter.startDate = {
      $lte: now,
    }
    filter.endDate = {
      $gte: now,
    }
  }

  const banner =
    await Banner.findOne(filter)
      .populate(
        "businessId",
        "name imageLogo categoryId isActive",
      )
      .populate(
        "categoryId",
        "name image isActive",
      )

  if (
    activeOnly &&
    banner &&
    (
      !banner.businessId ||
      !banner.categoryId ||
      !banner.businessId.isActive ||
      !banner.categoryId.isActive
    )
  ) {
    return null
  }

  return banner
}

// יוצרת באנר לאחר בדיקת הקשרים והתאריכים
const createBanner = async (
  bannerData,
) => {
  await validateBannerRelations(
    bannerData.businessId,
    bannerData.categoryId,
  )

  validateBannerDates(
    bannerData.startDate,
    bannerData.endDate,
  )

  return Banner.create(
    bannerData,
  )
}

// מעדכנת באנר לאחר שילוב הנתונים החדשים עם הנתונים הקיימים
const updateBanner = async (
  id,
  bannerData,
) => {
  const banner =
    await Banner.findById(id)

  if (!banner) {
    return null
  }

  const businessId =
    bannerData.businessId ||
    banner.businessId

  const categoryId =
    bannerData.categoryId ||
    banner.categoryId

  const startDate =
    bannerData.startDate ||
    banner.startDate

  const endDate =
    bannerData.endDate ||
    banner.endDate

  await validateBannerRelations(
    businessId,
    categoryId,
  )

  validateBannerDates(
    startDate,
    endDate,
  )

  const allowedUpdates = {
    name: bannerData.name,
    description:
      bannerData.description,
    image: bannerData.image,
    businessId:
      bannerData.businessId,
    categoryId:
      bannerData.categoryId,
    startDate:
      bannerData.startDate,
    endDate:
      bannerData.endDate,
    isActive:
      bannerData.isActive,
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

  return Banner.findByIdAndUpdate(
    id,
    allowedUpdates,
    {
      new: true,
      runValidators: true,
    },
  )
    .populate(
      "businessId",
      "name imageLogo categoryId isActive",
    )
    .populate(
      "categoryId",
      "name image isActive",
    )
}

// משביתה באנר במקום למחוק אותו לצמיתות
const deactivateBanner = async (
  id,
) => {
  return Banner.findByIdAndUpdate(
    id,
    {
      isActive: false,
    },
    {
      new: true,
      runValidators: true,
    },
  )
    .populate(
      "businessId",
      "name imageLogo categoryId isActive",
    )
    .populate(
      "categoryId",
      "name image isActive",
    )
}

module.exports = {
  getActiveBanners,
  getAllBanners,
  getBannerById,
  createBanner,
  updateBanner,
  deactivateBanner,
}