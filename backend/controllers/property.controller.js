
import mongoose from "mongoose";
import jwt from "jsonwebtoken";

import Property from "../models/property.model.js";
import Inquiry from "../models/inquiry.model.js";

import { uploadToCloudinary } from "../utils/uploadToCloudinary.js";


// ==========================================
// HELPER: PARSE ARRAY VALUES
// ==========================================

const parseArray = (value) => {
  if (!value) return [];

  if (Array.isArray(value)) return value;

  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    return String(value)
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }
};


// ==========================================
// HELPER: CHECK PROPERTY OWNERSHIP
// ==========================================

const isPropertyOwner = (property, user) => {
  if (!property || !user) return false;

  return (
    String(property.seller?._id || property.seller) ===
    String(user._id)
  );
};


// ==========================================
// ADD PROPERTY
// ==========================================

export const addProperty = async (req, res) => {
  try {
    const imageUrls = [];

    if (req.files?.length) {
      for (const file of req.files) {
        const result = await uploadToCloudinary(
          file.buffer,
          "properties"
        );

        if (result?.secure_url) {
          imageUrls.push(result.secure_url);
        }
      }
    }

    const property = await Property.create({
      title: req.body.title,
      description: req.body.description,
      price: Number(req.body.price),

      city: req.body.city,
      area: req.body.area,
      pincode: req.body.pincode,

      propertyType: req.body.propertyType,

      bhk: req.body.bhk
        ? String(req.body.bhk)
        : undefined,

      bathrooms: req.body.bathrooms
        ? Number(req.body.bathrooms)
        : undefined,

      areaSize: req.body.areaSize
        ? Number(req.body.areaSize)
        : undefined,

      furnishing: req.body.furnishing || undefined,

      status: req.body.status || "sale",

      images: imageUrls,

      seller: req.user._id,

      amenities: parseArray(req.body.amenities),
    });

    return res.status(201).json({
      success: true,
      message: "Property added successfully",
      property,
    });

  } catch (error) {
    console.error("ADD_PROPERTY_ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to add property",
    });
  }
};


// ==========================================
// GET SELLER'S PROPERTIES
// ==========================================

export const getMyProperty = async (req, res) => {
  try {
    const properties = await Property.find({
      seller: req.user._id,
    })
      .populate("seller", "name email phone profilePic")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: properties.length,
      properties,
    });

  } catch (error) {
    console.error("GET_MY_PROPERTY_ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to fetch your properties",
    });
  }
};


// ==========================================
// UPDATE PROPERTY
// ==========================================

export const updateProperty = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID",
      });
    }

    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    if (!isPropertyOwner(property, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this property",
      });
    }

    const fields = [
      "title",
      "description",
      "price",
      "city",
      "area",
      "pincode",
      "propertyType",
      "bhk",
      "bathrooms",
      "areaSize",
      "furnishing",
      "status",
    ];

    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        property[field] = req.body[field];
      }
    });

    if (req.body.price !== undefined) {
      property.price = Number(req.body.price);
    }

    if (req.body.bhk !== undefined) {
      property.bhk = String(req.body.bhk);
    }

    if (req.body.bathrooms !== undefined) {
      property.bathrooms = Number(req.body.bathrooms);
    }

    if (req.body.areaSize !== undefined) {
      property.areaSize = Number(req.body.areaSize);
    }

    if (req.body.amenities !== undefined) {
      property.amenities = parseArray(req.body.amenities);
    }

    // Preserve existing images selected by the frontend.
    if (req.body.existingImages !== undefined) {
      property.images = parseArray(req.body.existingImages);
    }

    // Upload new images.
    if (req.files?.length) {
      const newImages = [];

      for (const file of req.files) {
        const result = await uploadToCloudinary(
          file.buffer,
          "properties"
        );

        if (result?.secure_url) {
          newImages.push(result.secure_url);
        }
      }

      property.images = [
        ...(property.images || []),
        ...newImages,
      ];
    }

    await property.save();

    return res.status(200).json({
      success: true,
      message: "Property updated successfully",
      property,
    });

  } catch (error) {
    console.error("UPDATE_PROPERTY_ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update property",
    });
  }
};


