"use client";

import React, { useState } from 'react';
import { Product } from '@/lib/data';
import styles from './ProductCard.module.css';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import ProductModal from './ProductModal';

export default function ProductCard({ product }: { product: Product }) {
    const { addToCart } = useCart();
    const { showToast } = useToast();
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleQuickAdd = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent opening the details modal
        addToCart(product);
        showToast(`${product.name} added to cart`, "success");
    };

    return (
        <>
            <div 
                className={styles.card} 
                onClick={() => setIsModalOpen(true)}
                style={{ cursor: 'pointer' }}
            >
                <div className={styles.imageWrapper}>
                    <img src={product.image} alt={product.name} className={styles.image} />
                </div>
                <div className={styles.content}>
                    <h3 className={styles.title}>{product.name}</h3>
                    <p className={styles.description}>{product.description}</p>
                    <div className={styles.footer}>
                        <span className={styles.price}>${product.price}</span>
                        <button
                            className="btn-primary"
                            onClick={handleQuickAdd}
                            style={{ padding: '0.6rem 1.2rem', fontSize: '0.9rem' }}
                        >
                            Add to Cart
                        </button>
                    </div>
                </div>
            </div>

            <ProductModal 
                product={product} 
                isOpen={isModalOpen} 
                onClose={() => setIsModalOpen(false)} 
            />
        </>
    );
}
