"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";

export default function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, login, register } = useAuth();
  const [isLoginTab, setIsLoginTab] = useState(true);

  // Form states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (isLoginTab) {
      const success = await login(email, password);
      if (success) {
        resetForm();
      }
    } else {
      if (!name) {
        setError("Please enter your name.");
        return;
      }
      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
      if (password.length < 6) {
        setError("Password must be at least 6 characters.");
        return;
      }
      const success = await register(name, email, password);
      if (success) {
        resetForm();
      }
    }
  };

  const resetForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setError("");
  };

  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor: "rgba(0, 0, 0, 0.75)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        animation: "fadeIn 0.25s ease-out forwards",
      }}
      onClick={closeAuthModal}
    >
      <div
        className="glass"
        style={{
          width: "100%",
          maxWidth: "420px",
          borderRadius: "24px",
          padding: "2.5rem",
          position: "relative",
          boxShadow: "0 20px 50px rgba(0, 0, 0, 0.6), var(--primary-glow)",
          animation: "scaleIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
          border: "1px solid rgba(255, 255, 255, 0.12)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={closeAuthModal}
          style={{
            position: "absolute",
            top: "1.5rem",
            right: "1.5rem",
            color: "rgba(255, 255, 255, 0.5)",
            fontSize: "1.5rem",
            background: "none",
            border: "none",
            cursor: "pointer",
            transition: "color 0.2s",
            padding: "0.2rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onMouseEnter={(e) => (e.currentTarget.style.color = "#fff")}
          onMouseLeave={(e) =>
            (e.currentTarget.style.color = "rgba(255, 255, 255, 0.5)")
          }
        >
          ✕
        </button>

        {/* Logo/Header */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <h2 className="gradient-text" style={{ fontSize: "1.8rem", fontWeight: 800 }}>
            SWASTIKAA STORE
          </h2>
          <p style={{ fontSize: "0.9rem", color: "var(--text-secondary)", marginTop: "0.25rem" }}>
            {isLoginTab ? "Access your high-tech wardrobe" : "Create an account to order"}
          </p>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            backgroundColor: "rgba(255, 255, 255, 0.04)",
            padding: "4px",
            borderRadius: "12px",
            marginBottom: "2rem",
            border: "1px solid rgba(255, 255, 255, 0.05)",
          }}
        >
          <button
            onClick={() => {
              setIsLoginTab(true);
              setError("");
            }}
            style={{
              flex: 1,
              padding: "0.75rem",
              borderRadius: "8px",
              fontWeight: 600,
              fontSize: "0.95rem",
              color: isLoginTab ? "#fff" : "rgba(255, 255, 255, 0.5)",
              backgroundColor: isLoginTab ? "rgba(255, 255, 255, 0.08)" : "transparent",
              transition: "all 0.2s ease",
            }}
          >
            Login
          </button>
          <button
            onClick={() => {
              setIsLoginTab(false);
              setError("");
            }}
            style={{
              flex: 1,
              padding: "0.75rem",
              borderRadius: "8px",
              fontWeight: 600,
              fontSize: "0.95rem",
              color: !isLoginTab ? "#fff" : "rgba(255, 255, 255, 0.5)",
              backgroundColor: !isLoginTab ? "rgba(255, 255, 255, 0.08)" : "transparent",
              transition: "all 0.2s ease",
            }}
          >
            Register
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div
            style={{
              backgroundColor: "rgba(239, 68, 68, 0.15)",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              color: "#fca5a5",
              padding: "0.75rem 1rem",
              borderRadius: "10px",
              fontSize: "0.88rem",
              marginBottom: "1.25rem",
              fontWeight: 500,
            }}
          >
            ⚠️ {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
          {!isLoginTab && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>Name</label>
              <input
                type="text"
                placeholder="Swastik Dubey"
                value={name}
                onChange={(e) => setName(e.target.value)}
                style={{
                  padding: "0.85rem 1rem",
                  borderRadius: "12px",
                  backgroundColor: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  color: "#fff",
                  outline: "none",
                  fontSize: "0.95rem",
                  transition: "border-color 0.2s",
                }}
                onFocus={(e) => (e.target.style.borderColor = "var(--primary)")}
                onBlur={(e) => (e.target.style.borderColor = "rgba(255, 255, 255, 0.08)")}
              />
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>Email Address</label>
            <input
              type="email"
              placeholder="example@swastik.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                padding: "0.85rem 1rem",
                borderRadius: "12px",
                backgroundColor: "rgba(255, 255, 255, 0.03)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                color: "#fff",
                outline: "none",
                fontSize: "0.95rem",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => (e.target.style.borderColor = "var(--primary)")}
              onBlur={(e) => (e.target.style.borderColor = "rgba(255, 255, 255, 0.08)")}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>Password</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                padding: "0.85rem 1rem",
                borderRadius: "12px",
                backgroundColor: "rgba(255, 255, 255, 0.03)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                color: "#fff",
                outline: "none",
                fontSize: "0.95rem",
                transition: "border-color 0.2s",
              }}
              onFocus={(e) => (e.target.style.borderColor = "var(--primary)")}
              onBlur={(e) => (e.target.style.borderColor = "rgba(255, 255, 255, 0.08)")}
            />
          </div>

          {!isLoginTab && (
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              <label style={{ fontSize: "0.85rem", fontWeight: 600, color: "rgba(255,255,255,0.7)" }}>Confirm Password</label>
              <input
                type="password"
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                style={{
                  padding: "0.85rem 1rem",
                  borderRadius: "12px",
                  backgroundColor: "rgba(255, 255, 255, 0.03)",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  color: "#fff",
                  outline: "none",
                  fontSize: "0.95rem",
                  transition: "border-color 0.2s",
                }}
                onFocus={(e) => (e.target.style.borderColor = "var(--primary)")}
                onBlur={(e) => (e.target.style.borderColor = "rgba(255, 255, 255, 0.08)")}
              />
            </div>
          )}

          <button
            type="submit"
            className="btn-primary"
            style={{
              padding: "1rem",
              borderRadius: "12px",
              fontWeight: 700,
              fontSize: "1rem",
              marginTop: "1rem",
              cursor: "pointer",
            }}
          >
            {isLoginTab ? "Login Account" : "Register Now"}
          </button>
        </form>
      </div>
    </div>
  );
}