// ==========================================
// DELETE PROPERTY
// ==========================================

export const deleteProperty = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID",
      });
    }

    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    if (!isPropertyOwner(property, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to delete this property",
      });
    }

    await property.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Property deleted successfully",
    });

  } catch (error) {
    console.error("DELETE_PROPERTY_ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to delete property",
    });
  }
};


// ==========================================
// UPDATE PROPERTY STATUS
// ==========================================

export const updatePropertyStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID",
      });
    }

    const allowedStatuses = ["sale", "rent", "sold"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property status",
      });
    }

    const property = await Property.findById(id);

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    if (!isPropertyOwner(property, req.user)) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update this property",
      });
    }

    property.status = status;

    await property.save();

    return res.status(200).json({
      success: true,
      message: "Property status updated successfully",
      property,
    });

  } catch (error) {
    console.error("UPDATE_PROPERTY_STATUS_ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to update property status",
    });
  }
};


// ==========================================
// GET ALL PROPERTIES
// ==========================================

export const getAllProperties = async (req, res) => {
  try {
    const {
      city,
      area,
      pincode,
      propertyType,
      bhk,
      furnishing,
      status,
      minPrice,
      maxPrice,
      amenities,
      sort,
      seller,
    } = req.query;

    // Default: show properties available for sale.
    const query = {
      status: status || "sale",
    };

    if (seller) {
      query.seller = seller;
    }

    if (city) {
      query.city = {
        $regex: city,
        $options: "i",
      };
    }

    if (area) {
      query.area = {
        $regex: area,
        $options: "i",
      };
    }

    if (pincode) {
      query.pincode = pincode;
    }

    if (propertyType) {
      const types = propertyType
        .split(",")
        .map((item) => item.trim().toLowerCase());

      query.propertyType = {
        $in: types,
      };
    }

    if (bhk) {
      query.bhk = bhk === "5+"
        ? { $in: ["5", "5+", "6", "7", "8", "9", "10"] }
        : bhk;
    }

    if (furnishing) {
      const furnishingArray = furnishing
        .split(",")
        .map((item) => item.trim());

      query.furnishing = {
        $in: furnishingArray.map(
          (item) => new RegExp(`^${item}$`, "i")
        ),
      };
    }

    if (minPrice || maxPrice) {
      query.price = {};

      if (minPrice && !isNaN(Number(minPrice))) {
        query.price.$gte = Number(minPrice);
      }

      if (maxPrice && !isNaN(Number(maxPrice))) {
        query.price.$lte = Number(maxPrice);
      }
    }

    if (amenities) {
      const amenityArray = amenities
        .split(",")
        .map((item) => item.trim());

      query.amenities = {
        $in: amenityArray,
      };
    }

    // Sorting
    let sortOption = {
      createdAt: -1,
    };

    if (
      sort === "priceLowToHigh" ||
      sort === "priceLow"
    ) {
      sortOption = {
        price: 1,
      };
    }

    if (
      sort === "priceHighToLow" ||
      sort === "priceHigh"
    ) {
      sortOption = {
        price: -1,
      };
    }

    if (sort === "latest") {
      sortOption = {
        createdAt: -1,
      };
    }

    const properties = await Property.find(query)
      .populate("seller", "name phone profilePic")
      .sort(sortOption);

    return res.status(200).json({
      success: true,
      count: properties.length,
      properties,
    });

  } catch (error) {
    console.error("GET_ALL_PROPERTIES_ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error while fetching properties",
      error: error.message,
    });
  }
};


// ==========================================
// GET SINGLE PROPERTY DETAILS
// ==========================================

