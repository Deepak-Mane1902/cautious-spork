import { HiAdjustments, HiFilter, HiSearch, HiViewGrid, HiViewList, HiX } from 'react-icons/hi';
import {propertiesStyles as s} from '../../../public/assets/dummyStyles.js';
import PropertyCard from '../../components/common/PropertyCard.jsx';
import Navbar from '../../components/common/Navbar.jsx';
import {useAuth} from "../../context/AuthContext.jsx";
import { useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import API_URL from '../../config.js';
import axios from 'axios';

const Properties = () => {

  const navigate = useNavigate();
  const {user,token} = useAuth();
  const location  = useLocation();
  
  const [properties, setProperties] = useState([]);
  const [wishlistedIds, setWishlistedIds] = useState([]);
  const [loading,setLoading] = useState(true);
  const [error,setError] = useState(null);
  const [viewMode, setViewMode] = useState("grid");

    const [filters, setFilters] = useState({
    city: "",
    propertyType: [],
    bhk: "",
    maxPrice: 100000000,
    amenities: [],
    furnishing: [],
    sort: "latest",
  });

  const propertyTypes = [
    { label: "Flat/Apartment", value: "flat" },
    { label: "Independent House/Villa", value: "villa" },
    { label: "Penthouse", value: "penthouse" },
    { label: "Commercial", value: "commercial" },
  ];
  const bhkOptions = ["1", "2", "3", "4", "5+"];
  const furnishingOptions = [
    { label: "Furnished", value: "furnished" },
    { label: "Semi-Furnished", value: "semi-furnished" },
    { label: "Unfurnished", value: "unfurnished" },
  ];


  useEffect(() => {
    
    const queryParams = new URLSearchParams(location.search);
    const city = queryParams.get("city") || "";
    const propertyType = queryParams.getAll("propertyType");
    const bhk = queryParams.get("bhk") || "";

    const initialFilters = {
      ...filters,
      city,
      propertyType: propertyType.length > 0 ? propertyType : [],
      bhk,
    };

    setFilters(initialFilters);
    fetchProperties(initialFilters);
    if(user){
      fetchWishlistedProperties();
    }

  }, [location.search, user]);

  const fetchWishlistedProperties = async () => {
    try {

      const res = await axios.get(`${API_URL}/api/wishlist`, {
        headers: {
          Authorization: `Bearer ${token}`},
        });

        setWishlistedIds(
          res.data.filter((item)=> item.property ).map((item)=> String(item.property._id)));
  
        } catch (error) {
            console.error("Error fetching wishlisted properties:", error);
          }
        }

// To toggle wishlists
const handleToggleWishlist = async (propertyId) => {
  try {

    const isWishlisted = wishlistedIds.includes(propertyId);
    if(isWishlisted){
      await axios.delete(`${API_URL}/api/wishlist/${propertyId}`, {
        headers: {Authorization: `Bearer ${token}`}});

        setWishlistedIds((prevIds) => prevIds.filter((id) => id !== propertyId));

      }else{
        await axios.post(`
          ${API_URL}/api/wishlist/${propertyId}`,  {
             headers: {Authorization: `Bearer ${token}`},
          } );
      setWishlistedIds((prevIds) => [...prevIds,propertyId]);
      }
      }catch (error) {
          console.error("Error while toggle wishlist",error);
        }
      }

// To fetch properties

 const fetchProperties = async (currentFilters) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (currentFilters.city) params.append("city", currentFilters.city);
      if (currentFilters.propertyType.length > 0)
        params.append("propertyType", currentFilters.propertyType.join(","));
      if (currentFilters.bhk) params.append("bhk", currentFilters.bhk);
      if (currentFilters.maxPrice)
        params.append("maxPrice", currentFilters.maxPrice);
      if (currentFilters.furnishing && currentFilters.furnishing.length > 0)
        params.append("furnishing", currentFilters.furnishing.join(","));
      if (currentFilters.sort) params.append("sort", currentFilters.sort);

      const res = await axios.get(
        `${API_URL}/api/property?${params.toString()}`,
      ); 
      setProperties(res.data.properties);
      setError(null);
    } catch (err) {
      setError("Failed to load properties. Please try again later.",err);
    } finally {
      setLoading(false);
    }
  };

