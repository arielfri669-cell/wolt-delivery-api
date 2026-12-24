const mongoose = require("mongoose")

// בודקת שכל מזהה שנשלח בנתיב הוא ObjectId תקין של MongoDB
const validateObjectId = (req, res, next) => {
  const idValues = Object.values(req.params)

  // בודקת כל פרמטר שנשלח בכתובת ומאתרת מזהה שאינו תקין
  const invalidId = idValues.find(
    (id) => !mongoose.Types.ObjectId.isValid(id),
  )

  if (invalidId) {
    return res.status(400).json({
      success: false,
      message: "Invalid ID",
    })
  }

  next()
}

module.exports = validateObjectId