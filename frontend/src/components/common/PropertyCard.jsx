
import { useNavigate, Link } from "react-router-dom";

import {
    HiArrowsExpand,
    HiEye,
    HiHeart,
    HiLocationMarker,
    HiOutlineHeart,
    HiOutlineHome,
    HiOutlineUserGroup,
    HiShieldCheck,
} from "react-icons/hi";

import { propertyCardStyles as s } from "../../../public/assets/dummyStyles.js";
import { useAuth } from "../../context/AuthContext.jsx";

const PropertyCard = ({
    property,
    renderActions,
    isWishlisted = false,
    onToggleWishlist,
}) => {
    const { user } = useAuth();
    const navigate = useNavigate();

    if (!property) return null;

    const propertyId = property._id;

    // Support images stored as strings or objects.
    const getImageUrl = (image) => {
        if (!image) return "";

        if (typeof image === "string") {
            return image.trim();
        }

        if (typeof image === "object") {
            return (
                image.secure_url ||
                image.url ||
                image.path ||
                ""
            );
        }

        return "";
    };

    const image = Array.isArray(property.images)
        ? getImageUrl(property.images[0])
        : "";

    const formattedPrice = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
    }).format(Number(property.price) || 0);

    const statusBadgeClass =
        typeof s.badgeStatus === "function"
            ? s.badgeStatus(property.status)
            : s.badgeNew;

    const handleWishlistClick = (e) => {
        e.preventDefault();
        e.stopPropagation();

        if (!user) {
            navigate("/login");
            return;
        }

        onToggleWishlist?.(propertyId);
    };

    const isCommercial =
        property.propertyType?.toLowerCase() === "commercial";

    return (
        <div className={`${s.card} h-full flex flex-col`}>

            <Link
                to={`/property/${propertyId}`}
                className={`${s.link} block`}
            >

                {/* Property Image */}
                <div className={`${s.imageSection} relative`}>

                    {image ? (
                        <img
                            src={image}
                            alt={property.title || "Property"}
                            className={s.image}
                            loading="lazy"
                            onError={(e) => {
                                e.currentTarget.style.display = "none";
                            }}
                        />
                    ) : (
                        <div className="w-full h-full min-h-[220px] flex flex-col items-center justify-center bg-gray-100 text-gray-400">
                            <HiOutlineHome size={48} />
                            <span className="text-sm mt-2">
                                No image available
                            </span>
                        </div>
                    )}

                    {/* Top Badges */}
                    <div className={s.topBadges}>

                        <div className={s.badgesLeft}>

                            {renderActions ? (
                                <span className={statusBadgeClass}>
                                    {property.status === "sale"
                                        ? "Available"
                                        : property.status}
                                </span>
                            ) : (
                                <span className={s.badgeNew}>
                                    New
                                </span>
                            )}

                            {property.isVerified && (
                                <span className={s.badgeVerified}>
                                    <HiShieldCheck size={14} />
                                    Verified
                                </span>
                            )}

                        </div>

                        {/* Wishlist */}
                        {(!user || user.role === "buyer") && (
                            <button
                                type="button"
                                aria-label="Toggle wishlist"
                                className={s.wishlistButton(!!isWishlisted)}
                                onClick={handleWishlistClick}
                            >
                                {isWishlisted ? (
                                    <HiHeart size={20} />
                                ) : (
                                    <HiOutlineHeart size={20} />
                                )}
                            </button>
                        )}

                    </div>

                    {/* Price */}
                    <div className={s.content}>
                        <h3 className={s.price}>
                            {formattedPrice}
                        </h3>
                    </div>

                </div>

                {/* Property Details */}
                <div className={`${s.content} flex flex-col`}>

                    {/* Property Type and Views */}
                    <div className="flex justify-between items-center gap-2">

                        <span className={s.propertyType}>
                            {property.propertyType || "Property"}
                        </span>

                        {property.views !== undefined && (
                            <div className={s.views}>
                                <HiEye size={16} />
                                {property.views}
                            </div>
                        )}

                    </div>

                    {/* Title */}
                    <h4 className={s.title}>
                        {property.title || "Untitled Property"}
                    </h4>

                    {/* Location */}
                    <div className={s.location}>
                        <HiLocationMarker className={s.locationIcon} />

                        <span className="whitespace-nowrap overflow-hidden text-ellipsis">
                            {[property.area, property.city]
                                .filter(Boolean)
                                .join(", ") || "Location unavailable"}
                        </span>
                    </div>

                    {/* Property Specifications */}
                    <div className={s.specsGrid}>

                        {isCommercial ? (
                            <>
                                <div className={s.specItem}>
                                    <div className={s.specIcon}>
                                        <HiOutlineHome size={20} />
                                    </div>

                                    <div className={s.specValue}>
                                        {property.status || "Available"}
                                    </div>

                                    <div className={s.specLabel}>
                                        Type
                                    </div>
                                </div>

                                <div className={`${s.specItem} ${s.specDivider}`}>
                                    <div className={s.specIcon}>
                                        <HiArrowsExpand size={20} />
                                    </div>

                                    <div className={s.specValue}>
                                        {property.areaSize || "-"}
                                    </div>

                                    <div className={s.specLabel}>
                                        Sq Ft
                                    </div>
                                </div>

                                <div className={s.specItem}>
                                    <div className={s.specIcon}>
                                        <HiShieldCheck size={20} />
                                    </div>

                                    <div className={s.specValue}>
                                        OK
                                    </div>

                                    <div className={s.specLabel}>
                                        Legal
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <div className={s.specItem}>
                                    <div className={s.specIcon}>
                                        <HiOutlineHome size={20} />
                                    </div>

                                    <div className={s.specValue}>
                                        {property.bhk || "-"}
                                    </div>

                                    <div className={s.specLabel}>
                                        Beds
                                    </div>
                                </div>

                                <div className={`${s.specItem} ${s.specDivider}`}>
                                    <div className={s.specIcon}>
                                        <HiOutlineUserGroup size={20} />
                                    </div>

                                    <div className={s.specValue}>
                                        {property.bathrooms ??
                                            Math.max(
                                                1,
                                                parseInt(property.bhk) - 1 || 0
                                            )}
                                    </div>

                                    <div className={s.specLabel}>
                                        Baths
                                    </div>
                                </div>

                                <div className={s.specItem}>
                                    <div className={s.specIcon}>
                                        <HiArrowsExpand size={20} />
                                    </div>

                                    <div className={s.specValue}>
                                        {property.areaSize || "-"}
                                    </div>

                                    <div className={s.specLabel}>
                                        Sq Ft
                                    </div>
                                </div>
                            </>
                        )}

                    </div>

                    {/* View Details */}
                    {!renderActions && (
                        <div className={s.viewDetailsButton}>
                            <span className={s.viewDetailsBtn}>
                                View Details
                            </span>
                        </div>
                    )}

                </div>

            </Link>

            {/* Seller/Admin Actions */}
            {renderActions && (
                <div
                    className={s.actionsContainer}
                    onClick={(e) => e.stopPropagation()}
                    onMouseDown={(e) => e.stopPropagation()}
                >
                    {renderActions(property)}
                </div>
            )}

        </div>
    );
};

export default PropertyCard;