const fetchTimer = useRef(null);
  const debouncedFetch = (updatedFilters) => {
    if (fetchTimer.current) clearTimeout(fetchTimer.current);
    fetchTimer.current = setTimeout(() => {
      fetchProperties(updatedFilters);
    }, 500);
  };

  const handleCheckboxChange = (category, value) => {
    const current = [...(filters[category] || [])];
    const index = current.indexOf(value);
    if (index === -1) {
      current.push(value);
    } else {
      current.splice(index, 1);
    }
    const updatedFilters = { ...filters, [category]: current };
    setFilters(updatedFilters);
    fetchProperties(updatedFilters);
  };

  const handlePriceChange = (e) => {
    const value = parseInt(e.target.value);
    const updatedFilters = { ...filters, maxPrice: value };
    setFilters(updatedFilters);
    debouncedFetch(updatedFilters);
  };

  const handleBhkSelect = (value) => {
    const updatedFilters = {
      ...filters,
      bhk: filters.bhk === value ? "" : value,
    };
    setFilters(updatedFilters);
    fetchProperties(updatedFilters);
  };

  const handleSortChange = (e) => {
    const newSort = e.target.value;
    const updatedFilters = { ...filters, sort: newSort };
    setFilters(updatedFilters);
    fetchProperties(updatedFilters);
  };

  const applyFilters = () => {
    if (fetchTimer.current) clearTimeout(fetchTimer.current);
    fetchProperties(filters);
  };

  const resetFilters = () => {
    if (fetchTimer.current) clearTimeout(fetchTimer.current);
    const reset = {
      city: "",
      propertyType: [],
      bhk: "",
      maxPrice: 100000000,
      amenities: [],
      furnishing: [],
      sort: "latest",
    };
    setFilters(reset);
    navigate("/properties");
    fetchProperties(reset);
  };

  const [showMobileFilters, setShowMobileFilters] = useState(false);


  return (
    <div className={s.pageContainer}> 
    <Navbar/>
    <div className={s.container}>
      <div className={s.mobileFilterButtonWrapper}>
        <button  onClick={()=> setShowMobileFilters(true)} className={s.mobileFilterButton}>
          <HiFilter className={s.mobileFilterIcon}/> Show Filters & Search
        </button>
      </div>
      <div className={s.layout}>
        <aside className={`${s.sidebar} ${showMobileFilters ? s.sidebarVisible : s.sidebarHidden}`} > 
          <div className={s.sidebarHeader}>
            <div className={s.sidebarTitleWrapper}>
              <HiFilter className={s.sidebarTitleIcon}/>
              <h2 className={s.sidebarTitle}>Filters</h2>
              </div>
              <div className={s.sidebarHeaderActions}>
                <button onClick={resetFilters} className={s.resetButton}>Reset
                </button>
                <button onClick={()=> setShowMobileFilters(false)} className={s.closeMobileFilters}>
                  <HiX className={s.closeIcon} /> Close
                </button>
              </div>
            </div>
            <div className={s.filtersScrollArea}>
              <div className={s.filterSection}>
                <label className={s.filterLabel}>Location</label>
                <div className={s.searchInputWrapper}>
                  <HiSearch className={s.searchIcon} />
                  <input type="text" placeholder="Search by city..." value={filters.city} onChange={(e)=> {
                    const updatedFilters = {
                      ...filters,
                      city: e.target.value,
                    };
                    setFilters(updatedFilters);
                    debouncedFetch(updatedFilters);
                  }}  className={s.searchInput}/>
                </div>
              </div>
              {/* Price Range */}
              <div className={s.filterSection}>
                <div className={s.priceHeader}>
                  <label className={s.filterLabel}>Price Range</label>
                  <span className={s.priceValue}>
                    {filters.maxPrice >= 10000000
                      ? `₹${(filters.maxPrice / 10000000).toFixed(2)} Cr`
                      : `₹${(filters.maxPrice / 100000).toFixed(1)} L`}
                  </span>
                </div>
                <input
                  type="range"
                  min="100000"
                  max="100000000"
                  step="500000"
                  value={filters.maxPrice}
                  onChange={handlePriceChange}
                  className={s.priceSlider}
                />
                <div className={s.priceLabels}>
                  <span>₹1L</span>
                  <span>₹10Cr</span>
                </div>
              </div>
              {/* Property Type */}
              <div className={s.filterSection}>
              <lable className={s.filterLabel}>Property Type</lable>
              <div className={s.checkboxGroup}>
                {propertyTypes.map((type) => (
                  <label key={type.value} className={s.checkboxLabel}>
                  <button type="checkbox" checked={filters.propertyType.includes(type.value)} onChange={() => handleCheckboxChange("propertyType",type.value)} />
                  {type.label}                    
                  </label>
                ))}
              </div>
              </div>
              {/* Bhk */}
              <div className={s.filterSection}>
              <label className={s.filterLabel}>Bhk (Bedroom)</label>
              <div className={s.bhkGroup}>
                {bhkOptions.map((option) => (
                  <button type="button" key={option} onClick={() => handleBhkSelect(option)} className={`${s.bhkButton} ${filters.bhk === option ? s.bhkButtonActive : s.bhkButtonInactive }`}>
                    {option}
                  </button>
                ))}
              </div>
              </div>
              <div className={s.filterSection}>
              <label className={s.filterLabel}>Furnishing</label>
              <div className={s.checkboxGroup}>
                {furnishingOptions.map((option) => (
              <label key={option.value} className={s.checkboxLabel}>
                <input type="checkbox" checked={filters.furnishing.includes(option.value)} onChange={() => handleCheckboxChange("furnishing", option.value)} />
                {option.label}
              </label>
                ))}
              </div>
              </div>
            </div>
        </aside>
        {/* main content */}
      <main className={s.mainContent}>
        <div className={s.contentHeader}>
          <div>
            <span className={s.resultCount}>
              Showing{" - "}
              <strong className={s.resultCountStrong}>
                {loading ? "..." :  properties.length} 
              </strong> {" "} Properties
            </span>
          </div>
          <div className={s.headerControls}>
          <div className={s.viewModeToggle}>
            <button onClick={() => setViewMode("grid")} className={`${s.viewModeButton} ${viewMode === "grid" ? s.viewModeActive : s.viewModeInactive}`}>
            <HiViewGrid size={20} className={s.viewModeIcon} />
            </button>
            <button onClick={() => setViewMode("list")} className={`${s.viewModeButton} ${viewMode === "list" ? s.viewModeActive : s.viewModeInactive}`}>
            <HiViewList size={20} className={s.viewModeIcon} />
            </button>
          </div>
          <div className={s.sortControl}>
            <span className={s.sortLabel}>Sort by:</span>
            <select value={filters.sort} onChange={handleSortChange} className={s.sortSelect}>
              <option value="latest">Latest</option>
              <option value="priceLowToHigh">Price: Low to High</option>
              <option value="priceHighToLow">Price: High to Low</option>
            </select>
          </div>
          </div>          
        </div>
        {/* properties */}
        {loading ? (
          <div className={s.skeletonGrid}>
            {[1,2,3,4,5,6].map((i) => (
              <div key={i} className={s.skeletonCard}></div>
            ))}
          </div>
        ) : error ? (
          <div className={s.errorContainer}>
            <HiX size={40} className={s.errorIcon}/>
            <h3 className={s.errorTitle}>{error}</h3>
            <button onClick={applyFilters} className={s.errorButton}>
              Try Again
            </button>
          </div>
        ) : properties.length === 0 ? (
          <div className={s.emptyContainer}>
            <div className={s.emptyIconWrapper}>
              <HiAdjustments size={32} className={s.emptyIcon} />
            </div>
            <h2 className={s.emptyTitle}>No Properties Found</h2>
            <p className={s.emptyText}>
              Try adjusting your filters or search criteria to find properties that match your preferences.
            </p>
            <button onClick={resetFilters} className={s.emptyButton}>
              Clear All
            </button>
          </div>
        ) : (
          <div className={`${s.propertyList} ${viewMode === 'grid' ? s.propertyListGrid : s.propertyListList}`}>
            {properties.filter((property) => property).map((property) => (
              <PropertyCard key={property._id} property={property} isWishlisted={wishlistedIds.includes(property._id)} onToggleWishlist={handleToggleWishlist} viewMode={viewMode}/>
            ))}
          </div>
        )}
      </main>
      </div>
    </div>
    {showMobileFilters && <div className={s.overlay} onClick={()=> setShowMobileFilters(false)}></div>}
    </div>
  )
}

export default Properties