export const getPropertyDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID",
      });
    }

    // Fetch property and seller details
    const property = await Property.findById(id).populate(
      "seller",
      "name email phone profilePic profileImage"
    );

    if (!property) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    // ======================================
    // UNIQUE VIEW TRACKING
    // ======================================

    let visitorId = req.user?._id
      ? String(req.user._id)
      : null;

    const authHeader = req.headers.authorization;

    // Decode optional JWT
    if (!visitorId && authHeader?.startsWith("Bearer ")) {
      try {
        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(
          token,
          process.env.JWT_SECRET
        );

        const decodedId =
          decoded.id ||
          decoded._id ||
          decoded.userId ||
          decoded.sub;

        if (decodedId) {
          visitorId = String(decodedId);
        }

      } catch (tokenError) {
        console.warn("Optional visitor token could not be verified");
      }
    }

    // Use IP for visitors who are not logged in.
    if (!visitorId) {
      visitorId =
        req.ip ||
        req.socket?.remoteAddress ||
        null;
    }

    const sellerId = property.seller
      ? String(property.seller._id || property.seller)
      : null;

    const isSellerChecking =
      sellerId && visitorId === sellerId;

    // viewedBy is the correct field in property.model.js.
    if (
      visitorId &&
      !isSellerChecking &&
      !(property.viewedBy || []).includes(visitorId)
    ) {
      property.views = (property.views || 0) + 1;

      property.viewedBy = [
        ...(property.viewedBy || []),
        visitorId,
      ];

      await property.save();
    }

    // ======================================
    // SIMILAR PROPERTIES
    // ======================================

    const similarProperties = await Property.find({
      _id: {
        $ne: property._id,
      },
      city: property.city,
      propertyType: property.propertyType,
      status: property.status,
    })
      .populate("seller", "name phone profilePic")
      .limit(4)
      .select(
        "title price images city area propertyType bhk areaSize status seller"
      );

    // ======================================
    // RESPONSE
    // ======================================

    return res.status(200).json({
      success: true,
      message: "Property details fetched successfully",
      property,
      similarProperties,
    });

  } catch (error) {
    console.error("GET_PROPERTY_DETAILS_ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error while fetching property details",
      error: error.message,
    });
  }
};


// ==========================================
// SELLER DASHBOARD
// ==========================================

export const getSellerDashboard = async (req, res) => {
  try {
    const sellerId = req.user._id;

    const totalProperties = await Property.countDocuments({
      seller: sellerId,
    });

    const activeProperties = await Property.countDocuments({
      seller: sellerId,
      status: {
        $in: ["sale", "rent"],
      },
    });

    const soldProperties = await Property.countDocuments({
      seller: sellerId,
      status: "sold",
    });

    const totalInquiries = await Inquiry.countDocuments({
      seller: sellerId,
    });

    const viewsData = await Property.aggregate([
      {
        $match: {
          seller: new mongoose.Types.ObjectId(
            String(sellerId)
          ),
        },
      },
      {
        $group: {
          _id: null,
          totalViews: {
            $sum: "$views",
          },
        },
      },
    ]);

    const totalViews =
      viewsData.length > 0
        ? viewsData[0].totalViews
        : 0;

    return res.status(200).json({
      success: true,
      message: "Seller dashboard fetched successfully",
      stats: {
        totalProperties,
        activeProperties,
        soldProperties,
        totalInquiries,
        totalViews,
      },
    });

  } catch (error) {
    console.error("SELLER_DASHBOARD_ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error while fetching seller dashboard",
      error: error.message,
    });
  }
};


// ==========================================
// GET PROPERTY COUNTS BY TYPE
// ==========================================

export const getPropertyCounts = async (req, res) => {
  try {
    const counts = await Property.aggregate([
      {
        $match: {
          status: "sale",
        },
      },
      {
        $group: {
          _id: "$propertyType",
          count: {
            $sum: 1,
          },
        },
      },
    ]);

    const formattedCounts = counts.reduce(
      (acc, curr) => {
        acc[curr._id] = curr.count;
        return acc;
      },
      {}
    );

    return res.status(200).json({
      success: true,
      counts: formattedCounts,
    });

  } catch (error) {
    console.error("GET_PROPERTY_COUNTS_ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error while fetching property counts",
      error: error.message,
    });
  }
};
