"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/firebase";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";

interface OrderItem {
  id: number;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

interface Order {
  id: string;
  date: string;
  userEmail: string;
  items: OrderItem[];
  total: number;
  status: "Processing" | "Shipped" | "Delivered";
  shippingDetails: {
    name: string;
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  paymentMethod: string;
}

export default function MyOrdersPage() {
  const { user, loading, openAuthModal } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [fetchingOrders, setFetchingOrders] = useState(true);

  // Authenticate user & load their orders
  useEffect(() => {
    if (loading) return;

    if (!user) {
      openAuthModal();
      router.push("/");
      return;
    }

    const fetchOrders = async () => {
      try {
        const ordersRef = collection(db, "orders");
        // Create query to get current user's orders, ordered by timestamp
        const q = query(
          ordersRef,
          where("userEmail", "==", user.email),
          orderBy("timestamp", "desc")
        );
        const querySnapshot = await getDocs(q);
        const fetchedOrders: Order[] = [];
        querySnapshot.forEach((doc) => {
          fetchedOrders.push(doc.data() as Order);
        });
        setOrders(fetchedOrders);
      } catch (e) {
        console.error("Failed to fetch orders from Firestore with sorting, attempting fallback query:", e);
        try {
          // Fallback query (without orderBy) to avoid index-required errors
          const ordersRef = collection(db, "orders");
          const q = query(ordersRef, where("userEmail", "==", user.email));
          const querySnapshot = await getDocs(q);
          const fetchedOrders: Order[] = [];
          querySnapshot.forEach((doc) => {
            fetchedOrders.push(doc.data() as Order);
          });
          // Sort locally in memory
          fetchedOrders.sort((a: any, b: any) => (b.timestamp || 0) - (a.timestamp || 0));
          setOrders(fetchedOrders);
        } catch (err) {
          console.error("Fallback query also failed:", err);
        }
      } finally {
        setFetchingOrders(false);
      }
    };

    fetchOrders();
  }, [user, loading]);

  if (loading || (user && fetchingOrders)) {
    return (
      <div className="container" style={{ textAlign: "center", padding: "6rem 2rem" }}>
        <h2>Checking session and loading acquisitions...</h2>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="container" style={{ padding: "3.5rem 2rem", minHeight: "100vh" }}>
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "1.5rem", marginBottom: "3rem" }}>
        <div>
          <h1 className="gradient-text animate-fade-in" style={{ fontSize: "2.8rem", fontWeight: 800 }}>
            My Secure Drops
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.95rem", marginTop: "0.25rem" }}>
            Track and manage your high-tech acquisitions.
          </p>
        </div>
        <Link href="/products" className="btn-primary">
          Browse Catalog
        </Link>
      </div>

      {orders.length === 0 ? (
        <div
          className="glass animate-fade-in"
          style={{
            padding: "5rem 2rem",
            textAlign: "center",
            borderRadius: "24px",
            border: "1px solid rgba(255, 255, 255, 0.08)",
          }}
        >
          <div style={{ fontSize: "3rem", marginBottom: "1.5rem" }}>📦</div>
          <h3 style={{ fontSize: "1.5rem", marginBottom: "0.5rem" }}>No Drops Recorded</h3>
          <p style={{ color: "var(--text-secondary)", marginBottom: "2rem" }}>
            You have not placed any orders under "{user.email}" yet.
          </p>
          <Link href="/products" className="btn-primary" style={{ padding: "1rem 2.5rem" }}>
            Initialize First Acquisition
          </Link>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem", animation: "fadeIn 0.5s ease-out forwards" }}>
          {orders.map((order) => {
            // Set status color
            let statusColor = "rgba(109, 40, 217, 0.15)";
            let statusBorder = "rgba(109, 40, 217, 0.3)";
            let statusTextColor = "var(--primary)";
            
            if (order.status === "Shipped") {
              statusColor = "rgba(14, 165, 233, 0.15)";
              statusBorder = "rgba(14, 165, 233, 0.3)";
              statusTextColor = "var(--secondary)";
            } else if (order.status === "Delivered") {
              statusColor = "rgba(16, 185, 129, 0.15)";
              statusBorder = "rgba(16, 185, 129, 0.3)";
              statusTextColor = "#10b981";
            }

            return (
              <div
                key={order.id}
                className="glass"
                style={{
                  borderRadius: "24px",
                  border: "1px solid rgba(255, 255, 255, 0.08)",
                  overflow: "hidden",
                  boxShadow: "0 15px 35px rgba(0, 0, 0, 0.3)",
                }}
              >
                {/* Order Top Bar Info */}
                <div
                  style={{
                    backgroundColor: "rgba(255,255,255,0.02)",
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                    padding: "1.5rem 2rem",
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "1.5rem",
                  }}
                >
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "2rem" }}>
                    <div>
                      <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: 700 }}>
                        Acquisition ID
                      </div>
                      <div style={{ color: "#fff", fontWeight: 800, fontSize: "1rem" }}>{order.id}</div>
                    </div>
                    <div>
                      <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: 700 }}>
                        Date Completed
                      </div>
                      <div style={{ color: "#fff", fontWeight: 600, fontSize: "0.95rem" }}>{order.date}</div>
                    </div>
                    <div>
                      <div style={{ color: "var(--text-muted)", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: 700 }}>
                        Total Paid
                      </div>
                      <div style={{ color: "var(--secondary)", fontWeight: 800, fontSize: "0.95rem" }}>${order.total}</div>
                    </div>
                  </div>

                  {/* Status Badge */}
                  <span
                    style={{
                      padding: "0.4rem 1rem",
                      borderRadius: "100px",
                      fontSize: "0.8rem",
                      fontWeight: 700,
                      backgroundColor: statusColor,
                      border: `1px solid ${statusBorder}`,
                      color: statusTextColor,
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                    }}
                  >
                    {order.status}
                  </span>
                </div>

                {/* Order Inner Content Grid */}
                <div style={{ padding: "2rem", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "2rem" }}>
                  {/* Items List */}
                  <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                    {order.items.map((item) => (
                      <div key={item.id} style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
                        <img
                          src={item.image}
                          alt={item.name}
                          style={{
                            width: "70px",
                            height: "70px",
                            borderRadius: "12px",
                            objectFit: "cover",
                            border: "1px solid rgba(255,255,255,0.06)",
                          }}
                        />
                        <div style={{ flex: 1 }}>
                          <h4 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", marginBottom: "0.2rem" }}>{item.name}</h4>
                          <div style={{ fontSize: "0.85rem", color: "var(--text-secondary)" }}>
                            ${item.price} × {item.quantity}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Shipment Details & Receipt Address */}
                  <div
                    style={{
                      backgroundColor: "rgba(255,255,255,0.01)",
                      border: "1px solid rgba(255,255,255,0.04)",
                      borderRadius: "16px",
                      padding: "1.5rem",
                      fontSize: "0.9rem",
                    }}
                  >
                    <h4 style={{ fontSize: "0.95rem", fontWeight: 700, color: "#fff", marginBottom: "0.75rem" }}>
                      Acquisition Details
                    </h4>
                    
                    <div style={{ marginBottom: "1rem" }}>
                      <div style={{ color: "var(--text-muted)", fontSize: "0.7rem", textTransform: "uppercase", marginBottom: "0.25rem" }}>
                        Recipient Address
                      </div>
                      <div style={{ color: "#fff", fontWeight: 500 }}>
                        {order.shippingDetails.name}<br />
                        {order.shippingDetails.address}, {order.shippingDetails.city}, {order.shippingDetails.postalCode}, {order.shippingDetails.country}
                      </div>
                    </div>

                    <div>
                      <div style={{ color: "var(--text-muted)", fontSize: "0.7rem", textTransform: "uppercase", marginBottom: "0.25rem" }}>
                        Funding Mode
                      </div>
                      <div style={{ color: "#fff", fontWeight: 600 }}>
                        {order.paymentMethod}
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
