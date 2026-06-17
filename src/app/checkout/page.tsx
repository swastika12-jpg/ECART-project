"use client";

import React, { useState, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { collection, addDoc } from "firebase/firestore";

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart();
  const { user, loading, openAuthModal } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  // Multi-step state: 1 = Shipping, 2 = Payment, 3 = Confirmation
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);

  // Form states - Shipping
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("India");

  // Form states - Payment
  const [cardNumber, setCardNumber] = useState("");
  const [cardName, setCardName] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [isCardFlipped, setIsCardFlipped] = useState(false);

  // Generated Order Details
  const [orderId, setOrderId] = useState("");
  const [orderDate, setOrderDate] = useState("");

  // Redirect if user not logged in
  useEffect(() => {
    if (!loading && !user) {
      showToast("Please log in to proceed with checkout.", "info");
      openAuthModal();
      router.push("/cart");
    }
  }, [user, loading]);

  // Set default shipping name to user name
  useEffect(() => {
    if (user && !name) {
      setName(user.name);
      setCardName(user.name.toUpperCase());
    }
  }, [user]);

  if (loading) {
    return (
      <div className="container" style={{ textAlign: "center", padding: "6rem 2rem" }}>
        <h2>Verifying session...</h2>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  // Handle Shipping Continue
  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !address || !city || !postalCode || !country) {
      showToast("Please enter all shipping details.", "error");
      return;
    }
    setStep(2);
  };

  // Handle Payment formatting
  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    // Format card number with spaces every 4 digits
    const formatted = value.match(/.{1,4}/g)?.join(" ") || "";
    setCardNumber(formatted.substring(0, 19));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    if (value.length <= 2) {
      setExpiry(value);
    } else {
      setExpiry(`${value.slice(0, 2)}/${value.slice(2, 4)}`);
    }
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, "");
    setCvv(value.substring(0, 4));
  };

  // Detect Card Brand
  const getCardBrand = () => {
    if (cardNumber.startsWith("4")) return "Visa";
    if (cardNumber.startsWith("5")) return "MasterCard";
    return "Credit Card";
  };

  // Handle Final Payment Submission
  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cardNumber.replace(/\s/g, "").length < 16) {
      showToast("Please enter a valid 16-digit card number.", "error");
      return;
    }
    if (!expiry || expiry.length < 5) {
      showToast("Please enter a valid expiry date (MM/YY).", "error");
      return;
    }
    if (cvv.length < 3) {
      showToast("Please enter a valid CVV code.", "error");
      return;
    }

    setIsProcessing(true);

    try {
      const generatedId = `SW-${Math.floor(10000 + Math.random() * 90000)}-DR`;
      const today = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      const newOrder = {
        id: generatedId,
        date: today,
        timestamp: Date.now(),
        userEmail: user.email,
        items: items.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
          description: item.description,
          category: item.category
        })),
        total,
        status: "Processing",
        shippingDetails: { name, address, city, postalCode, country },
        paymentMethod: `${getCardBrand()} ending in ${cardNumber.slice(-4)}`,
      };

      // Save order to Firestore
      const ordersRef = collection(db, "orders");
      await addDoc(ordersRef, newOrder);

      setOrderId(generatedId);
      setOrderDate(today);

      // Clear Cart
      clearCart();
      showToast("Order placed successfully!", "success");
      setStep(3);
    } catch (err: any) {
      console.error("Error saving order to Firestore:", err);
      showToast("Failed to save order to Firestore. Please try again.", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="container" style={{ padding: "3rem 2rem", minHeight: "100vh" }}>
      {/* Loading Overlay */}
      {isProcessing && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0, 0, 0, 0.85)",
            backdropFilter: "blur(8px)",
            zIndex: 9999,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "1.5rem",
          }}
        >
          <div
            style={{
              width: "50px",
              height: "50px",
              border: "5px solid rgba(255, 255, 255, 0.1)",
              borderTop: "5px solid var(--primary)",
              borderRadius: "50%",
              animation: "spin 1s linear infinite",
            }}
          />
          <h2 style={{ color: "#fff", fontWeight: 700 }}>Authorizing Payment Drops...</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem" }}>
            Securing quantum transactions with high fidelity.
          </p>
          <style jsx global>{`
            @keyframes spin {
              0% { transform: rotate(0deg); }
              100% { transform: rotate(360deg); }
            }
          `}</style>
        </div>
      )}

      {/* Checkout Steps Header */}
      {step < 3 && (
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "1rem",
            marginBottom: "3rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                backgroundColor: step >= 1 ? "var(--primary)" : "rgba(255,255,255,0.05)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: "0.85rem",
                color: "#fff",
                boxShadow: step >= 1 ? "var(--primary-glow)" : "none",
              }}
            >
              1
            </span>
            <span
              style={{
                fontWeight: 600,
                color: step === 1 ? "#fff" : "var(--text-secondary)",
                fontSize: "0.95rem",
              }}
            >
              Shipping Info
            </span>
          </div>

          <div
            style={{
              width: "50px",
              height: "1px",
              backgroundColor: "rgba(255,255,255,0.1)",
            }}
          />

          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <span
              style={{
                width: "28px",
                height: "28px",
                borderRadius: "50%",
                backgroundColor: step >= 2 ? "var(--primary)" : "rgba(255,255,255,0.05)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: "0.85rem",
                color: "#fff",
                boxShadow: step >= 2 ? "var(--primary-glow)" : "none",
              }}
            >
              2
            </span>
            <span
              style={{
                fontWeight: 600,
                color: step === 2 ? "#fff" : "var(--text-secondary)",
                fontSize: "0.95rem",
              }}
            >
              Secure Payment
            </span>
          </div>
        </div>
      )}

      {/* Step 1: Shipping Address Form */}
      {step === 1 && (
        <div style={{ maxWidth: "600px", margin: "0 auto" }}>
          <div className="glass" style={{ padding: "2.5rem", borderRadius: "24px", border: "1px solid rgba(255, 255, 255, 0.08)" }}>
            <h2 className="gradient-text" style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "1.5rem" }}>
              Secure Delivery Drops
            </h2>
            <form onSubmit={handleShippingSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>Recipient Name</label>
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  style={{
                    padding: "0.85rem 1rem",
                    borderRadius: "12px",
                    backgroundColor: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    color: "#fff",
                    outline: "none",
                  }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>Street Address</label>
                <input
                  type="text"
                  placeholder="Apartment, suite, unit, building, floor, street"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  style={{
                    padding: "0.85rem 1rem",
                    borderRadius: "12px",
                    backgroundColor: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    color: "#fff",
                    outline: "none",
                  }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>City</label>
                  <input
                    type="text"
                    placeholder="New Delhi"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    required
                    style={{
                      padding: "0.85rem 1rem",
                      borderRadius: "12px",
                      backgroundColor: "rgba(255, 255, 255, 0.03)",
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                      color: "#fff",
                      outline: "none",
                    }}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>Postal Code</label>
                  <input
                    type="text"
                    placeholder="110001"
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    required
                    style={{
                      padding: "0.85rem 1rem",
                      borderRadius: "12px",
                      backgroundColor: "rgba(255, 255, 255, 0.03)",
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                      color: "#fff",
                      outline: "none",
                    }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>Country</label>
                <input
                  type="text"
                  placeholder="India"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  required
                  style={{
                    padding: "0.85rem 1rem",
                    borderRadius: "12px",
                    backgroundColor: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    color: "#fff",
                    outline: "none",
                  }}
                />
              </div>

              <button
                type="submit"
                className="btn-primary"
                style={{
                  width: "100%",
                  padding: "1rem",
                  borderRadius: "14px",
                  fontWeight: 700,
                  fontSize: "1rem",
                  marginTop: "1rem",
                  cursor: "pointer",
                }}
              >
                Continue to Payment
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Step 2: Payment Form & 3D Interactive Card Flip */}
      {step === 2 && (
        <div style={{ maxWidth: "600px", margin: "0 auto" }}>
          {/* Animated Credit Card Container */}
          <div
            style={{
              perspective: "1000px",
              width: "100%",
              height: "220px",
              marginBottom: "2.5rem",
              position: "relative",
            }}
          >
            <div
              style={{
                width: "100%",
                height: "100%",
                position: "absolute",
                transformStyle: "preserve-3d",
                transition: "transform 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
                transform: isCardFlipped ? "rotateY(180deg)" : "none",
              }}
            >
              {/* Card Front */}
              <div
                className="glass"
                style={{
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  borderRadius: "20px",
                  padding: "2rem",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  background: "linear-gradient(135deg, rgba(109, 40, 217, 0.3) 0%, rgba(14, 165, 233, 0.3) 100%)",
                  boxShadow: "0 15px 35px rgba(0, 0, 0, 0.4), var(--primary-glow)",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ fontSize: "1.8rem" }}>💳</div>
                  <span style={{ fontSize: "1.1rem", fontWeight: 800, letterSpacing: "1px", color: "#fff" }}>
                    {getCardBrand().toUpperCase()}
                  </span>
                </div>

                <div
                  style={{
                    fontSize: "1.5rem",
                    fontWeight: 700,
                    letterSpacing: "3px",
                    textAlign: "center",
                    color: "#fff",
                    margin: "1rem 0",
                  }}
                >
                  {cardNumber || "•••• •••• •••• ••••"}
                </div>

                <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                  <div>
                    <div style={{ color: "rgba(255, 255, 255, 0.5)", textTransform: "uppercase", fontSize: "0.7rem", marginBottom: "0.2rem" }}>
                      Cardholder
                    </div>
                    <div style={{ fontWeight: 600, color: "#fff", letterSpacing: "1px" }}>
                      {cardName || "YOUR NAME HERE"}
                    </div>
                  </div>
                  <div>
                    <div style={{ color: "rgba(255, 255, 255, 0.5)", textTransform: "uppercase", fontSize: "0.7rem", marginBottom: "0.2rem" }}>
                      Expires
                    </div>
                    <div style={{ fontWeight: 600, color: "#fff", letterSpacing: "1px" }}>
                      {expiry || "MM/YY"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Back */}
              <div
                className="glass"
                style={{
                  position: "absolute",
                  width: "100%",
                  height: "100%",
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  borderRadius: "20px",
                  padding: "2rem 0",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  background: "linear-gradient(135deg, rgba(14, 165, 233, 0.3) 0%, rgba(109, 40, 217, 0.3) 100%)",
                  boxShadow: "0 15px 35px rgba(0, 0, 0, 0.4), var(--primary-glow)",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  transform: "rotateY(180deg)",
                }}
              >
                {/* Magnetic Strip */}
                <div style={{ width: "100%", height: "40px", backgroundColor: "#000", marginTop: "1rem" }} />

                <div style={{ padding: "0 2rem", display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div
                    style={{
                      flex: 1,
                      height: "35px",
                      backgroundColor: "rgba(255,255,255,0.7)",
                      borderRadius: "4px",
                      display: "flex",
                      alignItems: "center",
                      paddingLeft: "1rem",
                      color: "#000",
                      fontStyle: "italic",
                      fontWeight: 600,
                    }}
                  >
                    Authorized Signature
                  </div>
                  <div
                    style={{
                      width: "60px",
                      height: "35px",
                      backgroundColor: "#fff",
                      borderRadius: "4px",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#000",
                      fontWeight: 800,
                      letterSpacing: "1px",
                    }}
                  >
                    {cvv || "•••"}
                  </div>
                </div>

                <div style={{ textAlign: "right", paddingRight: "2rem", fontSize: "0.7rem", color: "rgba(255,255,255,0.4)" }}>
                  SWASTIKAA SECURE QUANTUM PAY
                </div>
              </div>
            </div>
          </div>

          {/* Payment Form */}
          <div className="glass" style={{ padding: "2.5rem", borderRadius: "24px", border: "1px solid rgba(255, 255, 255, 0.08)" }}>
            <h2 className="gradient-text" style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "1.5rem" }}>
              Secure Payment Gate
            </h2>
            <form onSubmit={handlePaymentSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>Cardholder Name</label>
                <input
                  type="text"
                  placeholder="SWASITK DUBEY"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value.toUpperCase())}
                  required
                  style={{
                    padding: "0.85rem 1rem",
                    borderRadius: "12px",
                    backgroundColor: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    color: "#fff",
                    outline: "none",
                  }}
                />
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>Card Number</label>
                <input
                  type="text"
                  placeholder="4000 1234 5678 9010"
                  value={cardNumber}
                  onChange={handleCardNumberChange}
                  required
                  style={{
                    padding: "0.85rem 1rem",
                    borderRadius: "12px",
                    backgroundColor: "rgba(255, 255, 255, 0.03)",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    color: "#fff",
                    outline: "none",
                  }}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>Expiration Date</label>
                  <input
                    type="text"
                    placeholder="MM/YY"
                    value={expiry}
                    onChange={handleExpiryChange}
                    maxLength={5}
                    required
                    style={{
                      padding: "0.85rem 1rem",
                      borderRadius: "12px",
                      backgroundColor: "rgba(255, 255, 255, 0.03)",
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                      color: "#fff",
                      outline: "none",
                    }}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
                  <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>CVV Code</label>
                  <input
                    type="text"
                    placeholder="123"
                    value={cvv}
                    onChange={handleCvvChange}
                    onFocus={() => setIsCardFlipped(true)}
                    onBlur={() => setIsCardFlipped(false)}
                    required
                    style={{
                      padding: "0.85rem 1rem",
                      borderRadius: "12px",
                      backgroundColor: "rgba(255, 255, 255, 0.03)",
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                      color: "#fff",
                      outline: "none",
                    }}
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="btn-secondary"
                  style={{
                    flex: 1,
                    padding: "1rem",
                    borderRadius: "14px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  style={{
                    flex: 2,
                    padding: "1rem",
                    borderRadius: "14px",
                    fontWeight: 700,
                    fontSize: "1rem",
                    cursor: "pointer",
                  }}
                >
                  Pay & Authorize Order (${total})
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Step 3: Receipt & Checkout Confirmation */}
      {step === 3 && (
        <div style={{ maxWidth: "650px", margin: "0 auto", animation: "slideIn 0.4s ease-out forwards" }}>
          <div className="glass" style={{ padding: "3rem", borderRadius: "28px", border: "1px solid rgba(255,255,255,0.08)", textAlign: "center" }}>
            <div
              style={{
                width: "80px",
                height: "80px",
                borderRadius: "50%",
                backgroundColor: "rgba(16, 185, 129, 0.15)",
                border: "2px solid #10b981",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                margin: "0 auto 1.5rem",
                fontSize: "2.5rem",
              }}
            >
              🎉
            </div>
            <h2 className="gradient-text" style={{ fontSize: "2.2rem", fontWeight: 800, marginBottom: "0.5rem" }}>
              Secure Drop Initiated!
            </h2>
            <p style={{ color: "var(--text-secondary)", fontSize: "1rem", marginBottom: "2.5rem" }}>
              Your order has been recorded into the local quantum block.
            </p>

            {/* Receipt Invoice Details */}
            <div
              style={{
                backgroundColor: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "16px",
                padding: "2rem",
                textAlign: "left",
                marginBottom: "2.5rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "1rem", borderBottom: "1px solid rgba(255,255,255,0.06)", paddingBottom: "0.8rem", fontSize: "0.9rem" }}>
                <div>
                  <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", textTransform: "uppercase" }}>Order Code</div>
                  <div style={{ color: "#fff", fontWeight: 700 }}>{orderId}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", textTransform: "uppercase" }}>Date Placed</div>
                  <div style={{ color: "#fff", fontWeight: 700 }}>{orderDate}</div>
                </div>
              </div>

              <div style={{ marginBottom: "1rem" }}>
                <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", textTransform: "uppercase", marginBottom: "0.5rem" }}>
                  Shipping Address
                </div>
                <div style={{ color: "#fff", fontWeight: 600, fontSize: "0.95rem" }}>
                  {name}<br />
                  {address}, {city}, {postalCode}, {country}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid rgba(255,255,255,0.06)", paddingTop: "1rem", marginTop: "1rem" }}>
                <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>Payment Method</span>
                <span style={{ color: "#fff", fontWeight: 600 }}>{getCardBrand()} ending in {cardNumber.slice(-4)}</span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.6rem" }}>
                <span style={{ color: "var(--text-secondary)", fontWeight: 500 }}>Shipping Status</span>
                <span style={{ color: "var(--primary)", fontWeight: 700, textTransform: "uppercase" }}>Processing</span>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: "1rem", marginTop: "1rem", fontSize: "1.25rem", fontWeight: 800 }}>
                <span style={{ color: "#fff" }}>Total Paid</span>
                <span className="gradient-text">${total}</span>
              </div>
            </div>

            {/* Receipt Navigation Links */}
            <div style={{ display: "flex", gap: "1rem" }}>
              <Link
                href="/orders"
                className="btn-secondary"
                style={{ flex: 1, padding: "1rem", borderRadius: "14px", fontWeight: 700 }}
              >
                📦 View My Orders
              </Link>
              <Link
                href="/"
                className="btn-primary"
                style={{ flex: 1, padding: "1rem", borderRadius: "14px", fontWeight: 700 }}
              >
                🛸 Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
