
import { useState } from "react";
import { Link } from "react-router-dom";

import {
    FiHome,
    FiMenu,
    FiX,
    FiLogOut,
    FiGrid,
    FiHeart,
    FiMessageCircle,
    FiMail,
    FiSearch,
} from "react-icons/fi";

import { navbarStyles as s } from "../../../public/assets/dummyStyles.js";
import Logo from "./Logo.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);

    const { user, logout } = useAuth();

    // Toggle mobile menu
    const toggleMenu = () => {
        setIsOpen((prev) => !prev);
    };

    // Close mobile menu
    const closeMenu = () => {
        setIsOpen(false);
    };

    // Logout handler
    const handleLogout = () => {
        closeMenu();
        logout();
    };

    // Navigation links
    const navlinks = (
        <>
            {/* Guest and non-buyer navigation */}
            {(!user || user.role !== "buyer") && (
                <Link
                    to="/properties"
                    className={s.navLink}
                    onClick={closeMenu}
                >
                    <span>Browse Properties</span>
                </Link>
            )}

            {/* Buyer navigation */}
            {user?.role === "buyer" && (
                <>
                    <Link
                        to="/"
                        className={s.navLink}
                        onClick={closeMenu}
                    >
                        <FiHome size={18} />
                        <span>Home</span>
                    </Link>

                    <Link
                        to="/properties"
                        className={s.navLink}
                        onClick={closeMenu}
                    >
                        <FiSearch size={18} />
                        <span>Properties</span>
                    </Link>

                    <Link
                        to="/wishlist"
                        className={s.navLink}
                        onClick={closeMenu}
                    >
                        <FiHeart size={18} />
                        <span>Wishlist</span>
                    </Link>

                    <Link
                        to="/chat-messages"
                        className={s.navLink}
                        onClick={closeMenu}
                    >
                        <FiMessageCircle size={18} />
                        <span>Messages</span>
                    </Link>

                    <Link
                        to="/contact"
                        className={s.navLink}
                        onClick={closeMenu}
                    >
                        <FiMail size={18} />
                        <span>Contact Us</span>
                    </Link>
                </>
            )}

            {/* Guest navigation */}
            {!user && (
                <>
                    <Link
                        to="/login"
                        className={s.navLink}
                        onClick={closeMenu}
                    >
                        Login
                    </Link>

                    <Link
                        to="/register"
                        className={s.navLink}
                        onClick={closeMenu}
                    >
                        Register
                    </Link>
                </>
            )}

            {/* Seller navigation */}
            {user?.role === "seller" && (
                <Link
                    to="/dashboard"
                    className={s.navLink}
                    onClick={closeMenu}
                >
                    <FiGrid size={18} />
                    <span>Dashboard</span>
                </Link>
            )}

            {/* Admin navigation */}
            {user?.role === "admin" && (
                <Link
                    to="/admin-dashboard"
                    className={s.navLink}
                    onClick={closeMenu}
                >
                    <FiGrid size={18} />
                    <span>Admin Panel</span>
                </Link>
            )}

            {/* Logout */}
            {user && (
                <button
                    type="button"
                    className={s.navLink}
                    onClick={handleLogout}
                >
                    <FiLogOut size={18} />
                    <span>Logout</span>
                </button>
            )}
        </>
    );

    return (
        <nav className={s.nav}>
            <div className={s.container}>

                <div className={s.grid}>

                    {/* Logo */}
                    <div className="justify-self-start">
                        <Logo />
                    </div>

                    {/* Desktop navigation */}
                    <div className={s.desktopMenu}>
                        {navlinks}
                    </div>

                    {/* right side */}
                    <div className={s.rightSection}>
                         {user ?  (
                              <div className={s.userSection}>
                                   <Link to='/profile' className="flex items-center">
                                   <img 
                                                         src={
                        user.profilePic ||
                        `https://ui-avatars.com/api/?name=${user.name}&background=0d6e59&color=fff`
                      }
                      alt="Profile"
                      className={s.avatar} />
                                   </Link>
                              <button onClick={logout} className={s.logoutButton}>
                                   Logout
                              </button>
                              </div>
                         ): null }

                    </div>

                    {/* Mobile menu toggle */}
                    <button
                        type="button"
                        onClick={toggleMenu}
                        className="md:hidden justify-self-end p-2 text-gray-800 "
                        aria-label={isOpen ? "Close menu" : "Open menu"}
                        aria-expanded={isOpen}
                    >
                        {isOpen ? (
                            <FiX size={26} />
                        ) : (
                            <FiMenu size={26} />
                        )}
                    </button>
                </div>
                {/* Mobile navigation */}
                {isOpen && (
                    <div className="md:hidden flex flex-col gap-4 py-5 border-t border-gray-200">
                        {navlinks}
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
