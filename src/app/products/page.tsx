"use client";

import React, { useState, useMemo, useEffect } from "react";
import { products as mockProducts, Product } from "@/lib/data";
import ProductCard from "@/components/ProductCard";
import { db } from "@/lib/firebase";
import { collection, getDocs, doc, writeBatch } from "firebase/firestore";

export default function ProductsPage() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("default");
  const [dbProducts, setDbProducts] = useState<Product[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // Load products from Firestore and seed if empty
  useEffect(() => {
    const loadAndSeedProducts = async () => {
      try {
        const productsRef = collection(db, "products");
        const querySnapshot = await getDocs(productsRef);
        
        if (querySnapshot.empty) {
          console.log("Firestore products collection is empty. Seeding mock products...");
          const batch = writeBatch(db);
          
          mockProducts.forEach((prod) => {
            const docRef = doc(db, "products", String(prod.id));
            batch.set(docRef, prod);
          });
          
          await batch.commit();
          setDbProducts(mockProducts);
        } else {
          const loadedProducts: Product[] = [];
          querySnapshot.forEach((doc) => {
            loadedProducts.push(doc.data() as Product);
          });
          // Sort by ID to keep the catalog consistent
          loadedProducts.sort((a, b) => a.id - b.id);
          setDbProducts(loadedProducts);
        }
      } catch (e) {
        console.error("Failed to load/seed products from Firestore:", e);
        // Fallback to local mock products on database error
        setDbProducts(mockProducts);
      } finally {
        setLoadingProducts(false);
      }
    };

    loadAndSeedProducts();
  }, []);

  // Get all unique categories dynamically
  const categories = useMemo(() => {
    const cats = new Set(dbProducts.map((p) => p.category));
    return ["All", ...Array.from(cats)];
  }, [dbProducts]);

  // Filter and sort products
  const filteredAndSortedProducts = useMemo(() => {
    let result = [...dbProducts];

    // Category Filter
    if (selectedCategory !== "All") {
      result = result.filter(
        (p) => p.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    // Search Query Filter
    if (search.trim()) {
      const query = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
      );
    }

    // Sorting
    if (sortBy === "price-asc") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [search, selectedCategory, sortBy, dbProducts]);

  if (loadingProducts) {
    return (
      <div className="container" style={{ textAlign: "center", padding: "6rem 2rem", minHeight: "100vh" }}>
        <h2 style={{ color: "var(--text-secondary)" }}>Syncing with quantum inventory...</h2>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: "3rem 2rem", minHeight: "100vh" }}>
      <div style={{ textAlign: "center", marginBottom: "3rem" }}>
        <h1
          className="gradient-text animate-fade-in"
          style={{ fontSize: "3.5rem", fontWeight: 800, marginBottom: "1rem" }}
        >
          FUTURE DROP CATALOG
        </h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "1.1rem" }}>
          Browse our futuristic selection of hardware, wearables, and devices.
        </p>
      </div>

      {/* Filter and Search controls bar */}
      <div
        className="glass"
        style={{
          padding: "1.5rem",
          borderRadius: "20px",
          display: "flex",
          flexWrap: "wrap",
          gap: "1.5rem",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "2.5rem",
          border: "1px solid rgba(255, 255, 255, 0.08)",
        }}
      >
        {/* Search Input */}
        <div style={{ flex: "1 1 300px", position: "relative" }}>
          <span
            style={{
              position: "absolute",
              left: "1rem",
              top: "50%",
              transform: "translateY(-50%)",
              color: "rgba(255, 255, 255, 0.4)",
              pointerEvents: "none",
            }}
          >
            🔍
          </span>
          <input
            type="text"
            placeholder="Search futuristic tech..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%",
              padding: "0.85rem 1rem 0.85rem 2.8rem",
              borderRadius: "12px",
              backgroundColor: "rgba(255, 255, 255, 0.03)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              color: "#fff",
              outline: "none",
              fontSize: "0.95rem",
            }}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              style={{
                position: "absolute",
                right: "1rem",
                top: "50%",
                transform: "translateY(-50%)",
                color: "rgba(255, 255, 255, 0.4)",
                cursor: "pointer",
                padding: "0.2rem",
              }}
            >
              ✕
            </button>
          )}
        </div>

        {/* Sort Select */}
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: 500 }}>
            Sort By:
          </span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              padding: "0.85rem 1.25rem",
              borderRadius: "12px",
              backgroundColor: "rgba(18, 18, 18, 0.8)",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              color: "#fff",
              outline: "none",
              cursor: "pointer",
              fontSize: "0.95rem",
            }}
          >
            <option value="default">Release Default</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Pills Row */}
      <div
        style={{
          display: "flex",
          gap: "0.75rem",
          overflowX: "auto",
          paddingBottom: "1.5rem",
          marginBottom: "2rem",
          scrollbarWidth: "none", // Firefox
          msOverflowStyle: "none", // IE
        }}
      >
        {categories.map((category) => {
          const isActive = selectedCategory.toLowerCase() === category.toLowerCase();
          return (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              style={{
                padding: "0.6rem 1.25rem",
                borderRadius: "100px",
                fontWeight: 600,
                fontSize: "0.9rem",
                whiteSpace: "nowrap",
                transition: "all 0.25s cubic-bezier(0.16, 1, 0.3, 1)",
                backgroundColor: isActive ? "var(--primary)" : "rgba(255, 255, 255, 0.04)",
                color: isActive ? "#fff" : "rgba(255, 255, 255, 0.7)",
                border: isActive ? "1px solid var(--primary)" : "1px solid rgba(255, 255, 255, 0.06)",
                boxShadow: isActive ? "var(--primary-glow)" : "none",
              }}
              onMouseEnter={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.08)";
                  e.currentTarget.style.color = "#fff";
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  e.currentTarget.style.backgroundColor = "rgba(255, 255, 255, 0.04)";
                  e.currentTarget.style.color = "rgba(255, 255, 255, 0.7)";
                }
              }}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          );
        })}
      </div>

      {/* Products Grid */}
      {filteredAndSortedProducts.length > 0 ? (
        <div className="product-grid" style={{ animation: "fadeIn 0.5s ease-out forwards" }}>
          {filteredAndSortedProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div
          className="glass animate-fade-in"
          style={{
            padding: "4rem 2rem",
            textAlign: "center",
            borderRadius: "24px",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            marginTop: "2rem",
          }}
        >
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🛸</div>
          <h3 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>No Drops Found</h3>
          <p style={{ color: "var(--text-secondary)", marginBottom: "1.5rem" }}>
            We couldn't find any devices matching "{search}" in category "{selectedCategory}".
          </p>
          <button
            onClick={() => {
              setSearch("");
              setSelectedCategory("All");
              setSortBy("default");
            }}
            className="btn-primary"
          >
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}
