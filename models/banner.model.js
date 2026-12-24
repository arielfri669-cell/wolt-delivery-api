const mongoose = require("mongoose")

// מגדיר את מבנה הבאנר, הקשרים שלו ותקופת הזמן שבה הוא פעיל
const bannerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    image: {
      type: String,
      required: true,
      trim: true,
    },

    // מקשר את הבאנר לעסק מסוים
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },

    // מקשר את הבאנר לקטגוריה מסוימת
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },

    // שומר את התאריך שממנו הבאנר מתחיל להיות פעיל
    startDate: {
      type: Date,
      required: true,
    },

    // שומר את התאריך שבו הבאנר מפסיק להיות פעיל
    endDate: {
      type: Date,
      required: true,

      // בודק שתאריך הסיום מאוחר מתאריך ההתחלה
      validate: {
        validator: function (value) {
          return !this.startDate || value > this.startDate
        },
        message: "End date must be later than start date",
      },
    },

    // מאפשר להשבית את הבאנר בלי למחוק אותו ממסד הנתונים
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

module.exports = mongoose.model("Banner", bannerSchema)