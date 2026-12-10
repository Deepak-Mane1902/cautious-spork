
import { useCallback, useEffect, useState } from "react";

import {
  HiBadgeCheck,
  HiCalendar,
  HiChatAlt,
  HiChevronLeft,
  HiChevronRight,
  HiCollection,
  HiHeart,
  HiLocationMarker,
  HiOutlineHeart,
  HiOutlineHome,
  HiOutlineUserGroup,
  HiOutlineViewGrid,
} from "react-icons/hi";

import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";

import axios from "axios";

import { propertyDetailsStyles as s } from "../../../public/assets/dummyStyles.js";

import Navbar from "../../components/common/Navbar.jsx";
import PropertyCard from "../../components/common/PropertyCard.jsx";

import { useAuth } from "../../context/AuthContext.jsx";

import API_URL from "../../config.js";


const PropertyDetails = () => {

  const { id } = useParams();

  const { user, token } = useAuth();

  const navigate = useNavigate();


  // ==========================================
  // STATES
  // ==========================================

  const [property, setProperty] = useState(null);

  const [similarProperties, setSimilarProperties] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState(null);

  const [isInWishlist, setIsInWishlist] = useState(false);

  const [wishlistLoading, setWishlistLoading] = useState(false);

  const [lightboxIndex, setLightboxIndex] = useState(null);

  const [failedImages, setFailedImages] = useState([]);

  const [inquiry, setInquiry] = useState({
    message: "",
  });

  const [inquiryStatus, setInquiryStatus] = useState({
    loading: false,
    success: false,
    error: null,
  });

  const [chatLoading, setChatLoading] = useState(false);


  // ==========================================
  // FETCH PROPERTY DETAILS
  // ==========================================

  const fetchPropertyDetails = useCallback(async () => {

    try {

      setLoading(true);
      setError(null);

      const response = await axios.get(
        `${API_URL}/api/property/${id}`,
        {
          headers: token
            ? {
                Authorization: `Bearer ${token}`,
              }
            : {},
        }
      );

      const propertyData =
        response.data?.property || response.data?.data?.property ||
        response.data;

      if (!propertyData?._id) {
        throw new Error("Property not found.");
      }

      setProperty(propertyData);

      setSimilarProperties(
        response.data?.similarProperties ||
        response.data?.data?.similarProperties ||
        propertyData.similarProperties ||
        []
      );

      setFailedImages([]);

    } catch (err) {

      console.error(
        "Property fetching error:",
        err.response?.data || err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load property details."
      );

    } finally {

      setLoading(false);

    }

  }, [id, token]);


  // ==========================================
  // FETCH WISHLIST
  // ==========================================

  const fetchWishlist = useCallback(async () => {

    if (!token || user?.role !== "buyer") {
      setIsInWishlist(false);
      return;
    }

    try {

      const response = await axios.get(
        `${API_URL}/api/wishlist`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const wishlist = Array.isArray(response.data)
        ? response.data
        : response.data?.wishlist || [];

      const exists = wishlist.some((item) => {

        const propertyId =
          item.property?._id ||
          item.propertyId ||
          item.property?._id ||
          item.property;

        return String(propertyId) === String(id);

      });

      setIsInWishlist(exists);

    } catch (err) {

      console.error(
        "Wishlist fetching error:",
        err.response?.data || err
      );

    }

  }, [id, token, user]);


  // ==========================================
  // INITIAL FETCH
  // ==========================================

  useEffect(() => {

    fetchPropertyDetails();

    fetchWishlist();

  }, [fetchPropertyDetails, fetchWishlist]);


  // ==========================================
  // NORMALIZE PROPERTY IMAGES
  // ==========================================

  const rawImages = property?.images;

  const images = Array.isArray(rawImages)
    ? rawImages
        .map((image) => {

          if (typeof image === "string") {
            return image.trim();
          }

          if (image && typeof image === "object") {
            return (
              image.secure_url ||
              image.url ||
              image.path ||
              image.src ||
              image.imageUrl ||
              ""
            );
          }

          return "";

        })
        .filter(Boolean)
    : typeof rawImages === "string" && rawImages.trim()
      ? [rawImages.trim()]
      : property?.image
        ? [property.image]
        : property?.imageUrl
          ? [property.imageUrl]
          : [];


  // ==========================================
  // IMAGE ERROR HANDLING
  // ==========================================

  const handleImageError = (imageUrl) => {

    setFailedImages((previous) => {

      if (previous.includes(imageUrl)) {
        return previous;
      }

      return [...previous, imageUrl];

    });

  };


  // ==========================================
  // WISHLIST TOGGLE
  // ==========================================

  const handleWishlistToggle = async () => {

    if (!user || !token) {
      navigate("/login");
      return;
    }

    if (user.role !== "buyer") {
      alert("Only buyers can add properties to wishlist.");
      return;
    }

    if (wishlistLoading) return;

    try {

      setWishlistLoading(true);

      if (isInWishlist) {

        await axios.delete(
          `${API_URL}/api/wishlist/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setIsInWishlist(false);

      } else {

        await axios.post(
          `${API_URL}/api/wishlist/${id}`,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setIsInWishlist(true);

      }

    } catch (err) {

      console.error(
        "Wishlist update error:",
        err.response?.data || err
      );

      alert(
        err.response?.data?.message ||
        "Unable to update wishlist."
      );

    } finally {

      setWishlistLoading(false);

    }

  };


  // ==========================================
  // INQUIRY SUBMISSION
  // ==========================================

  const handleInquirySubmit = async (e) => {

    e.preventDefault();

    if (!user || !token) {
      navigate("/login");
      return;
    }

    if (user.role !== "buyer") {
      setInquiryStatus({
        loading: false,
        success: false,
        error: "Only buyers can send inquiries.",
      });
      return;
    }

    if (!inquiry.message.trim()) {
      setInquiryStatus({
        loading: false,
        success: false,
        error: "Please enter your message.",
      });
      return;
    }

    try {

      setInquiryStatus({
        loading: true,
        success: false,
        error: null,
      });

      await axios.post(
        `${API_URL}/api/inquiry`,
        {
          propertyId: id,
          message: inquiry.message.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setInquiry({ message: "" });

      setInquiryStatus({
        loading: false,
        success: true,
        error: null,
      });

    } catch (err) {

      console.error(
        "Inquiry error:",
        err.response?.data || err
      );

      setInquiryStatus({
        loading: false,
        success: false,
        error:
          err.response?.data?.message ||
          "Failed to send inquiry. Please try again.",
      });

    }

  };


  // ==========================================
  // CHAT WITH SELLER
  // ==========================================

  const handleStartChat = async () => {

    if (!user || !token) {
      navigate("/login");
      return;
    }

    if (user.role !== "buyer") {
      alert("Only buyers can start a chat.");
      return;
    }

    const sellerId =
      property?.seller?._id || property?.seller;

    if (!sellerId) {
      alert("Seller information is unavailable.");
      return;
    }

    if (String(sellerId) === String(user._id || user.id)) {
      alert("You cannot chat with yourself.");
      return;
    }

    if (chatLoading) return;

    try {

      setChatLoading(true);

      const response = await axios.post(
        `${API_URL}/api/chat/start`,
        {
          propertyId: id,
          sellerId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const chatId =
        response.data?.chatId ||
        response.data?.chat?._id ||
        response.data?._id;

      if (!chatId) {
        throw new Error("Chat ID was not returned by the server.");
      }

      navigate(`/chat/${chatId}`);

    } catch (err) {

      console.error(
        "Chat error:",
        err.response?.data || err
      );

      alert(
        err.response?.data?.message ||
        err.message ||
        "Unable to start chat."
      );

    } finally {

      setChatLoading(false);

    }

  };


  // ==========================================
  // LIGHTBOX CONTROLS
  // ==========================================

  const openLightbox = (index) => {

    if (
      !images.length ||
      failedImages.includes(images[index])
    ) {
      return;
    }

    setLightboxIndex(index);

  };


  const closeLightbox = () => {
    setLightboxIndex(null);
  };


  const nextImage = () => {

    setLightboxIndex((previous) => {

      if (previous === null) return null;

      return (previous + 1) % images.length;

    });

  };


  const prevImage = () => {

    setLightboxIndex((previous) => {

      if (previous === null) return null;

      return (previous - 1 + images.length) % images.length;

    });

  };


  // ==========================================
  // LIGHTBOX KEYBOARD CONTROLS
  // ==========================================

  useEffect(() => {

    if (lightboxIndex === null) return;

    const handleKeyDown = (e) => {

      if (e.key === "Escape") closeLightbox();

      if (e.key === "ArrowRight") nextImage();

      if (e.key === "ArrowLeft") prevImage();

    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };

  }, [lightboxIndex]);


  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {

    return (
      <div className={s.propertyDetailsContainer}>
        <Navbar />

        <div className="pd-loading">
          <div className="pd-spinner"></div>
          <p>Loading property details...</p>
        </div>

        <PropertyDetailsStyles />
      </div>
    );

  }


  // ==========================================
  // ERROR
  // ==========================================

  if (error || !property) {

    return (
      <div className={s.propertyDetailsContainer}>
        <Navbar />

        <div className="pd-error">
          <HiOutlineHome size={48} />

          <h2>{error || "Property not found"}</h2>

          <p>
            We couldn't load this property. Please try again.
          </p>

          <div className="pd-error-actions">

            <button onClick={() => navigate("/properties")}>
              Back to Properties
            </button>

            <button onClick={fetchPropertyDetails}>
              Try Again
            </button>

          </div>
        </div>

        <PropertyDetailsStyles />
      </div>
    );

  }


  // ==========================================
  // PROPERTY FORMATTING
  // ==========================================

  const formattedPrice = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(property.price) || 0);

  const isRent = property.status?.toLowerCase() === "rent";

  const propertyStats = [

    {
      label: "Bedrooms",
      value: property.bhk || "N/A",
      icon: HiOutlineHome,
    },

    {
      label: "Bathrooms",
      value: property.bathrooms ?? "N/A",
      icon: HiOutlineUserGroup,
    },

    {
      label: "Furnishing",
      value: property.furnishing
        ? property.furnishing.replace(/-/g, " ")
            .replace(/\b\w/g, (char) => char.toUpperCase())
        : "N/A",
      icon: HiCollection,
    },

    {
      label: "Living Area",
      value: property.areaSize
        ? `${property.areaSize} sqft`
        : "N/A",
      icon: HiOutlineViewGrid,
    },

    {
      label: "Property Type",
      value: property.propertyType
        ? property.propertyType.replace(/\b\w/g, (char) => char.toUpperCase())
        : "N/A",
      icon: HiCalendar,
    },

  ];


  const propertyDetails = [

    {
      label: "Property ID",
      value: property._id
        ? property._id.slice(-8).toUpperCase()
        : "N/A",
    },

    {
      label: "Added On",
      value: property.createdAt
        ? new Date(property.createdAt).toLocaleDateString("en-IN")
        : "N/A",
    },

    {
      label: "Property Type",
      value: property.propertyType || "N/A",
    },

    {
      label: "Status",
      value: property.status
        ? `For ${property.status}`
        : "N/A",
    },

    {
      label: "Furnishing",
      value: property.furnishing || "N/A",
    },

    {
      label: "Area",
      value: property.areaSize
        ? `${property.areaSize} sqft`
        : "N/A",
    },

    {
      label: "Pincode",
      value: property.pincode || "N/A",
    },

  ];


  const sellerName = property.seller?.name || "Property Seller";

  const sellerImage =
    property.seller?.profilePic ||
    property.seller?.profileImage ||
    null;


  // ==========================================
  // MAIN UI
  // ==========================================

  return (

    <div className={s.propertyDetailsContainer}>

      <Navbar />

      <PropertyDetailsStyles />

      <main className="pd-main">


        {/* ======================================
            BREADCRUMBS
        ====================================== */}

        <nav className="pd-breadcrumbs">

          <Link to="/">Home</Link>

          <HiChevronRight />

          <Link to="/properties">Properties</Link>

          <HiChevronRight />

          <span>{property.title}</span>

        </nav>


        {/* ======================================
            PROPERTY IMAGE GALLERY
        ====================================== */}

        <section className="pd-gallery">

          {images.length > 0 ? (

            <div className="pd-gallery-grid">

              {images.slice(0, 5).map((image, index) => (

                <div
                  key={`${image}-${index}`}
                  className={`pd-gallery-item pd-gallery-item-${index}`}
                  onClick={() => openLightbox(index)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") openLightbox(index);
                  }}
                >

                  {failedImages.includes(image) ? (

                    <div className="pd-image-fallback">
                      <HiOutlineHome size={36} />
                      <span>Image unavailable</span>
                    </div>

                  ) : (

                    <img
                      src={image}
                      alt={`${property.title} - ${index + 1}`}
                      loading={index === 0 ? "eager" : "lazy"}
                      onError={() => handleImageError(image)}
                    />

                  )}

                  {index === 4 && images.length > 5 && (
                    <div className="pd-gallery-more">
                      +{images.length - 5} Photos
                    </div>
                  )}

                </div>

              ))}

            </div>

          ) : (

            <div className="pd-no-images">
              <HiOutlineHome size={50} />
              <h3>No Property Images Available</h3>
              <p>Images have not been uploaded for this property.</p>
            </div>

          )}

        </section>


        {/* ======================================
            IMAGE LIGHTBOX
        ====================================== */}

        {lightboxIndex !== null && (

          <div
            className="pd-lightbox"
            onClick={closeLightbox}
          >

            <button
              className="pd-lightbox-close"
              onClick={closeLightbox}
              aria-label="Close gallery"
            >
              &times;
            </button>

            <button
              className="pd-lightbox-prev"
              onClick={(e) => {
                e.stopPropagation();
                prevImage();
              }}
              aria-label="Previous image"
            >
              <HiChevronLeft />
            </button>

            <div
              className="pd-lightbox-image-wrapper"
              onClick={(e) => e.stopPropagation()}
            >

              <img
                src={images[lightboxIndex]}
                alt={`${property.title} ${lightboxIndex + 1}`}
              />

              <span>
                {lightboxIndex + 1} / {images.length}
              </span>

            </div>

            <button
              className="pd-lightbox-next"
              onClick={(e) => {
                e.stopPropagation();
                nextImage();
              }}
              aria-label="Next image"
            >
              <HiChevronRight />
            </button>

          </div>

        )}


        {/* ======================================
            PROPERTY DETAILS LAYOUT
        ====================================== */}

        <div className="pd-details-layout">


          {/* ==================================
              LEFT CONTENT
          ================================== */}

          <section className="pd-info-column">


            {/* PROPERTY HEADER */}

            <div className="pd-property-header">

              <div>

                <span className="pd-premium-badge">
                  PREMIUM LISTING
                </span>

                <h1 className="pd-property-title">
                  {property.title}
                </h1>

                <p className="pd-property-location">

                  <HiLocationMarker />

                  <span>
                    {property.area ? `${property.area}, ` : ""}
                    {property.city || "Location unavailable"}, India
                  </span>

                </p>

              </div>


              {/* WISHLIST */}

              {user?.role === "buyer" && (

                <button
                  className="pd-wishlist-button"
                  onClick={handleWishlistToggle}
                  disabled={wishlistLoading}
                  title={
                    isInWishlist
                      ? "Remove from wishlist"
                      : "Add to wishlist"
                  }
                >

                  {isInWishlist ? (
                    <HiHeart color="#ef4444" size={25} />
                  ) : (
                    <HiOutlineHeart size={25} />
                  )}

                </button>

              )}

            </div>


            {/* ==================================
                PROPERTY STATISTICS
            ================================== */}

            <div className="pd-stats-grid">

              {propertyStats.map((stat, index) => {

                const Icon = stat.icon;

                return (

                  <div
                    className="pd-stat-card"
                    key={index}
                  >

                    <Icon className="pd-stat-icon" />

                    <span className="pd-stat-value">
                      {stat.value}
                    </span>

                    <span className="pd-stat-label">
                      {stat.label}
                    </span>

                  </div>

                );

              })}

            </div>


            {/* ==================================
                DESCRIPTION
            ================================== */}

            <section className="pd-content-section">

              <h2 className="pd-section-title">
                Description
              </h2>

              <p className="pd-description">
                {property.description ||
                  "No description available for this property."}
              </p>

            </section>


            {/* ==================================
                AMENITIES
            ================================== */}

            <section className="pd-content-section pd-amenities-section">

              <h2 className="pd-section-title">
                Amenities
              </h2>

              {property.amenities?.length > 0 ? (

                <div className="pd-amenities-grid">

                  {property.amenities.map((amenity, index) => (

                    <div
                      className="pd-amenity-item"
                      key={index}
                    >

                      <HiBadgeCheck />

                      <span>{amenity}</span>

                    </div>

                  ))}

                </div>

              ) : (

                <p className="pd-empty-amenities">
                  No amenities specified for this property.
                </p>

              )}

            </section>


            {/* ==================================
                ADDITIONAL DETAILS
            ================================== */}

            <section className="pd-content-section">

              <h2 className="pd-section-title">
                Property Details
              </h2>

              <div className="pd-property-details-grid">

                {propertyDetails.map((detail, index) => (

                  <div
                    className="pd-detail-row"
                    key={index}
                  >

                    <span>{detail.label}</span>

                    <strong>{detail.value}</strong>

                  </div>

                ))}

              </div>

            </section>


          </section>


          {/* ======================================
              RIGHT SIDEBAR
          ====================================== */}

          <aside className="pd-sidebar">


            {/* PRICE CARD */}

            <div className="pd-price-card">

              <span className="pd-price-label">
                {isRent ? "RENTAL PRICE" : "LISTING PRICE"}
              </span>

              <h2 className="pd-price">
                {formattedPrice}

                {isRent && (
                  <small> / month</small>
                )}
              </h2>

              {isRent && (

                <div className="pd-rent-details">

                  <div>
                    <span>Security Deposit</span>
                    <strong>
                      ₹{Number(
                        property.securityDeposit || 0
                      ).toLocaleString("en-IN")}
                    </strong>
                  </div>

                  <div>
                    <span>Maintenance</span>
                    <strong>
                      ₹{Number(
                        property.maintenance || 0
                      ).toLocaleString("en-IN")}
                    </strong>
                  </div>

                </div>

              )}

              <span className="pd-availability">
                Available for {isRent ? "Rent" : "Sale"}
              </span>

            </div>


            {/* SELLER CARD */}

            <div className="pd-seller-card">

              <div className="pd-seller-info">

                <div className="pd-seller-avatar">

                  {sellerImage ? (

                    <img
                      src={sellerImage}
                      alt={sellerName}
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />

                  ) : (

                    <span>
                      {sellerName.charAt(0).toUpperCase()}
                    </span>

                  )}

                </div>


                <div className="pd-seller-details">

                  <h3>{sellerName}</h3>

                  <span>
                    <HiBadgeCheck />
                    Verified Seller
                  </span>

                </div>

              </div>


              {/* CHAT BUTTON */}

              <button
                className="pd-chat-button"
                onClick={handleStartChat}
                disabled={chatLoading}
              >

                <HiChatAlt />

                {chatLoading ? "Starting Chat..." : "Chat with Seller"}

              </button>


              {/* INQUIRY FORM */}

              <div className="pd-inquiry-section">

                <h3>Inquire About This Property</h3>

                {user?.role === "buyer" ? (

                  <form onSubmit={handleInquirySubmit}>

                    <textarea
                      placeholder="Write your message here..."
                      value={inquiry.message}
                      onChange={(e) => {

                        setInquiry({
                          message: e.target.value,
                        });

                        setInquiryStatus({
                          loading: false,
                          success: false,
                          error: null,
                        });

                      }}
                      required
                      rows={5}
                    />

                    <button
                      type="submit"
                      disabled={inquiryStatus.loading}
                    >

                      {inquiryStatus.loading
                        ? "Sending..."
                        : "Send Inquiry"}

                    </button>


                    {inquiryStatus.success && (
                      <p className="pd-success-message">
                        Inquiry sent successfully!
                      </p>
                    )}

                    {inquiryStatus.error && (
                      <p className="pd-error-message">
                        {inquiryStatus.error}
                      </p>
                    )}

                  </form>

                ) : (

                  <div className="pd-login-message">

                    <p>
                      Please login as a buyer to send an inquiry.
                    </p>

                    {!user && (
                      <Link to="/login">
                        Login Now
                      </Link>
                    )}

                  </div>

                )}

              </div>

            </div>

          </aside>

        </div>


        {/* ======================================
            SIMILAR PROPERTIES
        ====================================== */}

        <section className="pd-similar-section">

          <div className="pd-similar-header">

            <div>
              <h2>Similar Properties</h2>

              <p>
                Explore more properties in {property.city}.
              </p>
            </div>

            <Link to="/properties">
              View All Properties <HiChevronRight />
            </Link>

          </div>


          {similarProperties.length > 0 ? (

            <div className="pd-similar-grid">

              {similarProperties
                .filter((item) => item?._id)
                .slice(0, 3)
                .map((similarProperty) => (

                  <PropertyCard
                    key={similarProperty._id}
                    property={similarProperty}
                  />

                ))}

            </div>

          ) : (

            <div className="pd-similar-empty">
              No similar properties found.
            </div>

          )}

        </section>

      </main>

    </div>

  );

};


// ==========================================
// COMPONENT STYLES
// ==========================================

const PropertyDetailsStyles = () => (

  <style>{`

    .pd-main {
      width: min(1280px, 94%);
      margin: 0 auto;
      padding: 28px 0 70px;
      color: #172033;
    }

    /* BREADCRUMBS */

    .pd-breadcrumbs {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 9px;
      margin-bottom: 24px;
      font-size: 13px;
      color: #64748b;
    }

    .pd-breadcrumbs a {
      color: #64748b;
      text-decoration: none;
      transition: color .2s;
    }

    .pd-breadcrumbs a:hover {
      color: #0d9488;
    }

    .pd-breadcrumbs svg {
      width: 14px;
      height: 14px;
    }

    .pd-breadcrumbs span {
      color: #0d9488;
      font-weight: 600;
    }


    /* IMAGE GALLERY */

    .pd-gallery {
      width: 100%;
      margin-bottom: 38px;
    }

    .pd-gallery-grid {
      display: grid;
      grid-template-columns: 2fr 1fr 1fr;
      grid-template-rows: 210px 180px;
      gap: 12px;
      width: 100%;
      height: 402px;
      overflow: hidden;
      border-radius: 18px;
    }

    .pd-gallery-item {
      position: relative;
      min-width: 0;
      min-height: 0;
      overflow: hidden;
      background: #f1f5f9;
      cursor: pointer;
    }

    .pd-gallery-item-0 {
      grid-row: span 2;
    }

    .pd-gallery-item img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform .4s ease;
    }

    .pd-gallery-item:hover img {
      transform: scale(1.04);
    }

    .pd-image-fallback {
      display: flex;
      height: 100%;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      gap: 10px;
      color: #64748b;
    }

    .pd-gallery-more {
      position: absolute;
      inset: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(15, 23, 42, .65);
      color: white;
      font-size: 22px;
      font-weight: 700;
    }

    .pd-no-images {
      min-height: 280px;
      background: #f1f5f9;
      border-radius: 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-direction: column;
      gap: 12px;
      color: #64748b;
      text-align: center;
    }

    .pd-no-images h3 {
      margin: 0;
      color: #334155;
    }

    .pd-no-images p {
      margin: 0;
      font-size: 14px;
    }


    /* LIGHTBOX */

    .pd-lightbox {
      position: fixed;
      inset: 0;
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 25px;
      padding: 30px;
      background: rgba(0, 0, 0, .94);
    }

    .pd-lightbox-image-wrapper {
      position: relative;
      width: min(850px, 75vw);
      height: 80vh;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .pd-lightbox-image-wrapper img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }

    .pd-lightbox-image-wrapper span {
      position: absolute;
      bottom: 12px;
      left: 50%;
      transform: translateX(-50%);
      padding: 7px 14px;
      background: rgba(0, 0, 0, .65);
      color: white;
      border-radius: 20px;
    }

    .pd-lightbox button {
      border: none;
      background: rgba(255,255,255,.12);
      color: white;
      border-radius: 50%;
      width: 45px;
      height: 45px;
      font-size: 26px;
      display: grid;
      place-items: center;
      cursor: pointer;
    }

    .pd-lightbox-close {
      position: absolute;
      top: 20px;
      right: 25px;
    }


    /* MAIN TWO-COLUMN LAYOUT */

    .pd-details-layout {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 360px;
      gap: 38px;
      align-items: start;
    }

    .pd-info-column {
      min-width: 0;
    }

    .pd-sidebar {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 22px;
    }


    /* PROPERTY HEADER */

    .pd-property-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 20px;
      margin-bottom: 25px;
    }

    .pd-premium-badge {
      display: inline-flex;
      padding: 8px 14px;
      border: 1px solid #0d9488;
      border-radius: 8px;
      color: #0d9488;
      font-size: 11px;
      font-weight: 800;
      letter-spacing: .5px;
      margin-bottom: 16px;
    }

    .pd-property-title {
      font-size: clamp(25px, 3vw, 36px);
      line-height: 1.2;
      font-weight: 800;
      color: #111827;
      margin: 0 0 13px;
      overflow-wrap: anywhere;
    }

    .pd-property-location {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #64748b;
      font-size: 15px;
      margin: 0;
    }

    .pd-property-location svg {
      color: #0d9488;
      flex-shrink: 0;
    }

    .pd-wishlist-button {
      width: 46px;
      height: 46px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      border: 1px solid #e2e8f0;
      border-radius: 50%;
      background: white;
      cursor: pointer;
    }

    .pd-wishlist-button:hover {
      background: #fff1f2;
    }


    /* PROPERTY STATISTICS */

    .pd-stats-grid {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 13px;
      width: 100%;
      margin: 28px 0 42px;
    }

    .pd-stat-card {
      min-width: 0;
      min-height: 120px;
      padding: 16px 8px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      text-align: center;
      gap: 8px;
      background: #f8fafc;
      border: 1px solid #f1f5f9;
      border-radius: 15px;
      box-sizing: border-box;
      transition: .25s ease;
    }

    .pd-stat-card:hover {
      border-color: #99f6e4;
      transform: translateY(-3px);
      box-shadow: 0 8px 20px rgba(13,148,136,.08);
    }

    .pd-stat-icon {
      color: #0d9488;
      width: 23px;
      height: 23px;
      flex-shrink: 0;
    }

    .pd-stat-value {
      font-size: 17px;
      font-weight: 800;
      color: #172033;
      line-height: 1.35;
      overflow-wrap: anywhere;
      max-width: 100%;
    }

    .pd-stat-label {
      font-size: 12px;
      color: #64748b;
      font-weight: 500;
      line-height: 1.4;
      overflow-wrap: anywhere;
    }


    /* CONTENT SECTIONS */

    .pd-content-section {
      margin-bottom: 38px;
    }

    .pd-section-title {
      margin: 0 0 18px;
      font-size: 22px;
      font-weight: 800;
      color: #172033;
    }

    .pd-description {
      font-size: 15px;
      line-height: 1.9;
      color: #64748b;
      white-space: pre-line;
      overflow-wrap: anywhere;
      margin: 0;
    }


    /* AMENITIES */

    .pd-amenities-section {
      margin-top: 35px;
      margin-bottom: 45px;
    }

    .pd-amenities-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 14px;
      width: 100%;
    }

    .pd-amenity-item {
      min-width: 0;
      min-height: 55px;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 13px 16px;
      background: #f8fafc;
      border: 1px solid #f1f5f9;
      border-radius: 11px;
      box-sizing: border-box;
    }

    .pd-amenity-item svg {
      flex-shrink: 0;
      width: 20px;
      height: 20px;
      color: #0d9488;
    }

    .pd-amenity-item span {
      min-width: 0;
      font-size: 14px;
      line-height: 1.5;
      color: #334155;
      overflow-wrap: anywhere;
    }

    .pd-empty-amenities {
      color: #64748b;
      font-size: 14px;
    }


    /* ADDITIONAL PROPERTY DETAILS */

    .pd-property-details-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0 22px;
      border-top: 1px solid #e2e8f0;
    }

    .pd-detail-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 17px 0;
      border-bottom: 1px solid #e2e8f0;
      font-size: 13px;
    }

    .pd-detail-row span {
      color: #64748b;
    }

    .pd-detail-row strong {
      color: #172033;
      text-align: right;
      overflow-wrap: anywhere;
    }


    /* PRICE CARD */

    .pd-price-card {
      background: #0d9488;
      color: white;
      padding: 26px;
      border-radius: 23px;
      box-shadow: 0 10px 25px rgba(13,148,136,.15);
    }

    .pd-price-label {
      display: block;
      font-size: 13px;
      font-weight: 700;
      opacity: .85;
      margin-bottom: 15px;
    }

    .pd-price {
      font-size: clamp(25px, 3vw, 34px);
      font-weight: 900;
      margin: 0 0 12px;
      overflow-wrap: anywhere;
    }

    .pd-price small {
      font-size: 13px;
      font-weight: 500;
    }

    .pd-availability {
      display: block;
      font-size: 13px;
      opacity: .9;
    }

    .pd-rent-details {
      padding: 14px 0;
      border-top: 1px solid rgba(255,255,255,.25);
      margin: 15px 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .pd-rent-details div {
      display: flex;
      justify-content: space-between;
      gap: 10px;
      font-size: 12px;
    }


    /* SELLER CARD */

    .pd-seller-card {
      padding: 24px;
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 20px;
      box-shadow: 0 8px 30px rgba(15,23,42,.04);
    }

    .pd-seller-info {
      display: flex;
      align-items: center;
      gap: 15px;
      margin-bottom: 22px;
    }

    .pd-seller-avatar {
      width: 55px;
      height: 55px;
      flex-shrink: 0;
      display: grid;
      place-items: center;
      overflow: hidden;
      border-radius: 50%;
      background: #0d9488;
      color: white;
      font-size: 22px;
      font-weight: 800;
    }

    .pd-seller-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .pd-seller-details {
      min-width: 0;
    }

    .pd-seller-details h3 {
      font-size: 16px;
      margin: 0 0 7px;
      font-weight: 800;
      overflow-wrap: anywhere;
    }

    .pd-seller-details span {
      display: flex;
      align-items: center;
      gap: 5px;
      color: #0d9488;
      font-size: 12px;
      font-weight: 700;
    }

    .pd-seller-details span svg {
      width: 15px;
      height: 15px;
    }


    /* CHAT BUTTON */

    .pd-chat-button {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 9px;
      width: 100%;
      padding: 14px;
      background: #0d9488;
      color: white;
      border: none;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      transition: .2s;
    }

    .pd-chat-button:hover {
      background: #0f766e;
    }

    .pd-chat-button:disabled {
      opacity: .6;
      cursor: not-allowed;
    }


    /* INQUIRY */

    .pd-inquiry-section {
      margin-top: 28px;
      padding-top: 24px;
      border-top: 1px solid #e2e8f0;
    }

    .pd-inquiry-section h3 {
      margin: 0 0 16px;
      font-size: 17px;
      font-weight: 800;
    }

    .pd-inquiry-section form {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .pd-inquiry-section textarea {
      width: 100%;
      box-sizing: border-box;
      min-height: 115px;
      padding: 13px;
      resize: vertical;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      outline: none;
      font: inherit;
      font-size: 13px;
    }

    .pd-inquiry-section textarea:focus {
      border-color: #0d9488;
      box-shadow: 0 0 0 3px rgba(13,148,136,.1);
    }

    .pd-inquiry-section form button {
      width: 100%;
      padding: 13px;
      border: none;
      border-radius: 10px;
      background: #172033;
      color: white;
      font-weight: 700;
      cursor: pointer;
    }

    .pd-inquiry-section form button:disabled {
      opacity: .6;
      cursor: not-allowed;
    }

    .pd-success-message,
    .pd-error-message {
      font-size: 13px;
      margin: 5px 0;
    }

    .pd-success-message {
      color: #059669;
    }

    .pd-error-message {
      color: #dc2626;
    }

    .pd-login-message {
      padding: 15px;
      background: #f8fafc;
      border-radius: 10px;
      font-size: 13px;
      color: #64748b;
    }

    .pd-login-message a {
      display: inline-block;
      margin-top: 10px;
      color: #0d9488;
      font-weight: 700;
      text-decoration: none;
    }


    /* SIMILAR PROPERTIES */

    .pd-similar-section {
      margin-top: 65px;
    }

    .pd-similar-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 15px;
      margin-bottom: 25px;
    }

    .pd-similar-header h2 {
      font-size: 25px;
      font-weight: 800;
      margin: 0 0 8px;
    }

    .pd-similar-header p {
      margin: 0;
      color: #64748b;
      font-size: 14px;
    }

    .pd-similar-header a {
      display: flex;
      align-items: center;
      gap: 5px;
      color: #0d9488;
      text-decoration: none;
      font-size: 13px;
      font-weight: 700;
      white-space: nowrap;
    }

    .pd-similar-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 22px;
    }

    .pd-similar-empty {
      padding: 35px;
      background: #f8fafc;
      border-radius: 14px;
      text-align: center;
      color: #64748b;
    }


    /* LOADING AND ERROR */

    .pd-loading,
    .pd-error {
      min-height: 65vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 15px;
      text-align: center;
      padding: 30px;
    }

    .pd-loading p {
      color: #64748b;
    }

    .pd-spinner {
      width: 42px;
      height: 42px;
      border: 4px solid #e2e8f0;
      border-top-color: #0d9488;
      border-radius: 50%;
      animation: pd-spin .8s linear infinite;
    }

    @keyframes pd-spin {
      to {
        transform: rotate(360deg);
      }
    }

    .pd-error h2 {
      font-size: 23px;
      margin: 0;
    }

    .pd-error p {
      color: #64748b;
    }

    .pd-error-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      justify-content: center;
    }

    .pd-error-actions button {
      border: none;
      padding: 12px 18px;
      background: #0d9488;
      color: white;
      border-radius: 9px;
      cursor: pointer;
    }


    /* TABLET */

    @media (max-width: 1000px) {

      .pd-details-layout {
        grid-template-columns: minmax(0, 1fr) 310px;
        gap: 22px;
      }

      .pd-stats-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }

      .pd-similar-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

    }


    /* MOBILE */

    @media (max-width: 700px) {

      .pd-main {
        width: 92%;
        padding-top: 20px;
      }

      .pd-gallery-grid {
        grid-template-columns: 1fr 1fr;
        grid-template-rows: 240px 120px;
        height: auto;
      }

      .pd-gallery-item-0 {
        grid-column: span 2;
        grid-row: span 1;
      }

      .pd-gallery-item:nth-child(n+4) {
        display: none;
      }

      .pd-details-layout {
        grid-template-columns: 1fr;
        gap: 28px;
      }

      .pd-property-title {
        font-size: 26px;
      }

      .pd-stats-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 11px;
        margin: 24px 0 32px;
      }

      .pd-stat-card {
        min-height: 108px;
      }

      .pd-amenities-grid {
        grid-template-columns: 1fr;
      }

      .pd-property-details-grid {
        grid-template-columns: 1fr;
      }

      .pd-similar-grid {
        grid-template-columns: 1fr;
      }

      .pd-similar-header {
        align-items: flex-start;
        flex-direction: column;
      }

      .pd-lightbox {
        gap: 8px;
        padding: 12px;
      }

      .pd-lightbox-image-wrapper {
        width: 75vw;
        height: 65vh;
      }

      .pd-lightbox button {
        width: 35px;
        height: 35px;
      }

    }


    /* SMALL MOBILE */

    @media (max-width: 400px) {

      .pd-stat-value {
        font-size: 15px;
      }

      .pd-stat-label {
        font-size: 11px;
      }

      .pd-property-title {
        font-size: 23px;
      }

      .pd-price-card {
        padding: 20px;
      }

      .pd-seller-card {
        padding: 18px;
      }

    }

  `}</style>

);


export default PropertyDetails;
