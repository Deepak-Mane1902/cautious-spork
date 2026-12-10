
import {
    HiCurrencyDollar,
    HiHome,
    HiLightningBolt,
    HiLocationMarker,
    HiMail,
    HiOfficeBuilding,
    HiPhone,
    HiSearch,
    HiShieldCheck,
    HiVideoCamera
} from "react-icons/hi";

import { landingPageStyles as s } from "../../../public/assets/dummyStyles.js";

import Navbar from "../../components/common/Navbar.jsx";



import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";

import API_URL from "../../config.js";

import PropertyCard from "../../components/common/PropertyCard.jsx";

import {
    FaFacebookF,
    FaInstagram,
    FaLinkedinIn,
    FaTwitter
} from "react-icons/fa";

                                                                                                                                                                                                                                                                                            
const LandingPage = () => {
  const navigate = useNavigate();
  const {user, token } = useAuth();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] =useState("");
  const [propertyType, setPropertyType] =useState("Select Type");
  const [propertyCounts, setPropertyCounts] =useState({
    flat:0,
    villa:0,
    penthouse:0,
    commercial:0,
  });
  const [wishlistedIds, setWishlistedIds] = useState([]);


  // Fetch the current user's wishlist.
  const fetchWishlisted = useCallback(async () => {
    if (!token) {
      setWishlistedIds([]);
      return;
    }

    try {
      const res = await axios.get(`${API_URL}/api/wishlist`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      // Supports either a direct array response or { wishlist: [...] }.
      const wishlistItems = Array.isArray(res.data)
        ? res.data
        : Array.isArray(res.data?.wishlist)
          ? res.data.wishlist
          : [];

      const ids = wishlistItems
        .map((item) => item.property?._id ?? item.propertyId ?? item.property)
        .filter(Boolean)
        .map((id) => String(id));

      setWishlistedIds(ids);
    } catch (error) {
      console.error("Failed to fetch wishlist:", error.response?.data || error.message);
    }
  }, [token]);

  // Add or remove a property from the wishlist.
  const handleToggleWishlist = useCallback(async (propertyId) => {
    if (!token) {
      navigate("/login");
      return;
    }

    const id = String(propertyId);
    const isWishlisted = wishlistedIds.includes(id);
    const config = {
      headers: { Authorization: `Bearer ${token}` },
    };

    try {
      if (isWishlisted) {
        await axios.delete(`${API_URL}/api/wishlist/${id}`, config);
        setWishlistedIds((prev) => prev.filter((item) => item !== id));
      } else {
        // Axios POST signature: URL, request body, then config.
        await axios.post(`${API_URL}/api/wishlist/${id}`, {}, config);
        setWishlistedIds((prev) =>
          prev.includes(id) ? prev : [...prev, id]
        );
      }
    } catch (error) {
      console.error(
        "Failed to toggle wishlist:",
        error.response?.data || error.message
      );
    }
  }, [token, wishlistedIds, navigate]);

  // Fetch property counts for the category cards.
  const fetchCounts = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/api/property/counts`);

      if (res.data?.success && res.data?.counts) {
        setPropertyCounts((prev) => ({ ...prev, ...res.data.counts }));
      }
    } catch (error) {
      console.error(
        "Failed to fetch property counts:",
        error.response?.data || error.message
      );
    }
  }, []);

  // Fetch properties displayed in the featured collection.
  const fetchProperties = useCallback(async (search = "") => {
    try {
      setLoading(true);

      const res = await axios.get(
        `${API_URL}/api/property?city=${encodeURIComponent(search)}`
      );

      const propertyData = res.data?.properties ?? res.data;
      setProperties(Array.isArray(propertyData) ? propertyData : []);
      setError(null);
    } catch (error) {
      console.error(
        "Failed to fetch properties:",
        error.response?.data || error.message
      );
      setError(
        error.response?.data?.message || "Failed to load properties. Please try again."
      );
      setProperties([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load landing-page data and refresh the wishlist when auth changes.
  useEffect(() => {
    fetchProperties();
    fetchCounts();

    if (user && token) {
      fetchWishlisted();
    } else {
      setWishlistedIds([]);
    }
  }, [user, token, fetchProperties, fetchCounts, fetchWishlisted]);

  const  handleSearch   = (e)=>{
    e.preventDefault();
    const params = new URLSearchParams();
    if(searchTerm) params.append("city", searchTerm);
    if(propertyType !== "Select Type") params.append("type",propertyType);
    navigate(`/properties?${params.toString()}`);
  };

  const categories = [
    {
      name: "Modern Flats",
      count: propertyCounts.flat || 0,
      icon: <HiOfficeBuilding size={32} />,
      type: "flat",
    },
    {
      name: "Luxury Villas",
      count: propertyCounts.villa || 0,
      icon: <HiHome size={32} />,
      type: "villa",
    },
    {
      name: "Penthouse",
      count: propertyCounts.penthouse || 0,
      icon: <HiOfficeBuilding size={32} />,
      type: "penthouse",
    },
    {
      name: "Commercial",
      count: propertyCounts.commercial || 0,
      icon: <HiOfficeBuilding size={32} />,
      type: "commercial",
    },
  ];

  const features = [
    {
      title: "Verified Trust",
      desc: "Every listing is strictly audited for ownership, condition, and legality.",
      icon: <HiShieldCheck size={24} />,
    },
    {
      title: "Smart Search",
      desc: "Our AI-driven algorithms help you find the best matches based on preferences.",
      icon: <HiLightningBolt size={24} />,
    },
    {
      title: "Best Value",
      desc: "Direct-from-owner listings and zero-commission options to ensure competitive prices.",
      icon: <HiCurrencyDollar size={24} />,
    },
    {
      title: "Virtual Tours",
      desc: "High-definition 3D tours allow you to experience the property from home.",
      icon: <HiVideoCamera size={24} />,
    },
  ];



    return (
    <div className={s.bgMain}>
      <Navbar/>
      {/* hero Section */}
      <section className={s.heroSection}>
        <div className={s.heroContent}>
          <span className={s.badge}>
            Trusted by 20,000+ homeowners
          </span>
          <h1 className={s.heroTitle}>
            Find your <span className={s.textGradient}>Perfect</span> Next Chapter.
          </h1>
          <p className={s.heroSubtitle}>
            Experience the most advanced the estate search platform, Discover verified listings, connect with top agents, and find a place you'll love.
          </p>


<form
    onSubmit={handleSearch}
    className="mt-8 w-full max-w-[680px] grid grid-cols-2 gap-3 items-stretch"
>
    {/* Location */}
    <div className="flex items-center gap-3 min-w-0 bg-white rounded-2xl px-4 py-5 shadow-lg border border-gray-100">
        <HiLocationMarker
            size={24}
            className="text-teal-600 shrink-0"
        />

        <div className="flex flex-col min-w-0 flex-1">
            <label className="text-[11px] font-extrabold uppercase tracking-wider text-gray-900 mb-1">
                Location
            </label>

            <input
                type="text"
                placeholder="Where are you looking?"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full min-w-0 outline-none border-none bg-transparent text-sm text-gray-800 placeholder:text-gray-400"
            />
        </div>
    </div>

    {/* Property Type */}
    <div className="flex items-center gap-3 min-w-0 bg-white rounded-2xl px-4 py-5 shadow-lg border border-gray-100">
        <HiHome
            size={24}
            className="text-teal-600 shrink-0"
        />

        <div className="flex flex-col min-w-0 flex-1">
            <label className="text-[11px] font-extrabold uppercase tracking-wider text-gray-900 mb-1">
                Property Type
            </label>

            <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="w-full min-w-0 outline-none border-none bg-transparent text-sm text-gray-700 cursor-pointer"
            >
                <option value="Select Type">Select Type</option>
                <option value="flat">Flat/Apartment</option>
                <option value="villa">Villa/House</option>
                <option value="penthouse">Penthouse</option>
                <option value="commercial">Commercial</option>
            </select>
        </div>
    </div>

    {/* Search Button */}
    <button
        type="submit"
        className="col-span-2 w-full flex items-center justify-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-all duration-300 hover:-translate-y-1"
    >
        <HiSearch size={21} />
        Search Properties
    </button>
</form>


          {/* stats */}
          <div className={s.statsContainer}>
            <div className={s.statItemFlex}>
              <h3 className={s.statNumber}>12+</h3>
              <p className={s.statLabel}>Ready Properties</p>
            </div>
            <div className={s.statItemBorder}>
              <h3 className={s.statNumber}>500+</h3>
              <p className={s.statLabel}>Agent Network</p>
            </div>
            <div className={s.statItemBorder}>
              <h3 className={s.statNumber}>4.9/5</h3>
              <p className={s.statLabel}>User Rating</p>
            </div>
          </div>
        </div>

        {/* Hero image */}
        <div className={s.heroImageContainer}>
          <div className={s.imageWrapper}>
            <img src="/bannerimage.png" alt="Real estate property" className={s.heroImage} />

            <div className={s.verifiedBadge}>
              <div className={s.badgeIconWrapper}>
                <HiShieldCheck size={24} className="text-primary"/>
              </div>
              <div>
                <h4 className={s.badgeText}>Verified Listing</h4>
                <p className={s.badgeText}>Inspected by our professional team</p>
              </div>
              <span className={s.preApproved}>
                pre-Approved
              </span>
            </div>
          </div>
        </div>

      </section>
      {/* Category Section */}
      <section className={s.categorySection}>
        <div className={s.container}>
          <div className={s.categoryHeader}>
            <div className={s.categoryHeaderText}>
              <h2 className={s.categoryTitle}>Browse by Category</h2>
              <p className={s.categoryDesc}>
                Explore curated collection of properties tailored to your specific lifestyle and needs.
              </p>
            </div>
          </div>
          <div className={s.categoryGrid}>
            {categories.map((cat,idx ) =>(
              <div
              key={idx}
              className={s.categoryCard}
              onClick={()=> navigate(`/properties?type=${cat.type}`)}
              >
                <div className={s.categoryIconWrapper}>
                  {cat.icon}
                </div>
                <h3 className={s.categoryName}>{cat.name}</h3>
                <p className={s.categoryCount}>{cat.count.toLocaleString()} Properties</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* Feature Section */}
       <section className={s.featuredSection}>
        <div className={s.featuresContainer}>
          <div className={s.featuresList}>
            {features.map((f,idx) => (
              <div 
              key={idx}
              className={s.featureCard}
              style={{animationDelay:`${idx * 0.1}s`}}
              >
                <div className={s.featureIconWrapper}>{f.icon}</div>
                <h3 className={s.featureTitle}>{f.title}</h3>
                <h3 className={s.featureDesc}>{f.desc}</h3>
              </div>
            ))}
          </div>
          <div className={s.featuresContent}>
            <h2 className={s.featuresHeading}>
              Why RealEstate <br/> is the <span className={s.textGradient}>Preferred Choice</span>
            </h2>
            <p className={s.featuresSubtext}>
              We've  reinvented the property search experience from the ground up. By focusing on transparency, technological precision, and user-centric design, we help you find not just a house, but a home. 
            </p>
            <ul className={s.featuresListItems}>
              {[
                "Direct connection with certified agents",
                "Real-time market valuation data",
                "Secure document management system",
                "24/7 Premium customer support",
              ].map((item, idx) => (
                <li key={idx} className={s.listItem}>
                  <HiLightningBolt className="text-primary" />{item}
                </li>
              ))}
            </ul>
            <a href="#process" className={s.learnMoreLink}>
              Learn more about our process &rarr;
            </a>
          </div>
        </div>
       </section>
      {/* How its Work */}
       <section id="process" className={s.processSection}>
        <div className={s.container}>
          <div className={s.processHeader}>
            <span className={s.processBadge}>
              How It Works 
            </span>
            <h2 className={s.processTitle}>
              Our Seamless <span className={s.textGradient}>Process</span>
            </h2>
            <p className={s.processSubtitle}>
              We've simplified the journey of finding your dream home into three clear, stress-free steps.
            </p>
          </div>
          <div className={s.processGrid}>
                        {[
              {
                step: "01",
                title: "Smart Search",
                desc: "Leverage our AI-driven Smart Search algorithms to find the best property matches tailored to your specific preferences.",
                icon: <HiLightningBolt size={32} />,
              },
              {
                step: "02",
                title: "Virtual Tours",
                desc: "Experience your future home from anywhere with our high-definition 3D virtual tours and immersive walkthroughs.",
                icon: <HiVideoCamera size={32} />,
              },
              {
                step: "03",
                title: "Verified Trust",
                desc: "Every listing is strictly audited for ownership and condition, ensuring your peace of mind and a secure transaction.",
                icon: <HiShieldCheck size={32} />,
              },
            ].map((p, idx) => (
              <div key={idx} className={s.processCard}>
                <div className={s.stepNumber}>{p.step}</div>
                <div className={s.processIconWrapper}>{p.icon}</div>
                <div className={s.processCardTitle}>{p.title}</div>
                <div className={s.processCardDesc}>{p.desc}</div>
              </div>
            ))} 
          </div>
        </div>
       </section>
      {/* Featured Collection */}
      <section className={s.featuresSection}>
          <div className={s.container}>

              <div className={s.featuredHeader}>
                  <span className={s.featuredBadge}>
                      Handpicked For You
                  </span>

                  <h2 className={s.featureTitle}>
                      Featured Collections
                  </h2>

                  <p className={s.featuredSubtitle}>
                      Discover high-value properties curated by our experts
                      for their exceptional design, location and investment potential.
                  </p>
              </div>

              {loading ? (
                  <div className={s.loadingContainer}>
                      <div className={s.loader}></div>
                  </div>
              ) : error ? (
                  <div className="text-center py-10 text-red-500">
                      {error}
                  </div>
              ) : properties.length > 0 ? (

                  <div className={s.propertiesGrid}>

                      {properties
                          .filter(Boolean)
                          .sort(
                              (a, b) =>
                                  new Date(b.createdAt || 0) -
                                  new Date(a.createdAt || 0)
                          )
                          .slice(0, 6)
                          .map((property) => (
                              <PropertyCard
                                  key={property._id}
                                  property={property}
                                  isWishlisted={wishlistedIds.includes(
                                      String(property._id)
                                  )}
                                  onToggleWishlist={handleToggleWishlist}
                              />
                          ))}

                  </div>

              ) : (
                  <div className="text-center py-12">
                      <h3 className="text-xl font-semibold text-gray-800">
                          No Properties Available
                      </h3>
                      <p className="text-gray-500 mt-2">
                          Please check back later.
                      </p>
                  </div>
              )}

                <div className={s.discoverButtonContainer}>
                  <button onClick={()=> navigate("/properties")} 
                  className={s.discoverButton}
                  >
                    Discover More Properties
                  </button>
                </div>

          </div>
      </section>
      {/* footer Section */}
      <footer className={s.footer}>
        <div className={s.container}>
          <div className={s.footerMainGrid}>
          <div className={s.footerBrand}>
            <div className={s.brandLogo}>
              <div className={s.brandIcon}>RE</div>
              RealEsate
            </div>
            <p className={s.brandDesc}>
              The most trusted platform for buying selling, and renting premium real estate globally. we make property hunting seamless.  
            </p>
            <div className={s.socialIcons}>
              
                  {[FaFacebookF, FaTwitter, FaInstagram, FaLinkedinIn].map(
                  (Icon, idx) => (
                 <a href="#" key={idx} className={s.socialIcon}>
                  <Icon size={16}/>
                 </a>
                  ),
                )}
            </div>
          </div>
          {/* Column 2: Quick Links */}
            <div>
              <h4 className={s.footerHeading}>Company</h4>
              <ul className={s.footerLinks}>
                <li>
                  <a href="/" className={s.footerLink}>
                    Home
                  </a>
                </li>
                <li>
                  <a href="/properties" className={s.footerLink}>
                    Property
                  </a>
                </li>
                <li>
                  <a href="/wishlist" className={s.footerLink}>
                    Wishlist
                  </a>
                </li>
                <li>
                  <a href="/contact" className={s.footerLink}>
                    Contact
                  </a>
                </li>
              </ul>
            </div>

            {/* Column 3: Contact Info */}
            <div>
              <h4 className={s.footerHeading}>Support</h4>
              <ul className={s.footerLinks}>
                <li className={s.contactInfo}>
                  <HiMail  className="text-primary text-xl" />{" "}
                  contact@reestate.com
                </li>
                <li className={s.contactInfo}>
                  <HiPhone className="text-primary text-xl" /> +91 1234567890
                </li>
                <li className={s.contactInfoStart}>
                  <HiLocationMarker
                    className={`text-primary ${s.contactIcon}`}
                  />
                  123 Business Hub, India
                </li>
              </ul>
            </div>
            {/* Column 4 */}
            <div>
              <h4 className={s.footerHeading}>Newsletter</h4>
              <p className={s.newsletterDesc}>
                Subscribe to get the latest listings and market insights directly in your inbox.
              </p>
              <div className={s.newsletterInputWrapper}>
                <input type="email" placeholder="Enter your email"  className={s.newsletterInput}/>
                <button className={s.newsletterButton}>Join Now</button>
              </div>
            </div>
          </div>  
          {/* Bottom bar */}
          <div className={s.bottomBar}>
            <div className={s.bottomBarFlex}>
              <p>
                &copy; {new Date().getFullYear()} RealEstate. All rights reserved.
              </p>
              <div className={s.footerLegalLinks}>
                <a href="#" className={s.footerLink}>
                  Privacy Policy
                </a>
                <a href="#" className={s.footerLink}>
                  Terms Of Service
                </a>
                <a href="#" className={s.footerLink}>
                  Cookies Settings
                </a>
              </div>
            </div>
            <div className={s.designCredit}>
              <img src="/hexagonlogo1.png" alt="RealEstate logo" className={s.designLogo} />
              <span className="text-text-muted">Designed by</span>
              <a href="https://deepak-mane.vercel.app" target='_blank' rel='noopener noreferrer' className={s.designLink}>Deepak_Mane</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )

}

export default LandingPage