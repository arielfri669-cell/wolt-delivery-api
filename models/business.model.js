const mongoose = require("mongoose")

// מגדיר את שעות הפעילות של העסק ביום מסוים
const businessDaySchema = new mongoose.Schema(
  {
    day: {
      type: Number,
      required: true,
      min: 1,
      max: 7,
    },

    start: {
      type: String,
      required: true,
      trim: true,
    },

    end: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
  },
)

// מגדיר את מבנה המיקום של העסק
const businessLocationSchema = new mongoose.Schema(
  {
    street: {
      type: String,
      required: true,
      trim: true,
    },

    number: {
      type: Number,
      required: true,
    },

    zipCode: {
      type: String,
      required: true,
      trim: true,
    },
  },
  {
    _id: false,
  },
)

// מגדיר את פרטי העסק, הבעלים, שעות הפעילות, הדירוג, הקטגוריה והמיקום
const businessSchema = new mongoose.Schema(
  {
    // מקשר את העסק למשתמש שהוא בעל העסק
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    imageBackground: {
      type: String,
      default: null,
    },

    imageLogo: {
      type: String,
      default: null,
    },

    isKosher: {
      type: Boolean,
      default: false,
    },

    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    label: {
      type: String,
      required: true,
      trim: true,
    },

    rating: {
      type: Number,
      min: 0,
      max: 10,
      default: 0,
    },

    // מאפשר להשבית את העסק בלי למחוק אותו ממסד הנתונים
    isActive: {
      type: Boolean,
      default: true,
    },

    // שומר את שעות הפעילות ומונע שמירת אותו יום יותר מפעם אחת
    openingHours: {
      type: [businessDaySchema],

      validate: {
        // בודק שכל יום מופיע פעם אחת בלבד במערך שעות הפעילות
        validator: function (days) {
          const dayNumbers = days.map((item) => item.day)
          const uniqueDays = new Set(dayNumbers)

          return dayNumbers.length === uniqueDays.size
        },

        message: "Each business day can appear only once",
      },

      default: [],
    },

    // שומר את מזהי המשתמשים שסימנו את העסק כמועדף
    favoriteUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    // מקשר את העסק לקטגוריה שאליה הוא שייך
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    // שומר את פרטי המיקום של העסק
    location: {
      type: businessLocationSchema,
      required: true,
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("Business", businessSchema)