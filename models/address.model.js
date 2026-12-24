const mongoose = require("mongoose")

// מגדיר כתובת שמורה השייכת למשתמש מסוים
const addressSchema = new mongoose.Schema(
  {
    // מקשר את הכתובת למשתמש ששמר אותה
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    street: {
      type: String,
      required: true,
      trim: true,
    },

    zipCode: {
      type: String,
      required: true,
      trim: true,
    },

    entrance: {
      type: String,
      required: true,
      trim: true,
    },

    number: {
      type: Number,
      required: true,
    },

    buildingNumber: {
      type: Number,
      required: true,
    },

    comments: {
      type: String,
      default: "",
      trim: true,
    },

    placeType: {
      type: String,
      required: true,
      trim: true,
    },

    // מאפשר להשבית כתובת בלי למחוק אותה ממסד הנתונים
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("Address", addressSchema)