const {
  getAddressesByUserId,
  getAddressById,
  createAddress,
  updateAddress,
  deactivateAddress,
  isAddressOwnedByUser,
} = require("../services/addresses.service")

const {
  validateAddress,
  validateUpdateAddress,
} = require("../validators/address.validator")

// מחזירה תשובת שגיאה אחידה במקרה של תקלה בפעולות הכתובת
const handleAddressError = (error, res) => {
  return res.status(500).json({
    success: false,
    message: error.message,
  })
}

// בודקת שהכתובת שייכת למשתמש המחובר בלי לחשוף כתובות של משתמשים אחרים
const checkAddressOwnership = async (
  addressId,
  userId,
  res,
) => {
  const isOwner = await isAddressOwnedByUser(
    addressId,
    userId,
  )

  if (!isOwner) {
    res.status(404).json({
      success: false,
      message: "Address not found",
    })

    return false
  }

  return true
}

// יוצרת כתובת חדשה ומשייכת אותה למשתמש המחובר
const createNewAddress = async (req, res) => {
  try {
    const error = validateAddress(req.body)

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      })
    }

    const address = await createAddress(
      req.user.userId,
      req.body,
    )

    res.status(201).json({
      success: true,
      message: "Address created successfully",
      data: address,
    })
  } catch (error) {
    return handleAddressError(error, res)
  }
}

// מחזירה את כל הכתובות הפעילות של המשתמש המחובר
const getMyAddresses = async (req, res) => {
  try {
    const addresses =
      await getAddressesByUserId(
        req.user.userId,
      )

    res.status(200).json({
      success: true,
      data: addresses,
    })
  } catch (error) {
    return handleAddressError(error, res)
  }
}

// מחזירה כתובת יחידה רק אם היא שייכת למשתמש המחובר
const getSingleAddress = async (req, res) => {
  try {
    const isOwner =
      await checkAddressOwnership(
        req.params.id,
        req.user.userId,
        res,
      )

    if (!isOwner) {
      return
    }

    const address = await getAddressById(
      req.params.id,
    )

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      })
    }

    res.status(200).json({
      success: true,
      data: address,
    })
  } catch (error) {
    return handleAddressError(error, res)
  }
}

// מעדכנת כתובת רק לאחר בדיקת הנתונים והבעלות עליה
const updateExistingAddress = async (
  req,
  res,
) => {
  try {
    const error = validateUpdateAddress(
      req.body,
    )

    if (error) {
      return res.status(400).json({
        success: false,
        message: error,
      })
    }

    const isOwner =
      await checkAddressOwnership(
        req.params.id,
        req.user.userId,
        res,
      )

    if (!isOwner) {
      return
    }

    const address = await updateAddress(
      req.params.id,
      req.body,
    )

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      })
    }

    res.status(200).json({
      success: true,
      message: "Address updated successfully",
      data: address,
    })
  } catch (error) {
    return handleAddressError(error, res)
  }
}

// משביתה כתובת השייכת למשתמש במקום למחוק אותה לצמיתות
const removeAddress = async (req, res) => {
  try {
    const isOwner =
      await checkAddressOwnership(
        req.params.id,
        req.user.userId,
        res,
      )

    if (!isOwner) {
      return
    }

    const address = await deactivateAddress(
      req.params.id,
    )

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      })
    }

    res.status(200).json({
      success: true,
      message:
        "Address deactivated successfully",
      data: address,
    })
  } catch (error) {
    return handleAddressError(error, res)
  }
}

module.exports = {
  createNewAddress,
  getMyAddresses,
  getSingleAddress,
  updateExistingAddress,
  removeAddress,
}