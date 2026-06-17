"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import styles from './Navbar.module.css';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

export default function Navbar() {
    const { cartCount } = useCart();
    const { user, openAuthModal, logout } = useAuth();
    
    const [shouldBounce, setShouldBounce] = useState(false);
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Trigger cart badge bounce on count increment
    useEffect(() => {
        if (cartCount > 0) {
            setShouldBounce(true);
            const timer = setTimeout(() => setShouldBounce(false), 500);
            return () => clearTimeout(timer);
        }
    }, [cartCount]);

    // Close profile dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsDropdownOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
        <nav className={`${styles.nav} glass`}>
            <div className={`container ${styles.navContent}`}>
                <Link href="/" className={`${styles.logo} gradient-text`}>
                    SWASTIKAA STORE
                </Link>

                <div className={styles.links}>
                    <Link href="/" className={styles.link}>Home</Link>
                    <Link href="/products" className={styles.link}>Products</Link>
                    
                    <Link href="/cart" className={styles.cartButton}>
                        🛒
                        {cartCount > 0 && (
                            <span 
                                className={styles.cartBadge}
                                style={{
                                    animation: shouldBounce ? 'badgeBounce 0.5s ease-out' : 'none'
                                }}
                            >
                                {cartCount}
                            </span>
                        )}
                    </Link>

                    {/* Auth Status & Controls */}
                    {user ? (
                        <div style={{ position: 'relative' }} ref={dropdownRef}>
                            <button
                                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '0.5rem',
                                    color: '#fff',
                                    fontWeight: 600,
                                    fontSize: '0.95rem',
                                    padding: '0.5rem 1rem',
                                    borderRadius: '100px',
                                    backgroundColor: 'rgba(255,255,255,0.05)',
                                    border: '1px solid rgba(255,255,255,0.08)',
                                    transition: 'background-color 0.2s',
                                }}
                                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)'}
                                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                            >
                                👤 {user.name.split(' ')[0]}
                                <span style={{ fontSize: '0.75rem', transform: isDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>▼</span>
                            </button>

                            {/* Dropdown Menu */}
                            {isDropdownOpen && (
                                <div 
                                    className="glass animate-fade-in"
                                    style={{
                                        position: 'absolute',
                                        right: 0,
                                        top: 'calc(100% + 0.5rem)',
                                        width: '180px',
                                        borderRadius: '16px',
                                        padding: '0.5rem',
                                        boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        zIndex: 1001,
                                    }}
                                >
                                    <Link 
                                        href="/orders" 
                                        onClick={() => setIsDropdownOpen(false)}
                                        style={{
                                            display: 'block',
                                            padding: '0.75rem 1rem',
                                            borderRadius: '10px',
                                            fontSize: '0.9rem',
                                            fontWeight: 500,
                                            color: '#fff',
                                            transition: 'background-color 0.2s',
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.06)'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        📦 My Orders
                                    </Link>
                                    <button 
                                        onClick={() => {
                                            setIsDropdownOpen(false);
                                            logout();
                                        }}
                                        style={{
                                            display: 'block',
                                            width: '100%',
                                            textAlign: 'left',
                                            padding: '0.75rem 1rem',
                                            borderRadius: '10px',
                                            fontSize: '0.9rem',
                                            fontWeight: 500,
                                            color: '#f87171',
                                            transition: 'background-color 0.2s',
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.08)'}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        🚪 Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <button
                            onClick={openAuthModal}
                            className="btn-primary"
                            style={{
                                padding: '0.5rem 1.25rem',
                                fontSize: '0.9rem',
                                borderRadius: '100px',
                            }}
                        >
                            Sign In
                        </button>
                    )}
                </div>
            </div>
        </nav>
    );
}
