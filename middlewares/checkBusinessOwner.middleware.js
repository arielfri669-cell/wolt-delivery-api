const Business = require("../models/business.model")

// בודקת שהמשתמש המחובר הוא בעל העסק המבוקש או מנהל מערכת
const checkBusinessOwnerOrAdmin = async (
  req,
  res,
  next,
) => {
  try {
    const business = await Business.findById(
      req.params.id,
    ).select("ownerId")

    if (!business) {
      return res.status(404).json({
        success: false,
        message: "Business not found",
      })
    }

    const loggedInUserId =
      req.user.userId.toString()

    const businessOwnerId =
      business.ownerId.toString()

    const isAdmin =
      req.user.role === "admin"

    const isBusinessOwner =
      loggedInUserId === businessOwnerId

    if (!isAdmin && !isBusinessOwner) {
      return res.status(403).json({
        success: false,
        message:
          "Only the business owner or an admin can perform this action",
      })
    }

    req.business = business

    next()
  } catch (error) {
    next(error)
  }
}

module.exports = checkBusinessOwnerOrAdmin