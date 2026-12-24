const {
  getBusinesses,
  getBusinessById,
  createBusiness,
  updateBusiness,
  deleteBusiness,
  reactivateBusiness,
  getBusinessesByOwnerId,
} = require(
  "../services/businesses.service",
)

const {
  validateBusiness,
  validateUpdateBusiness,
} = require(
  "../validators/business.validator",
)

// קובעת את מזהה בעל העסק לפי המשתמש המחובר והרשאותיו
const getBusinessOwnerId = (req) => {
  const isAdmin =
    req.user.role === "admin"

  const ownerId = isAdmin
    ? req.body.ownerId
    : req.user.userId

  return ownerId?.toString()
}

// מחזירה שגיאה מסודרת לפי קוד הסטטוס שהוגדר בשכבת ה־Service
const handleBusinessError = (
  error,
  res,
) => {
  if (error.code === 11000) {
    return res.status(400).json({
      success: false,
      message:
        "Business name already exists",
    })
  }

  if (error.statusCode) {
    return res
      .status(error.statusCode)
      .json({
        success: false,
        message: error.message,
      })
  }

  return res.status(500).json({
    success: false,
    message: error.message,
  })
}

// יוצרת עסק ומשייכת אותו למשתמש העסקי או לבעלים שבחר מנהל
const createNewBusiness = async (
  req,
  res,
) => {
  try {
    const ownerId =
      getBusinessOwnerId(req)

    if (!ownerId) {
      return res.status(400).json({
        success: false,
        message:
          "Admin must provide a business owner ID",
      })
    }

    const businessData = {
      ...req.body,
      ownerId,
    }

    const error =
      validateBusiness(
        businessData,
      )

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      })
    }

    const business =
      await createBusiness(
        businessData,
      )

    res.status(201).json({
      success: true,
      message:
        "Business created successfully",
      data: business,
    })
  } catch (error) {
    return handleBusinessError(
      error,
      res,
    )
  }
}

// מחזירה למשתמשים רק עסקים פעילים בהתאם למסננים
const getAllBusinesses = async (
  req,
  res,
) => {
  try {
    const businesses =
      await getBusinesses(
        req.query,
        false,
      )

    res.status(200).json({
      success: true,
      data: businesses,
    })
  } catch (error) {
    return handleBusinessError(
      error,
      res,
    )
  }
}

// מחזירה למנהל עסקים פעילים או מושבתים בהתאם למסננים
const getAllBusinessesForAdmin =
  async (req, res) => {
    try {
      const businesses =
        await getBusinesses(
          req.query,
          true,
        )

      res.status(200).json({
        success: true,
        data: businesses,
      })
    } catch (error) {
      return handleBusinessError(
        error,
        res,
      )
    }
  }

// מחזירה עסק פעיל יחיד לפי המזהה שלו
const getSingleBusiness = async (
  req,
  res,
) => {
  try {
    const business =
      await getBusinessById(
        req.params.id,
        false,
      )

    if (!business) {
      return res.status(404).json({
        success: false,
        message:
          "Business not found",
      })
    }

    res.status(200).json({
      success: true,
      data: business,
    })
  } catch (error) {
    return handleBusinessError(
      error,
      res,
    )
  }
}

// מחזירה למנהל עסק פעיל או מושבת לפי המזהה שלו
const getSingleBusinessForAdmin =
  async (req, res) => {
    try {
      const business =
        await getBusinessById(
          req.params.id,
          true,
        )

      if (!business) {
        return res.status(404).json({
          success: false,
          message:
            "Business not found",
        })
      }

      res.status(200).json({
        success: true,
        data: business,
      })
    } catch (error) {
      return handleBusinessError(
        error,
        res,
      )
    }
  }

// מחזירה את כל העסקים השייכים למשתמש העסקי המחובר
const getMyBusinesses = async (
  req,
  res,
) => {
  try {
    const businesses =
      await getBusinessesByOwnerId(
        req.user.userId,
      )

    res.status(200).json({
      success: true,
      data: businesses,
    })
  } catch (error) {
    return handleBusinessError(
      error,
      res,
    )
  }
}

// מעדכנת את פרטי העסק לאחר בדיקת הנתונים והבעלות עליו
const updateExistingBusiness = async (
  req,
  res,
) => {
  try {
    const error =
      validateUpdateBusiness(
        req.body,
      )

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      })
    }

    const business =
      await updateBusiness(
        req.params.id,
        req.body,
      )

    if (!business) {
      return res.status(404).json({
        success: false,
        message:
          "Business not found",
      })
    }

    res.status(200).json({
      success: true,
      message:
        "Business updated successfully",
      data: business,
    })
  } catch (error) {
    return handleBusinessError(
      error,
      res,
    )
  }
}

// משביתה עסק לאחר בדיקה שאין לו מוצרים פעילים
const removeBusiness = async (
  req,
  res,
) => {
  try {
    const business =
      await deleteBusiness(
        req.params.id,
      )

    if (!business) {
      return res.status(404).json({
        success: false,
        message:
          "Business not found",
      })
    }

    res.status(200).json({
      success: true,
      message:
        "Business deactivated successfully",
      data: business,
    })
  } catch (error) {
    return handleBusinessError(
      error,
      res,
    )
  }
}

// מפעילה מחדש עסק לאחר בדיקת הבעלים והקטגוריה
const reactivateExistingBusiness =
  async (req, res) => {
    try {
      const business =
        await reactivateBusiness(
          req.params.id,
        )

      if (!business) {
        return res.status(404).json({
          success: false,
          message:
            "Business not found",
        })
      }

      res.status(200).json({
        success: true,
        message:
          "Business reactivated successfully",
        data: business,
      })
    } catch (error) {
      return handleBusinessError(
        error,
        res,
      )
    }
  }

module.exports = {
  createNewBusiness,
  getAllBusinesses,
  getAllBusinessesForAdmin,
  getSingleBusiness,
  getSingleBusinessForAdmin,
  getMyBusinesses,
  updateExistingBusiness,
  removeBusiness,
  reactivateExistingBusiness,
}