export interface Product {
    id: number;
    name: string;
    price: number;
    image: string;
    description: string;
    category: string;
}

export const products: Product[] = [
    {
        id: 1,
        name: "Neon Cyber Headphones",
        price: 299,
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80",
        description: "Immersive sound with active noise cancellation and neon aesthetic glow.",
        category: "Audio"
    },
    {
        id: 2,
        name: "Holographic Smart Watch",
        price: 450,
        image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&q=80",
        description: "Next-gen wearable with holographic display interface.",
        category: "Wearables"
    },
    {
        id: 3,
        name: "Mechanical Keypad X",
        price: 150,
        image: "https://cdn.mwave.com.au/images/400/keychron_lemokey_x0_wired_mechanical_gaming_keypad_red_switch_ac77687_60403.jpg",
        description: "Tactile mechanical switches with RGB customizable lighting.",
        category: "Peripherals"
    },
    {
        id: 4,
        name: "Vision Pro Glasses",
        price: 1299,
        image: "https://photos5.appleinsider.com/gallery/60667-124858-0-111119-Apple-Vision7-xl-xl.jpg",
        description: "Augmented reality glasses for the professional of tomorrow.",
        category: "Wearables"
    },
    {
        id: 5,
        name: "Quantum Drone",
        price: 899,
        image: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=800&q=80",
        description: "High-speed drone with 8K camera and AI tracking.",
        category: "Drones"
    },
    {
        id: 6,
        name: "Ergo Gaming Chair",
        price: 350,
        image: "https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=800&q=80",
        description: "Ultimate comfort for long coding or gaming sessions.",
        category: "Furniture"
    },
    {
        id: 7,
        name: "Macbook pro",
        price: 5999,
        image: "https://www.thestreet.com/.image/t_share/MTk1MzY2NjE1NDAxODk5NzA3/2-14-inch-macbook-pro-with-m2-pro-chip-review.jpg",
        description: "Ultimate comfort for long coding or gaming sessions.",
        category: "device"
    },
    {
        id: 8,
        name: "Acer laptop",
        price: 3999,
        image: "https://laptopmedia.com/wp-content/uploads/2021/01/1-62.jpg",
        description: "Ultimate comfort for long coding or gaming sessions.",
        category: "system"
    },
    {
        id: 9,
        name: "iPhone 17 Pro Max",
        price: 2990,
        image: "https://cdsassets.apple.com/live/7WUAS350/images/tech-specs/iphone-17-hero.png",
        description: "Best for memory backup and good picture quality.",
        category: "device"
    }
];
