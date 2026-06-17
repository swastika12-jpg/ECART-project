"use client";

import React, { useState, useEffect } from "react";
import { products as mockProducts, Product } from "@/lib/data";
import ProductCard from "@/components/ProductCard";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import Link from "next/link";

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const productsRef = collection(db, "products");
        const querySnapshot = await getDocs(productsRef);
        
        if (querySnapshot.empty) {
          // If Firestore is empty, fallback to mock products immediately
          setFeaturedProducts(mockProducts);
        } else {
          const loadedProducts: Product[] = [];
          querySnapshot.forEach((doc) => {
            loadedProducts.push(doc.data() as Product);
          });
          // Sort products by ID
          loadedProducts.sort((a, b) => a.id - b.id);
          setFeaturedProducts(loadedProducts);
        }
      } catch (e) {
        console.error("Failed to load products for homepage:", e);
        setFeaturedProducts(mockProducts);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="container">
      <section style={{
        padding: '6rem 0',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '2rem'
      }}>
        <h1 className="gradient-text animate-fade-in" style={{ fontSize: '4rem', fontWeight: 800, lineHeight: 1.1 }}>
          SWASTUU WELCOME<br />YOU ALL
        </h1>
        <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', maxWidth: '600px' }} className="animate-fade-in">
          Experience the next generation of e-commerce. It is a place where you can find the best products at the best prices. you can shop from the comfort of your home.
        </p>
        <Link href="/products" className="btn-primary" style={{ padding: '1rem 2.5rem', fontSize: '1.1rem', textDecoration: 'none' }}>
          Shop Collection
        </Link>
      </section>

      <section style={{ paddingBottom: '4rem' }}>
        <h2 style={{ fontSize: '2rem', marginBottom: '2rem' }}>Featured Drops</h2>
        {loading ? (
          <div style={{ textAlign: "center", padding: "3rem" }}>
            <p style={{ color: "var(--text-secondary)" }}>Loading featured inventory...</p>
          </div>
        ) : (
          <div className="product-grid">
            {featuredProducts.map(product => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
