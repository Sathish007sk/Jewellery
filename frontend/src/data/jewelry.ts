export interface CategoryItem {
  id: string;
  label: string;
  image: string;
  alt: string;
  objectPosition?: string;
}

export interface ProductItem {
  id: string;
  name: string;
  category: string;
  rating: number;
  reviewCount: number;
  price: number;
  compareAtPrice: number;
  image: string;
  alt: string;
  description: string;
  material: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  quote: string;
  rating: number;
  avatar?: string;
  avatarVariant?: "ayesha" | "rohan" | "meera" | "dev";
}

export interface SocialPost {
  id: string;
  image: string;
  alt: string;
  caption: string;
}

export const CATEGORIES: CategoryItem[] = [
  {
    id: "rings",
    label: "Rings",
    image: "/images/solitaire-ring.jpg",
    alt: "Diamond solitaire ring",
  },
  {
    id: "necklaces",
    label: "Necklaces",
    image: "/images/heart-necklace.jpg",
    alt: "Gold heart diamond pendant necklace",
  },
  {
    id: "earrings",
    label: "Earrings",
    image: "/images/hoop-earrings.jpg",
    alt: "Gold pavé diamond hoop earrings",
  },
  {
    id: "bracelets",
    label: "Bracelets",
    image: "/images/tennis-bracelet.jpg",
    alt: "18k gold diamond tennis bracelet",
  },
  {
    id: "wedding",
    label: "Wedding",
    image: "/images/wedding-banner.jpg",
    alt: "Stacked gold and diamond wedding rings",
    objectPosition: "28% 55%",
  },
  {
    id: "mens",
    label: "Men's Collection",
    image: "/images/mens-ring.jpg",
    alt: "Brushed gunmetal and rose gold men's band",
  },
  {
    id: "gifts",
    label: "Gifts",
    image: "/images/gift-box.jpg",
    alt: "Aurelia luxury cream satin-ribbon gift box",
  },
];

export const BEST_SELLERS: ProductItem[] = [
  {
    id: "classic-solitaire-ring",
    name: "Classic Solitaire Ring",
    category: "rings",
    rating: 5,
    reviewCount: 38,
    price: 85,
    compareAtPrice: 120,
    image: "/images/solitaire-ring.jpg",
    alt: "Classic Solitaire Ring in polished platinum",
    description:
      "A timeless four-prong solitaire setting crafted in recycled platinum with an ethically sourced brilliant-cut stone.",
    material: "950 Platinum · Ethically Sourced Stone",
  },
  {
    id: "heart-pendant-necklace",
    name: "Heart Pendant Necklace",
    category: "necklaces",
    rating: 5,
    reviewCount: 45,
    price: 75,
    compareAtPrice: 95,
    image: "/images/heart-necklace.jpg",
    alt: "Heart Pendant Necklace in 18k yellow gold",
    description:
      "Delicate open-heart silhouette set with hand-matched micro-pavé diamonds suspended on an 18k gold cable chain.",
    material: "18k Yellow Gold · Pavé Diamonds",
  },
  {
    id: "diamond-hoop-earrings",
    name: "Diamond Hoop Earrings",
    category: "earrings",
    rating: 5,
    reviewCount: 29,
    price: 85,
    compareAtPrice: 110,
    image: "/images/hoop-earrings.jpg",
    alt: "Diamond Hoop Earrings in 18k yellow gold",
    description:
      "Everyday huggie hoops crafted in solid 18k gold with channel-set pavé brilliance and secure hinged clasps.",
    material: "18k Yellow Gold · Conflict-Free Diamonds",
  },
  {
    id: "tennis-bracelet",
    name: "Tennis Bracelet",
    category: "bracelets",
    rating: 5,
    reviewCount: 58,
    price: 95,
    compareAtPrice: 120,
    image: "/images/tennis-bracelet.jpg",
    alt: "18k gold diamond Tennis Bracelet",
    description:
      "Fluid, low-profile articulated links carrying a continuous line of luminous round-cut stones.",
    material: "18k Yellow Gold · Box Clasp",
  },
];

