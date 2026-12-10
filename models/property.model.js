
import mongoose from "mongoose";


const propertySchema = new mongoose.Schema(
  {
    // ======================================
    // BASIC PROPERTY INFORMATION
    // ======================================

    title: {
      type: String,
      required: [true, "Property title is required"],
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Property description is required"],
      trim: true,
    },

    price: {
      type: Number,
      required: [true, "Property price is required"],
      min: 0,
    },


    // ======================================
    // LOCATION
    // ======================================

    city: {
      type: String,
      required: [true, "City is required"],
      trim: true,
    },

    area: {
      type: String,
      required: [true, "Area is required"],
      trim: true,
    },

    pincode: {
      type: String,
      required: [true, "Pincode is required"],
      trim: true,
    },


    // ======================================
    // PROPERTY TYPE
    // ======================================

    propertyType: {
      type: String,
      enum: [
        "flat",
        "apartment",
        "villa",
        "house",
        "studio",
        "penthouse",
        "office",
        "townhouse",
        "plot",
        "commercial",
      ],
      required: [true, "Property type is required"],
      lowercase: true,
    },

    bhk: {
      type: String,
      default: "",
    },

    bathrooms: {
      type: Number,
      min: 0,
    },

    areaSize: {
      type: Number,
      min: 0,
    },


    // ======================================
    // FURNISHING
    // ======================================

    furnishing: {
      type: String,
      enum: [
        "furnished",
        "semi-furnished",
        "unfurnished",
      ],
      default: "unfurnished",
    },


    // ======================================
    // AMENITIES
    // ======================================

    amenities: [
      {
        type: String,
        trim: true,
      },
    ],


    // ======================================
    // PROPERTY STATUS
    // ======================================

    status: {
      type: String,
      enum: ["sale", "rent", "sold"],
      default: "sale",
      lowercase: true,
    },


    // ======================================
    // PROPERTY IMAGES
    // ======================================

    images: [
      {
        type: String,
      },
    ],


    // ======================================
    // RENTAL INFORMATION
    // ======================================

    securityDeposit: {
      type: Number,
      default: 0,
      min: 0,
    },

    maintenance: {
      type: Number,
      default: 0,
      min: 0,
    },


    // ======================================
    // SELLER INFORMATION
    // ======================================

    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },


    // ======================================
    // VERIFICATION
    // ======================================

    isVerified: {
      type: Boolean,
      default: false,
    },


    // ======================================
    // PROPERTY VIEWS
    // ======================================

    views: {
      type: Number,
      default: 0,
      min: 0,
    },

    viewedBy: [
      {
        type: String,
      },
    ],

  },
  {
    timestamps: true,
  }
);


// ==========================================
// DATABASE INDEXES
// ==========================================

propertySchema.index({
  city: 1,
  status: 1,
});

propertySchema.index({
  seller: 1,
});

propertySchema.index({
  propertyType: 1,
});


// ==========================================
// MODEL
// ==========================================

const Property = mongoose.model(
  "Property",
  propertySchema
);

export default Property;
