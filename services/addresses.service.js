const Address = require("../models/address.model")

// מחזירה את כל הכתובות הפעילות השייכות למשתמש מסוים
const getAddressesByUserId = async (
  userId,
) => {
  return Address.find({
    userId,
    isActive: true,
  }).sort({
    createdAt: -1,
  })
}

// מחזירה כתובת יחידה לפי המזהה שלה
const getAddressById = async (id) => {
  return Address.findById(id)
}

// יוצרת כתובת חדשה ומשייכת אותה למשתמש המחובר
const createAddress = async (
  userId,
  addressData,
) => {
  return Address.create({
    ...addressData,
    userId,
  })
}

// מעדכנת רק את השדות שמותר לשנות בכתובת
const updateAddress = async (
  id,
  addressData,
) => {
  const allowedUpdates = {
    street: addressData.street,
    zipCode: addressData.zipCode,
    entrance: addressData.entrance,
    number: addressData.number,
    buildingNumber:
      addressData.buildingNumber,
    comments: addressData.comments,
    placeType: addressData.placeType,
    isActive: addressData.isActive,
  }

  // מסירה מהעדכון שדות שלא נשלחו בבקשה
  Object.keys(allowedUpdates).forEach(
    (field) => {
      if (
        allowedUpdates[field] ===
        undefined
      ) {
        delete allowedUpdates[field]
      }
    },
  )

  return Address.findByIdAndUpdate(
    id,
    allowedUpdates,
    {
      new: true,
      runValidators: true,
    },
  )
}

// משביתה כתובת במקום למחוק אותה לצמיתות
const deactivateAddress = async (id) => {
  return Address.findByIdAndUpdate(
    id,
    {
      isActive: false,
    },
    {
      new: true,
      runValidators: true,
    },
  )
}

// בודקת האם כתובת מסוימת שייכת למשתמש
const isAddressOwnedByUser = async (
  addressId,
  userId,
) => {
  const address = await Address.findOne({
    _id: addressId,
    userId,
  }).select("_id userId")

  return Boolean(address)
}

// מחזירה כתובת פעילה השייכת למשתמש מסוים
const getActiveAddressForUser = async (
  addressId,
  userId,
) => {
  return Address.findOne({
    _id: addressId,
    userId,
    isActive: true,
  })
}

module.exports = {
  getAddressesByUserId,
  getAddressById,
  createAddress,
  updateAddress,
  deactivateAddress,
  isAddressOwnedByUser,
  getActiveAddressForUser,
}