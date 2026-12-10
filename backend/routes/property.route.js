
import express from "express";

import {
  addProperty,
  deleteProperty,
  getAllProperties,
  getMyProperty,
  getPropertyCounts,
  getPropertyDetails,
  getSellerDashboard,
  updateProperty,
  updatePropertyStatus,
} from "../controllers/property.controller.js";

import {
  authorize,
  protect,
} from "../middlewares/auth.middleware.js";

import upload from "../middlewares/upload.middleware.js";


const propertyRouter = express.Router();


// ==========================================
// PUBLIC ROUTES
// ==========================================

propertyRouter.get("/", getAllProperties);

propertyRouter.get("/counts", getPropertyCounts);


// ==========================================
// SELLER ROUTES
// ==========================================

propertyRouter.get(
  "/seller/dashboard",
  protect,
  authorize("seller"),
  getSellerDashboard
);

propertyRouter.get(
  "/my",
  protect,
  authorize("seller"),
  getMyProperty
);

propertyRouter.post(
  "/",
  protect,
  authorize("seller"),
  upload.array("images", 10),
  addProperty
);

propertyRouter.put(
  "/:id",
  protect,
  authorize("seller"),
  upload.array("images", 10),
  updateProperty
);

propertyRouter.delete(
  "/:id",
  protect,
  authorize("seller"),
  deleteProperty
);

propertyRouter.patch(
  "/:id/status",
  protect,
  authorize("seller"),
  updatePropertyStatus
);


// ==========================================
// PROPERTY DETAILS
// Keep this route at the bottom.
// ==========================================

propertyRouter.get("/:id", getPropertyDetails);


export default propertyRouter;
