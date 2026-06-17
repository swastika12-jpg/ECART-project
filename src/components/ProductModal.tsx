"use client";

import React, { useState, useMemo } from "react";
import { Product } from "@/lib/data";
import { useCart } from "@/context/CartContext";
import { useToast } from "@/context/ToastContext";

interface ProductModalProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ProductModal({ product, isOpen, onClose }: ProductModalProps) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [quantity, setQuantity] = useState(1);

  // Generate dynamic technical specifications based on category/name
  const specs = useMemo(() => {
    if (!product) return [];
    switch (product.category) {
      case "Audio":
        return [
          { name: "Frequency Response", value: "20Hz - 20kHz" },
          { name: "Driver Size", value: "40mm Dynamic" },
          { name: "Battery Life", value: "Up to 40 Hours" },
          { name: "Connectivity", value: "Bluetooth 5.3 & AUX" },
        ];
      case "Wearables":
        if (product.name.includes("Glasses")) {
          return [
            { name: "Display Type", value: "Dual 4K Micro-OLED" },
            { name: "Refresh Rate", value: "90Hz / 96Hz / 100Hz" },
            { name: "Tracking", value: "Eye, Hand, and Voice tracking" },
            { name: "Field of View", value: "120 Degrees" },
          ];
        }
        return [
          { name: "Display", value: "1.8\" Holographic Micro-LED" },
          { name: "Waterproof Rating", value: "IP68 (up to 50m)" },
          { name: "Sensors", value: "Heart Rate, SpO2, Accelerometer" },
          { name: "Battery Life", value: "Up to 7 Days" },
        ];
      case "Peripherals":
        return [
          { name: "Switch Type", value: "Custom Linear Red Switches" },
          { name: "Form Factor", value: "Compact 60% Layout" },
          { name: "Polling Rate", value: "1000Hz Ultra-fast" },
          { name: "Backlight", value: "Customizable Neon RGB" },
        ];
      case "Drones":
        return [
          { name: "Max Flight Time", value: "45 Minutes" },
          { name: "Transmission Range", value: "10 Kilometers" },
          { name: "Camera Quality", value: "8K Ultra HDR at 60fps" },
          { name: "Obstacle Avoidance", value: "360° AI Smart Detection" },
        ];
      case "Furniture":
        return [
          { name: "Material Type", value: "Breathable Mesh & Vegan Leather" },
          { name: "Adjustability", value: "4D Armrests & 135° Recline" },
          { name: "Gas Lift Class", value: "SGS Class 4 Heavy Duty" },
          { name: "Max Load Capacity", value: "150 kg (330 lbs)" },
        ];
      case "device":
      case "system":
        if (product.name.includes("Macbook")) {
          return [
            { name: "Processor", value: "Apple M4 Max Chip" },
            { name: "Unified Memory", value: "64GB Unified RAM" },
            { name: "SSD Capacity", value: "2TB Ultra-fast NVMe" },
            { name: "Display Panel", value: "16.2\" Liquid Retina XDR" },
          ];
        }
        if (product.name.includes("iPhone")) {
          return [
            { name: "Display", value: "6.9\" Super Retina XDR OLED" },
            { name: "Camera Array", value: "108MP Quad-lens Fusion Camera" },
            { name: "Chipset", value: "A19 Pro Neural Core" },
            { name: "Internal Storage", value: "1TB Super-speed Flash" },
          ];
        }
        return [
          { name: "Processor", value: "Intel Core i9 16-Core" },
          { name: "Dedicated GPU", value: "NVIDIA GeForce RTX 4080" },
          { name: "System Memory", value: "32GB High-speed DDR5" },
          { name: "Storage Drive", value: "1TB Gen4 PCIe SSD" },
        ];
      default:
        return [
          { name: "Category Type", value: product.category },
          { name: "Build Grade", value: "Premium Futuristic Grade" },
          { name: "Quality Certification", value: "Swastikaa Labs Approved" },
        ];
    }
  }, [product]);

  if (!isOpen || !product) return null;

  const handleAddToCart = () => {
    // Add multiple quantities to cart
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    showToast(`Added ${quantity}x ${product.name} to cart.`, "success");
    setQuantity(1); // Reset quantity
    onClose();
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor: "rgba(0, 0, 0, 0.8)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 2000,
        animation: "fadeIn 0.25s ease-out forwards",
      }}
      onClick={onClose}
    >
      <div
        className="glass"
        style={{
          width: "90%",
          maxWidth: "750px",
          borderRadius: "28px",
          overflow: "hidden",
          position: "relative",
          boxShadow: "0 25px 60px rgba(0, 0, 0, 0.7)",
          animation: "scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
          border: "1px solid rgba(255, 255, 255, 0.12)",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{
            position: "absolute",
            top: "1.25rem",
            right: "1.25rem",
            color: "rgba(255, 255, 255, 0.6)",
            fontSize: "1.4rem",
            zIndex: 10,
            background: "rgba(0, 0, 0, 0.4)",
            border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "50%",
            width: "36px",
            height: "36px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "#fff";
            e.currentTarget.style.backgroundColor = "rgba(0, 0, 0, 0.6)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "rgba(255, 255, 255, 0.6)";
            e.currentTarget.style.backgroundColor = "rgba(0, 0, 0, 0.4)";
          }}
        >
          ✕
        </button>

        {/* Product Image Section */}
        <div style={{ position: "relative", height: "100%", minHeight: "320px", overflow: "hidden" }}>
          <img
            src={product.image}
            alt={product.name}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: "1.25rem",
              left: "1.25rem",
              padding: "0.4rem 1rem",
              borderRadius: "100px",
              fontSize: "0.8rem",
              fontWeight: 700,
              backgroundColor: "rgba(109, 40, 217, 0.8)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.2)",
              backdropFilter: "blur(4px)",
              textTransform: "uppercase",
            }}
          >
            {product.category}
          </div>
        </div>

        {/* Product Content Details */}
        <div
          style={{
            padding: "2.5rem",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            maxHeight: "600px",
            overflowY: "auto",
            backgroundColor: "rgba(18, 18, 18, 0.4)",
          }}
        >
          <div>
            <h2 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "0.5rem" }}>
              {product.name}
            </h2>
            <div style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--secondary)", marginBottom: "1.25rem" }}>
              ${product.price}
            </div>

            <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", lineHeight: 1.6, marginBottom: "2rem" }}>
              {product.description}
            </p>

            {/* Specifications Table */}
            <div style={{ marginBottom: "2rem" }}>
              <h3 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: "0.75rem", borderBottom: "1px solid rgba(255,255,255,0.1)", paddingBottom: "0.5rem" }}>
                Tech Specs
              </h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
                {specs.map((spec) => (
                  <div key={spec.name} style={{ display: "flex", justifyContent: "space-between", fontSize: "0.88rem" }}>
                    <span style={{ color: "var(--text-muted)", fontWeight: 500 }}>{spec.name}</span>
                    <span style={{ color: "#fff", fontWeight: 600 }}>{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Action Row */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1.5rem" }}>
              <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)", fontWeight: 500 }}>
                Quantity:
              </span>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  backgroundColor: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: "10px",
                  padding: "4px",
                }}
              >
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  style={{
                    color: "#fff",
                    fontWeight: "bold",
                    fontSize: "1.1rem",
                    width: "32px",
                    height: "32px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  -
                </button>
                <span style={{ width: "36px", textAlign: "center", fontWeight: 700, fontSize: "0.95rem" }}>
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity((q) => q + 1)}
                  style={{
                    color: "#fff",
                    fontWeight: "bold",
                    fontSize: "1.1rem",
                    width: "32px",
                    height: "32px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                  }}
                >
                  +
                </button>
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              className="btn-primary"
              style={{
                width: "100%",
                padding: "1rem",
                borderRadius: "14px",
                fontWeight: 700,
                fontSize: "1rem",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "0.5rem",
              }}
            >
              Add To Cart
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
