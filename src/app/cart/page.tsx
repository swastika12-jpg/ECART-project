"use client";

import React from 'react';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function CartPage() {
    const { items, removeFromCart, total } = useCart();
    const { user, openAuthModal } = useAuth();
    const router = useRouter();

    const handleCheckout = () => {
        if (!user) {
            openAuthModal();
        } else {
            router.push('/checkout');
        }
    };

    if (items.length === 0) {
        return (
            <div className="container" style={{ textAlign: 'center', paddingTop: '6rem' }}>
                <h1 style={{ marginBottom: '2rem', fontSize: '2.5rem' }}>Your Cart is Empty</h1>
                <p style={{ marginBottom: '2.5rem', color: 'var(--text-secondary)' }}>Looks like you haven't found your vibe yet.</p>
                <Link href="/" className="btn-primary" style={{ padding: '1rem 2.5rem' }}>Continue Shopping</Link>
            </div>
        );
    }

    return (
        <div className="container" style={{ padding: '3rem 2rem' }}>
            <h1 className="gradient-text animate-fade-in" style={{ marginBottom: '2.5rem', fontSize: '2.5rem', fontWeight: 800 }}>
                Shopping Cart ({items.length} items)
            </h1>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }}>
                {/* Responsive grid for summary side by side on desktop */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2.5rem', alignItems: 'start' }}>
                    
                    {/* Items List */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                        {items.map(item => (
                            <div key={item.id} className="glass" style={{
                                padding: '1.5rem',
                                borderRadius: '20px',
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: '1.5rem',
                                alignItems: 'center',
                                border: '1px solid rgba(255, 255, 255, 0.08)'
                            }}>
                                <img 
                                    src={item.image} 
                                    alt={item.name} 
                                    style={{ width: '100px', height: '100px', borderRadius: '14px', objectFit: 'cover' }} 
                                />
                                <div style={{ flex: '1 1 200px' }}>
                                    <h3 style={{ marginBottom: '0.4rem', fontSize: '1.15rem', fontWeight: 700 }}>{item.name}</h3>
                                    <span style={{ 
                                        color: 'var(--primary)', 
                                        fontSize: '0.8rem', 
                                        fontWeight: 700, 
                                        padding: '0.25rem 0.6rem', 
                                        borderRadius: '100px', 
                                        backgroundColor: 'rgba(109, 40, 217, 0.15)',
                                        border: '1px solid rgba(109, 40, 217, 0.25)',
                                        textTransform: 'uppercase'
                                    }}>
                                        {item.category}
                                    </span>
                                    <div style={{ marginTop: '1rem', color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                                        ${item.price} × {item.quantity}
                                    </div>
                                </div>
                                <div style={{ textAlign: 'right', marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', height: '80px' }}>
                                    <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#fff' }}>
                                        ${item.price * item.quantity}
                                    </div>
                                    <button
                                        onClick={() => removeFromCart(item.id)}
                                        style={{ 
                                            color: '#f87171', 
                                            fontWeight: 600, 
                                            fontSize: '0.9rem', 
                                            padding: '0.25rem 0.5rem',
                                            cursor: 'pointer',
                                            transition: 'color 0.2s',
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.color = '#ef4444'}
                                        onMouseLeave={(e) => e.currentTarget.style.color = '#f87171'}
                                    >
                                        Remove Drop
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Summary Block */}
                    <div className="glass" style={{ padding: '2.5rem', borderRadius: '24px', border: '1px solid rgba(255, 255, 255, 0.08)' }}>
                        <h2 style={{ marginBottom: '1.5rem', fontSize: '1.5rem', fontWeight: 700 }}>Order Summary</h2>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
                            <span>Subtotal</span>
                            <span style={{ color: '#fff', fontWeight: 600 }}>${total}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', color: 'var(--text-secondary)' }}>
                            <span>Shipping Drop</span>
                            <span style={{ color: '#10b981', fontWeight: 600 }}>FREE</span>
                        </div>
                        <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '1.5rem', display: 'flex', justifyContent: 'space-between', fontSize: '1.4rem', fontWeight: 800 }}>
                            <span>Total Due</span>
                            <span className="gradient-text">${total}</span>
                        </div>
                        <button 
                            className="btn-primary" 
                            style={{ width: '100%', marginTop: '2.5rem', padding: '1rem', borderRadius: '14px', fontSize: '1.05rem', cursor: 'pointer' }}
                            onClick={handleCheckout}
                        >
                            {user ? 'Proceed to Checkout' : 'Sign In to Checkout'}
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}