export const EXTRA_CATALOG: ProductItem[] = [
  {
    id: "eternity-wedding-stack",
    name: "Eternity Wedding Stack",
    category: "wedding",
    rating: 5,
    reviewCount: 41,
    price: 165,
    compareAtPrice: 210,
    image: "/images/wedding-banner.jpg",
    alt: "Stacked gold and diamond wedding rings",
    description:
      "Three interlocking heirloom bands featuring micro-pavé borders and a classic cathedral center setting.",
    material: "18k Yellow Gold · Ethically Sourced Diamonds",
  },
  {
    id: "obsidian-rose-band",
    name: "Obsidian & Rose Band",
    category: "mens",
    rating: 5,
    reviewCount: 24,
    price: 110,
    compareAtPrice: 145,
    image: "/images/mens-ring.jpg",
    alt: "Brushed dark gunmetal and rose gold men's ring",
    description:
      "Architectural brushed gunmetal exterior lined with warm mirror-polished 18k rose gold comfort fit.",
    material: "Brushed Titanium & 18k Rose Gold",
  },
  {
    id: "signature-gift-set",
    name: "Signature Gift Suite",
    category: "gifts",
    rating: 5,
    reviewCount: 64,
    price: 125,
    compareAtPrice: 155,
    image: "/images/gift-box.jpg",
    alt: "Signature ivory Aurelia gift box with satin bow",
    description:
      "Curated keepsake presentation box wrapped in champagne satin ribbon with a hand-calligraphed note card.",
    material: "Heirloom Gift Packaging Included",
  },
];

export const TESTIMONIALS: TestimonialItem[] = [
  {
    id: "priya",
    name: "Priya S.",
    role: "Verified Buyer",
    quote:
      '"Absolutely stunning quality! The ring is even more beautiful in person."',
    rating: 5,
    avatar: "/images/avatar-priya.jpg",
  },
  {
    id: "ayesha",
    name: "Ayesha K.",
    role: "Verified Buyer",
    quote:
      '"Elegant designs and excellent customer service. Highly recommended!"',
    rating: 5,
    avatarVariant: "ayesha",
  },
  {
    id: "rohan",
    name: "Rohan M.",
    role: "Verified Buyer",
    quote: '"The perfect gift for my anniversary. She loved it!"',
    rating: 5,
    avatarVariant: "rohan",
  },
  {
    id: "meera",
    name: "Meera V.",
    role: "Verified Buyer",
    quote:
      '"The packaging alone felt like opening an heirloom. Truly timeless craftsmanship."',
    rating: 5,
    avatarVariant: "meera",
  },
  {
    id: "dev",
    name: "Dev P.",
    role: "Verified Buyer",
    quote:
      '"Ordered the Heart Pendant Necklace for a milestone birthday — arrived swiftly and sparkles endlessly."',
    rating: 5,
    avatarVariant: "dev",
  },
];

export const SOCIAL_POSTS: SocialPost[] = [
  {
    id: "social-1",
    image: "/images/wedding-banner.jpg",
    alt: "Stacked gold wedding rings on travertine pedestal",
    caption: "Layered brilliance for life's quiet milestones.",
  },
  {
    id: "social-2",
    image: "/images/social-model.jpg",
    alt: "Editorial portrait wearing Aurelia drop earrings and rings",
    caption: "Soft morning light & diamond drops.",
  },
  {
    id: "social-3",
    image: "/images/gift-box.jpg",
    alt: "Aurelia cream satin gift box",
    caption: "Wrapped with intention in every signature bow.",
  },
  {
    id: "social-4",
    image: "/images/heart-necklace.jpg",
    alt: "Gold heart diamond pendant necklace",
    caption: "Our most-loved open heart pendant in 18k gold.",
  },
  {
    id: "social-5",
    image: "/images/social-hands.jpg",
    alt: "Close-up of hands styled with dainty gold rings",
    caption: "Everyday stacking bands designed to live in.",
  },
  {
    id: "social-6",
    image: "/images/hoop-earrings.jpg",
    alt: "Pair of gold pavé diamond hoop earrings",
    caption: "Golden-hour shimmer from sunrise to dinner.",
  },
];

export const FOOTER_COLUMNS = [
  {
    title: "Shop",
    links: [
      { label: "All Products", href: "#best-sellers" },
      { label: "Rings", href: "#categories" },
      { label: "Necklaces", href: "#categories" },
      { label: "Earrings", href: "#categories" },
      { label: "Bracelets", href: "#categories" },
      { label: "Wedding", href: "#wedding-promo" },
      { label: "Gifts", href: "#gifts-promo" },
    ],
  },
  {
    title: "About",
    links: [
      { label: "Our Story", href: "#our-story" },
      { label: "Craftsmanship", href: "#our-story" },
      { label: "Sustainability", href: "#values" },
      { label: "Blog", href: "#community" },
      { label: "Contact", href: "#newsletter" },
    ],
  },
  {
    title: "Customer Care",
    links: [
      { label: "Track Order", href: "#footer" },
      { label: "Returns & Exchanges", href: "#trust-bar" },
      { label: "Size Guide", href: "#best-sellers" },
      { label: "FAQs", href: "#testimonials" },
      { label: "Privacy Policy", href: "#footer" },
      { label: "Terms of Service", href: "#footer" },
    ],
  },
];
