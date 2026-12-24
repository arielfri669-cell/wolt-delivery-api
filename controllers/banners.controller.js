const {
  getActiveBanners,
  getAllBanners,
  getBannerById,
  createBanner,
  updateBanner,
  deactivateBanner,
} = require(
  "../services/banners.service",
)

const {
  validateBanner,
  validateUpdateBanner,
} = require(
  "../validators/banner.validator",
)

// מחזירה שגיאה מסודרת לפי קוד הסטטוס שהוגדר בשכבת ה־Service
const handleBannerError = (
  error,
  res,
) => {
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

// יוצרת באנר חדש לאחר בדיקת הנתונים, הקשרים והתאריכים
const createNewBanner = async (
  req,
  res,
) => {
  try {
    const error =
      validateBanner(req.body)

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      })
    }

    const banner =
      await createBanner(req.body)

    res.status(201).json({
      success: true,
      message:
        "Banner created successfully",
      data: banner,
    })
  } catch (error) {
    return handleBannerError(
      error,
      res,
    )
  }
}

// מחזירה לציבור את הבאנרים הפעילים בזמן הנוכחי
const getCurrentBanners = async (
  req,
  res,
) => {
  try {
    const banners =
      await getActiveBanners(
        req.query,
      )

    res.status(200).json({
      success: true,
      data: banners,
    })
  } catch (error) {
    return handleBannerError(
      error,
      res,
    )
  }
}

// מחזירה לציבור באנר יחיד רק אם הוא פעיל בזמן הנוכחי
const getCurrentSingleBanner =
  async (req, res) => {
    try {
      const banner =
        await getBannerById(
          req.params.id,
          true,
        )

      if (!banner) {
        return res.status(404).json({
          success: false,
          message:
            "Banner not found",
        })
      }

      res.status(200).json({
        success: true,
        data: banner,
      })
    } catch (error) {
      return handleBannerError(
        error,
        res,
      )
    }
  }

// מחזירה למנהל את כל הבאנרים בהתאם למסננים
const getBannersForAdmin = async (
  req,
  res,
) => {
  try {
    const banners =
      await getAllBanners(
        req.query,
      )

    res.status(200).json({
      success: true,
      data: banners,
    })
  } catch (error) {
    return handleBannerError(
      error,
      res,
    )
  }
}

// מחזירה למנהל באנר יחיד גם אם הוא אינו פעיל
const getSingleBannerForAdmin =
  async (req, res) => {
    try {
      const banner =
        await getBannerById(
          req.params.id,
          false,
        )

      if (!banner) {
        return res.status(404).json({
          success: false,
          message:
            "Banner not found",
        })
      }

      res.status(200).json({
        success: true,
        data: banner,
      })
    } catch (error) {
      return handleBannerError(
        error,
        res,
      )
    }
  }

// מעדכנת באנר לאחר בדיקת השדות שנשלחו
const updateExistingBanner =
  async (req, res) => {
    try {
      const error =
        validateUpdateBanner(
          req.body,
        )

      if (error) {
        return res.status(400).json({
          success: false,
          message: error,
        })
      }

      const banner =
        await updateBanner(
          req.params.id,
          req.body,
        )

      if (!banner) {
        return res.status(404).json({
          success: false,
          message:
            "Banner not found",
        })
      }

      res.status(200).json({
        success: true,
        message:
          "Banner updated successfully",
        data: banner,
      })
    } catch (error) {
      return handleBannerError(
        error,
        res,
      )
    }
  }

// משביתה באנר במקום למחוק אותו לצמיתות
const removeBanner = async (
  req,
  res,
) => {
  try {
    const banner =
      await deactivateBanner(
        req.params.id,
      )

    if (!banner) {
      return res.status(404).json({
        success: false,
        message:
          "Banner not found",
      })
    }

    res.status(200).json({
      success: true,
      message:
        "Banner deactivated successfully",
      data: banner,
    })
  } catch (error) {
    return handleBannerError(
      error,
      res,
    )
  }
}

module.exports = {
  createNewBanner,
  getCurrentBanners,
  getCurrentSingleBanner,
  getBannersForAdmin,
  getSingleBannerForAdmin,
  updateExistingBanner,
  removeBanner,
}