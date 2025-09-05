import React, { useState } from "react";
import { IoFastFoodOutline } from "react-icons/io5";
import { Link } from "react-router-dom";
import { FiShoppingCart, FiLogIn } from "react-icons/fi";
import { FaUser } from "react-icons/fa";
import { motion } from "framer-motion";
import SearchBar from "./SearchBar";


const Header = ({ isAuthenticated = false }) => {
  const [searchResults, setSearchResults] = useState([]);

  const handleSearch = async (query) => {
    // Call backend API for AI search (to be implemented)
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      const data = await res.json();
      setSearchResults(data.results || []);
    } catch (err) {
      setSearchResults([]);
    }
  };

  return (
    <nav>
      <motion.div initial={{ x: "-100%" }} whileInView={{ x: 0 }}>
        <IoFastFoodOutline />
      </motion.div>

      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <SearchBar onSearch={handleSearch} />
        <Link to="/">Home</Link>
        <Link to="/contact">Contact</Link>
        <Link to="/about">About</Link>
        <Link to="/cart">
          <FiShoppingCart />
        </Link>
        <Link to={isAuthenticated ? "/me" : "/login"}>
          {isAuthenticated ? <FaUser /> : <FiLogIn />}
        </Link>
      </div>

      {/* Search results dropdown (simple) */}
      {searchResults.length > 0 && (
        <div style={{ position: "absolute", top: "60px", left: "50%", transform: "translateX(-50%)", background: "#fff", border: "1px solid #ccc", borderRadius: "4px", zIndex: 1000, minWidth: "250px", maxHeight: "300px", overflowY: "auto" }}>
          <ul style={{ listStyle: "none", margin: 0, padding: "0.5rem" }}>
            {searchResults.map((item, idx) => (
              <li key={idx} style={{ padding: "0.5rem 0", borderBottom: "1px solid #eee" }}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  );
};

export default Header;
