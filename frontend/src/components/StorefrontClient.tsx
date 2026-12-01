"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Gem,
  Gift,
  Heart,
  Leaf,
  Minus,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smile,
  Star,
  Trash2,
  Truck,
  User,
  X,
} from "lucide-react";
import {
  BEST_SELLERS,
  CATEGORIES,
  CategoryItem,
  EXTRA_CATALOG,
  FOOTER_COLUMNS,
  ProductItem,
  SOCIAL_POSTS,
  TESTIMONIALS,
  TestimonialItem,
} from "@/data/jewelry";
import {
  addItemToCart,
  CartItemResponse,
  fetchCart,
  fetchCategories,
  fetchProducts,
  fetchTestimonials,
  fetchWishlist,
  OrderRecord,
  placeOrder,
  subscribeNewsletter,
  toggleWishlistItem,
  updateCartItemQuantity,
} from "@/lib/api";
import {
  AureliaStamp,
  CustomerAvatar,
  SocialBrandsRow,
} from "@/components/EditorialIcons";

export default function StorefrontClient() {
  const [categories, setCategories] = useState<CategoryItem[]>(CATEGORIES);
  const [catalogProducts, setCatalogProducts] = useState<ProductItem[]>(() => [
    ...BEST_SELLERS,
    ...EXTRA_CATALOG,
  ]);
  const [testimonials, setTestimonials] =
    useState<TestimonialItem[]>(TESTIMONIALS);
  const [cart, setCart] = useState<CartItemResponse[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false);
  const [orderConfirmation, setOrderConfirmation] =
    useState<OrderRecord | null>(null);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [showAllProducts, setShowAllProducts] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<ProductItem | null>(
    null
  );
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const [email, setEmail] = useState("");
  const [newsletterMessage, setNewsletterMessage] = useState<string | null>(
    null
  );
  const [isSubscribing, setIsSubscribing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function hydrateFromBackend() {
      const [prodRes, catRes, testRes, cartRes, wishRes] =
        await Promise.allSettled([
          fetchProducts(),
          fetchCategories(),
          fetchTestimonials(),
          fetchCart(),
          fetchWishlist(),
        ]);

      if (!active) return;

      if (prodRes.status === "fulfilled" && prodRes.value.products.length > 0) {
        setCatalogProducts(prodRes.value.products);
      }
      if (catRes.status === "fulfilled" && catRes.value.categories.length > 0) {
        setCategories(catRes.value.categories);
      }
      if (
        testRes.status === "fulfilled" &&
        testRes.value.testimonials.length > 0
      ) {
        setTestimonials(testRes.value.testimonials);
      }
      if (cartRes.status === "fulfilled") {
        setCart(cartRes.value.items);
      }
      if (wishRes.status === "fulfilled") {
        setWishlist(wishRes.value.productIds);
      }
    }

    hydrateFromBackend();
    return () => {
      active = false;
    };
  }, []);

  const displayedProducts = useMemo(() => {
    if (activeCategory) {
      const filtered = catalogProducts.filter(
        (p) => p.category === activeCategory
      );
      return filtered.length > 0 ? filtered : catalogProducts.slice(0, 4);
    }
    return showAllProducts ? catalogProducts : catalogProducts.slice(0, 4);
  }, [activeCategory, showAllProducts, catalogProducts]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return catalogProducts;
    return catalogProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q)
    );
  }, [searchQuery, catalogProducts]);

  const cartCount = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () =>
      cart.reduce((sum, entry) => sum + entry.product.price * entry.quantity, 0),
    [cart]
  );

  const visibleTestimonials = useMemo(() => {
    const source = testimonials.length > 0 ? testimonials : TESTIMONIALS;
    const out = [];
    for (let i = 0; i < Math.min(3, source.length); i++) {
      out.push(source[(testimonialIndex + i) % source.length]);
    }
    return out;
  }, [testimonialIndex, testimonials]);

  function triggerToast(message: string) {
    setToastMessage(message);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === message ? null : prev));
    }, 2600);
  }

  async function addToCart(product: ProductItem) {
    setOrderConfirmation(null);
    setCart((prev) => {
      const existing = prev.find((e) => e.product.id === product.id);
      if (existing) {
        return prev.map((e) =>
          e.product.id === product.id
            ? {
                ...e,
                quantity: e.quantity + 1,
                lineTotal: Number(
                  (product.price * (e.quantity + 1)).toFixed(2)
                ),
              }
            : e
        );
      }
      return [...prev, { product, quantity: 1, lineTotal: product.price }];
    });
    triggerToast(`${product.name} added to your bag`);

    try {
      const updated = await addItemToCart(product.id, 1);
      setCart(updated.items);
    } catch {
      // Optimistic state already updated if backend is unreachable
    }
  }

  async function updateQuantity(productId: string, delta: number) {
    const current = cart.find((e) => e.product.id === productId);
    if (!current) return;
    const nextQty = current.quantity + delta;

    setCart((prev) =>
      prev
        .map((e) =>
          e.product.id === productId
            ? {
                ...e,
                quantity: nextQty,
                lineTotal: Number((e.product.price * nextQty).toFixed(2)),
              }
            : e
        )
        .filter((e) => e.quantity > 0)
    );

    try {
      const updated = await updateCartItemQuantity(productId, nextQty);
      setCart(updated.items);
    } catch {
      // Keep optimistic UI state
    }
  }

  async function toggleWishlist(productId: string, name: string) {
    const wasSaved = wishlist.includes(productId);
    setWishlist((prev) =>
      wasSaved ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
    triggerToast(
      wasSaved
        ? `Removed ${name} from wishlist`
        : `Saved ${name} to wishlist`
    );

    try {
      const res = await toggleWishlistItem(productId);
      setWishlist(res.productIds);
    } catch {
      // Keep optimistic UI state
    }
  }

  function handleCategoryClick(categoryId: string) {
    setActiveCategory((prev) => (prev === categoryId ? null : categoryId));
    setShowAllProducts(false);
    document
      .getElementById("best-sellers")
      ?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleNewsletterSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setNewsletterMessage("Please enter a valid email address.");
      return;
    }

    setIsSubscribing(true);
    try {
      const res = await subscribeNewsletter(email);
      setNewsletterMessage(res.message);
      setEmail("");
    } catch (err) {
      setNewsletterMessage(
        err instanceof Error
          ? err.message
          : "Unable to subscribe right now. Please try again."
      );
    } finally {
      setIsSubscribing(false);
    }
  }

  async function handleCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCheckoutError(null);
    setIsSubmittingOrder(true);
    try {
      const { order } = await placeOrder({
        customerName,
        customerEmail,
        shippingAddress,
      });
      setOrderConfirmation(order);
      setCart([]);
      setIsCheckoutOpen(false);
      setCustomerName("");
      setCustomerEmail("");
      setShippingAddress("");
      triggerToast(`Order ${order.id} confirmed`);
    } catch (err) {
      setCheckoutError(
        err instanceof Error ? err.message : "Could not complete checkout."
      );
    } finally {
      setIsSubmittingOrder(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#241E18]">
      {/* 1. Top Announcement Bar */}
      <div className="bg-[#EFE7DC] text-[#5C4F42]">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between px-4 py-1.5 text-[11px] tracking-[0.02em] sm:px-6">
          <p className="truncate">
            Free Shipping on Orders Over $100{" "}
            <span className="mx-2 text-[#B7A896]">|</span> Easy 30-Day Returns
          </p>
          <p className="hidden whitespace-nowrap sm:block">
            A Timeless Beauty, Always Yours
          </p>
        </div>
      </div>

      {/* 2. Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#EFEAE2] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-[68px] max-w-[1200px] items-center justify-between px-4 sm:px-6">
          {/* Brand Logo */}
          <a href="#" className="flex flex-col items-center">
            <span className="font-serif text-[22px] font-medium leading-none tracking-[0.26em] text-[#241E18] sm:text-[24px]">
              AURELIA
            </span>
            <span className="mt-1 text-[7.5px] font-medium uppercase tracking-[0.34em] text-[#7D7061]">
              FINE JEWELRY
            </span>
          </a>

          {/* Center Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden items-center gap-7 text-[13px] text-[#3B332B] md:flex"
          >
            <a
              href="#"
              className="border-b border-[#241E18] pb-0.5 font-medium text-[#241E18]"
            >
              Home
            </a>
            <a
              href="#best-sellers"
              onClick={() => {
                setActiveCategory(null);
                setShowAllProducts(false);
              }}
              className="inline-flex items-center gap-1 transition-colors hover:text-[#91744B]"
            >
              Shop <ChevronDown className="h-3 w-3 opacity-70" />
            </a>
            <a
              href="#categories"
              className="inline-flex items-center gap-1 transition-colors hover:text-[#91744B]"
            >
              Collections <ChevronDown className="h-3 w-3 opacity-70" />
            </a>
            <a
              href="#our-story"
              className="transition-colors hover:text-[#91744B]"
            >
              About
            </a>
            <a
              href="#community"
              className="transition-colors hover:text-[#91744B]"
            >
              Blog
            </a>
            <a
              href="#newsletter"
              className="transition-colors hover:text-[#91744B]"
            >
              Contact
            </a>
          </nav>

          {/* Right Utility Icons */}
          <div className="flex items-center gap-4 text-[#3B332B]">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search jewelry"
              className="p-1 transition-colors hover:text-[#91744B]"
            >
              <Search className="h-[18px] w-[18px] stroke-[1.6]" />
            </button>
            <button
              type="button"
              onClick={() =>
                triggerToast("Account sign-in is available at checkout")
              }
              aria-label="Account"
              className="hidden p-1 transition-colors hover:text-[#91744B] sm:inline-flex"
            >
              <User className="h-[18px] w-[18px] stroke-[1.6]" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (wishlist.length === 0) {
                  triggerToast("Tap the heart on any piece to save it");
                } else {
                  triggerToast(
                    `${wishlist.length} ${wishlist.length === 1 ? "piece" : "pieces"} saved in your wishlist`
                  );
                }
              }}
              aria-label="Wishlist"
              className="relative p-1 transition-colors hover:text-[#91744B]"
            >
              <Heart className="h-[18px] w-[18px] stroke-[1.6]" />
              {wishlist.length > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#91744B] text-[9px] font-medium text-white">
                  {wishlist.length}
                </span>
              )}
            </button>
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Shopping Bag"
              className="relative p-1 transition-colors hover:text-[#91744B]"
            >
              <ShoppingBag className="h-[18px] w-[18px] stroke-[1.6]" />
              <span className="absolute -right-1 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#241E18] px-1 text-[9.5px] font-medium text-white">
                {cartCount}
              </span>
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* 3. Hero Section */}
        <section className="relative overflow-hidden bg-[#ECE2D4]">
          <div className="relative mx-auto min-h-[420px] max-w-[1200px] sm:min-h-[475px] lg:min-h-[505px]">
            {/* Hero Image Background */}
            <img
              src="/images/hero-banner.jpg"
              alt="Model wearing Aurelia fine diamond earrings, necklace, and rings"
              className="absolute inset-0 h-full w-full object-cover object-[74%_center] sm:object-[68%_center]"
            />
            {/* Seamless Left Champagne Fade */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(90deg, rgba(236,226,212,0.96) 0%, rgba(236,226,212,0.88) 32%, rgba(236,226,212,0.35) 54%, rgba(236,226,212,0.02) 76%)",
              }}
            />

            {/* Left Typography */}
            <div className="relative z-10 flex min-h-[420px] max-w-[490px] flex-col justify-center px-5 py-12 sm:min-h-[475px] sm:px-8 lg:min-h-[505px] lg:px-10">
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#6D6052]">
                Elegance Lives Forever
              </p>
              <h1 className="mt-3 font-serif text-[44px] font-normal leading-[1.03] tracking-[-0.01em] text-[#241E18] sm:text-[54px] lg:text-[58px]">
                Jewelry
                <br />
                That Tells
                <br />
                Your Story
              </h1>
              <p className="mt-4 max-w-[290px] text-[13.5px] leading-[1.55] text-[#5C5146]">
                Timeless designs for your most precious moments.
              </p>
              <div className="mt-6">
                <a
                  href="#best-sellers"
                  className="inline-flex items-center gap-2.5 bg-[#91744B] px-6 py-3 text-[10.5px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#7A603B]"
                >
                  Shop Collection
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Subtle Right Handwritten Script Overlay */}
            <div className="pointer-events-none absolute bottom-9 right-5 z-10 hidden -rotate-6 select-none text-center font-script text-[26px] leading-[1.02] text-[#6E5C49]/50 lg:block">
              More
              <br />
              Than
              <br />
              Jewelry
              <br />
              A Feeling ♡
            </div>
          </div>
        </section>

        {/* 4. Trust / Value Strip 1 */}
        <section
          id="trust-bar"
          className="border-y border-[#ECE3D7] bg-[#F8F4EE]"
        >
          <div className="mx-auto grid max-w-[1200px] grid-cols-2 divide-y divide-[#EAE1D5] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            <div className="flex items-center justify-center gap-3 px-4 py-4">
              <Gem className="h-5 w-5 shrink-0 stroke-[1.3] text-[#4E4337]" />
              <div>
                <p className="text-[12.5px] font-medium text-[#241E18]">
                  Premium Quality
                </p>
                <p className="text-[11px] text-[#7A6F63]">Crafted with care</p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3 px-4 py-4">
              <Truck className="h-5 w-5 shrink-0 stroke-[1.3] text-[#4E4337]" />
              <div>
                <p className="text-[12.5px] font-medium text-[#241E18]">
                  Free Shipping
                </p>
                <p className="text-[11px] text-[#7A6F63]">
                  On orders over $100
                </p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3 px-4 py-4">
              <Gift className="h-5 w-5 shrink-0 stroke-[1.3] text-[#4E4337]" />
              <div>
                <p className="text-[12.5px] font-medium text-[#241E18]">
                  Luxury Packaging
                </p>
                <p className="text-[11px] text-[#7A6F63]">For every order</p>
              </div>
            </div>
            <div className="flex items-center justify-center gap-3 px-4 py-4">
              <RotateCcw className="h-5 w-5 shrink-0 stroke-[1.3] text-[#4E4337]" />
              <div>
                <p className="text-[12.5px] font-medium text-[#241E18]">
                  Easy Returns
                </p>
                <p className="text-[11px] text-[#7A6F63]">Hassle-free</p>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Shop By Category */}
        <section
          id="categories"
          className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:py-16"
        >
          <div className="text-center">
            <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#8C7D6B]">
              Shop By Category
            </p>
            <h2 className="mt-1.5 font-serif text-[32px] font-normal tracking-[-0.01em] text-[#241E18] sm:text-[36px]">
              Find Your Perfect Piece
            </h2>
            <p className="mt-1 text-[13px] text-[#7A6F63]">
              Explore our curated collections for every occasion.
            </p>
          </div>

          <div className="mt-9 grid grid-cols-3 gap-x-4 gap-y-6 sm:grid-cols-4 lg:grid-cols-7 lg:gap-x-5">
            {categories.map((category) => {
              const isActive = activeCategory === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleCategoryClick(category.id)}
                  className="group flex flex-col items-center text-center focus:outline-none"
                >
                  <div
                    className={`relative h-[96px] w-[96px] overflow-hidden rounded-full bg-[#F6F1EA] transition-all duration-300 sm:h-[112px] sm:w-[112px] ${
                      isActive
                        ? "ring-2 ring-[#91744B] ring-offset-2"
                        : "ring-1 ring-[#EAE1D5] group-hover:ring-[#91744B]"
                    }`}
                  >
                    <img
                      src={category.image}
                      alt={category.alt}
                      style={{
                        objectPosition: category.objectPosition ?? "center",
                      }}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <span
                    className={`mt-3 text-[12.5px] transition-colors ${
                      isActive
                        ? "font-medium text-[#91744B]"
                        : "text-[#3B332B] group-hover:text-[#91744B]"
                    }`}
                  >
                    {category.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 6. Best Sellers */}
        <section
          id="best-sellers"
          className="mx-auto max-w-[1200px] px-4 pb-14 pt-2 sm:px-6 lg:pb-16"
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#8C7D6B]">
                Best Sellers
              </p>
              <h2 className="mt-1 font-serif text-[32px] font-normal tracking-[-0.01em] text-[#241E18] sm:text-[36px]">
                Our Most Loved Pieces
              </h2>
              <p className="mt-1 text-[13px] text-[#7A6F63]">
                Timeless favorites, adored by you.
              </p>
            </div>

            <div className="flex items-center gap-4">
              {activeCategory && (
                <button
                  type="button"
                  onClick={() => setActiveCategory(null)}
                  className="rounded-full border border-[#DFD5C7] px-3 py-1 text-[11px] text-[#6E6357] transition-colors hover:border-[#91744B] hover:text-[#241E18]"
                >
                  Clear filter
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setActiveCategory(null);
                  setShowAllProducts((prev) => !prev);
                }}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#4E4337] transition-colors hover:text-[#91744B]"
              >
                {showAllProducts ? "Show best sellers" : "View all"}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {displayedProducts.map((product) => {
              const isSaved = wishlist.includes(product.id);
              return (
                <article
                  key={product.id}
                  className="group flex flex-col border border-[#EFEAE2] bg-white p-3.5 transition-shadow duration-300 hover:shadow-[0_10px_28px_rgba(36,30,24,0.06)]"
                >
                  <div className="relative aspect-square overflow-hidden bg-[#F7F4EF]">
                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(product)}
                      className="block h-full w-full focus:outline-none"
                      aria-label={`View ${product.name}`}
                    >
                      <img
                        src={product.image}
                        alt={product.alt}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id, product.name)}
                      aria-label={`Save ${product.name} to wishlist`}
                      className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#6E6357] shadow-sm transition-colors hover:text-[#91744B]"
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          isSaved ? "fill-[#91744B] text-[#91744B]" : ""
                        }`}
                      />
                    </button>
                  </div>

                  <div className="mt-3.5 flex flex-1 flex-col">
                    <h3
                      onClick={() => setQuickViewProduct(product)}
                      className="cursor-pointer text-[13.5px] font-medium text-[#241E18] transition-colors hover:text-[#91744B]"
                    >
                      {product.name}
                    </h3>

                    <div className="mt-1 flex items-center gap-1.5">
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: product.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="h-3 w-3 fill-[#E3A939] text-[#E3A939]"
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-[#8C7D6B]">
                        ({product.reviewCount})
                      </span>
                    </div>

                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-[13.5px] font-semibold text-[#241E18]">
                        ${product.price.toFixed(2)}
                      </span>
                      <span className="text-[12px] text-[#A29587] line-through">
                        ${product.compareAtPrice}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => addToCart(product)}
                      className="mt-3.5 w-full bg-[#91744B] py-2.5 text-[10.5px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#7A603B]"
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* 7. Dual Editorial Split Banners */}
        <section className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid grid-cols-1 overflow-hidden md:grid-cols-2">
            {/* Left Promo: Wedding */}
            <div
              id="wedding-promo"
              className="relative flex min-h-[285px] items-center justify-end overflow-hidden bg-[#E7DED1] p-7 sm:min-h-[315px] sm:p-10"
            >
              <img
                src="/images/wedding-banner.jpg"
                alt="Stacked gold and diamond wedding rings on stone pedestal"
                className="absolute inset-0 h-full w-full object-cover object-left"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(231,222,209,0.05) 35%, rgba(231,222,209,0.88) 65%, rgba(231,222,209,0.96) 100%)",
                }}
              />
              <div className="relative z-10 w-[52%] text-left">
                <h2 className="font-serif text-[27px] font-normal leading-[1.12] text-[#241E18] sm:text-[32px]">
                  Crafted
                  <br />
                  for Life&apos;s
                  <br />
                  Special Moments
                </h2>
                <button
                  type="button"
                  onClick={() => handleCategoryClick("wedding")}
                  className="mt-5 inline-flex items-center gap-2 bg-[#91744B] px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#7A603B]"
                >
                  Explore Wedding
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>

            {/* Right Promo: Gifts */}
            <div
              id="gifts-promo"
              className="relative flex min-h-[285px] items-center overflow-hidden bg-[#231812] p-7 sm:min-h-[315px] sm:p-10"
            >
              <img
                src="/images/gift-banner.jpg"
                alt="Delicate diamond pendant necklace and luxury Aurelia gift box"
                className="absolute inset-0 h-full w-full object-cover object-right"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(90deg, rgba(28,19,14,0.88) 0%, rgba(28,19,14,0.55) 45%, rgba(28,19,14,0.08) 78%)",
                }}
              />
              <div className="relative z-10 max-w-[230px] text-left">
                <h2 className="font-serif text-[27px] font-normal leading-[1.12] text-white sm:text-[32px]">
                  A Gift
                  <br />
                  That Lasts
                  <br />
                  Forever
                </h2>
                <button
                  type="button"
                  onClick={() => handleCategoryClick("gifts")}
                  className="mt-5 inline-flex items-center gap-2 bg-white px-5 py-2.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#241E18] transition-colors hover:bg-[#F5EFE6]"
                >
                  Shop Gifts
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>

          {/* 8. Trust / Ethics Strip 2 */}
          <div
            id="values"
            className="grid grid-cols-2 divide-y divide-[#EFE8DD] border border-t-0 border-[#EFE8DD] bg-[#FAF7F2] lg:grid-cols-4 lg:divide-x lg:divide-y-0"
          >
            <div className="flex flex-col items-center px-4 py-6 text-center">
              <Gem className="h-5 w-5 stroke-[1.3] text-[#4E4337]" />
              <p className="mt-2.5 text-[12.5px] font-medium text-[#241E18]">
                Ethically Sourced
              </p>
              <p className="mt-0.5 text-[11px] text-[#7A6F63]">
                Conflict-free diamonds
              </p>
            </div>
            <div className="flex flex-col items-center px-4 py-6 text-center">
              <ShieldCheck className="h-5 w-5 stroke-[1.3] text-[#4E4337]" />
              <p className="mt-2.5 text-[12.5px] font-medium text-[#241E18]">
                Certified Quality
              </p>
              <p className="mt-0.5 text-[11px] text-[#7A6F63]">
                Authenticity guaranteed
              </p>
            </div>
            <div className="flex flex-col items-center px-4 py-6 text-center">
              <Leaf className="h-5 w-5 stroke-[1.3] text-[#4E4337]" />
              <p className="mt-2.5 text-[12.5px] font-medium text-[#241E18]">
                Sustainable Practices
              </p>
              <p className="mt-0.5 text-[11px] text-[#7A6F63]">
                A brighter tomorrow
              </p>
            </div>
            <div className="flex flex-col items-center px-4 py-6 text-center">
              <Smile className="h-5 w-5 stroke-[1.3] text-[#4E4337]" />
              <p className="mt-2.5 text-[12.5px] font-medium text-[#241E18]">
                Trusted by 50K+
              </p>
              <p className="mt-0.5 text-[11px] text-[#7A6F63]">
                Happy customers
              </p>
            </div>
          </div>
        </section>

        {/* 9. Our Story Section */}
        <section
          id="our-story"
          className="mx-auto max-w-[1200px] px-4 py-16 sm:px-6 lg:py-20"
        >
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Left Copy */}
            <div className="lg:col-span-5">
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#8C7D6B]">
                Our Story
              </p>
              <h2 className="mt-2 font-serif text-[34px] font-normal leading-[1.12] text-[#241E18] sm:text-[40px]">
                A Legacy of Grace
                <br />
                and Craftsmanship
              </h2>
              <p className="mt-4 max-w-[400px] text-[13.5px] leading-[1.7] text-[#665B4F]">
                At Aurelia, we believe jewelry is more than an accessory —
                it&apos;s a symbol of love, confidence and life&apos;s most
                beautiful moments. Each piece is thoughtfully designed and
                ethically crafted to be cherished forever.
              </p>
              <a
                href="#community"
                className="mt-6 inline-flex items-center gap-2 bg-[#91744B] px-6 py-3 text-[10.5px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#7A603B]"
              >
                Our Story
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>

            {/* Right Arched Craftsmanship Image + Stamp */}
            <div className="flex flex-col items-center justify-center gap-6 sm:flex-row lg:col-span-7 lg:justify-end">
              <div className="h-[340px] w-[280px] overflow-hidden rounded-t-full bg-[#F4ECE2] shadow-sm sm:h-[385px] sm:w-[325px]">
                <img
                  src="/images/artisan-hands.jpg"
                  alt="Master jeweler hands crafting a gold diamond ring at the workbench"
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-col items-center justify-center px-4">
                <AureliaStamp className="h-[132px] w-[132px]" />
                <p className="mt-7 select-none text-center font-script text-[28px] leading-[1.02] text-[#8A7967]/75">
                  Handcrafted
                  <br />
                  With Love ♡
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 10. Testimonials ("Loved by Thousands") */}
        <section
          id="testimonials"
          className="mx-auto max-w-[1200px] px-4 pb-14 sm:px-6 lg:pb-16"
        >
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#8C7D6B]">
                What Our Customers Say
              </p>
              <h2 className="mt-1 font-serif text-[32px] font-normal text-[#241E18] sm:text-[36px]">
                Loved by Thousands
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setTestimonialIndex(
                    (prev) =>
                      (prev - 1 + testimonials.length) % testimonials.length
                  )
                }
                aria-label="Previous testimonials"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5DDD2] text-[#5C5146] transition-colors hover:border-[#91744B] hover:text-[#91744B]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setTestimonialIndex(
                    (prev) => (prev + 1) % testimonials.length
                  )
                }
                aria-label="Next testimonials"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E5DDD2] text-[#5C5146] transition-colors hover:border-[#91744B] hover:text-[#91744B]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 md:grid-cols-3">
            {visibleTestimonials.map((item) => (
              <article
                key={item.id}
                className="flex items-start gap-4 border border-[#EFEAE2] bg-white p-5 transition-shadow hover:shadow-[0_6px_20px_rgba(36,30,24,0.04)]"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[3px] bg-[#F2EAE0]">
                  <CustomerAvatar
                    name={item.name}
                    avatar={item.avatar}
                    variant={item.avatarVariant}
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[12.5px] leading-[1.55] text-[#3B332B]">
                    {item.quote}
                  </p>
                  <div className="mt-2.5 flex items-center gap-0.5">
                    {Array.from({ length: item.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-3 w-3 fill-[#E3A939] text-[#E3A939]"
                      />
                    ))}
                  </div>
                  <div className="mt-2">
                    <p className="text-[12px] font-semibold text-[#241E18]">
                      {item.name}
                    </p>
                    <p className="text-[10.5px] text-[#8C7D6B]">{item.role}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 11. Social Community Grid */}
        <section
          id="community"
          className="mx-auto max-w-[1200px] px-4 pb-14 sm:px-6 lg:pb-16"
        >
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#8C7D6B]">
                Follow @AureliaJewelry
              </p>
              <h2 className="mt-1 font-serif text-[32px] font-normal text-[#241E18] sm:text-[36px]">
                Join Our Shining Community
              </h2>
            </div>

            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#4E4337] transition-colors hover:text-[#91744B]"
            >
              View on Instagram
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
            {SOCIAL_POSTS.map((post) => (
              <div
                key={post.id}
                className="group relative aspect-square overflow-hidden bg-[#F4EDE4]"
              >
                <img
                  src={post.image}
                  alt={post.alt}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-[#241E18]/60 via-transparent to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <p className="text-[11px] leading-snug text-white">
                    {post.caption}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 12. Newsletter Banner */}
        <section
          id="newsletter"
          className="mx-auto max-w-[1200px] px-4 pb-14 sm:px-6"
        >
          <div className="relative overflow-hidden bg-gradient-to-r from-[#F4ECE2] via-[#F2E8DC] to-[#EDE0D0] px-6 py-10 sm:px-12 sm:py-12">
            {/* Decorative Gift Box on Right */}
            <div className="pointer-events-none absolute bottom-0 right-10 hidden h-full w-[260px] md:block lg:right-28">
              <img
                src="/images/gift-box.jpg"
                alt="Aurelia gift box"
                className="h-full w-full object-cover opacity-90 mix-blend-multiply"
              />
            </div>

            {/* Subtle Script Watermark */}
            <div className="pointer-events-none absolute right-6 top-1/2 hidden -translate-y-1/2 -rotate-6 select-none text-center font-script text-[24px] leading-[1.02] text-[#7D6C5B]/45 lg:block">
              A Brighter
              <br />
              Future,
              <br />
              Together ♡
            </div>

            {/* Left Form */}
            <div className="relative z-10 max-w-[500px]">
              <h2 className="font-serif text-[32px] font-normal leading-tight text-[#241E18] sm:text-[36px]">
                Get Exclusive Offers
              </h2>
              <p className="mt-1.5 text-[13px] text-[#665B4F]">
                Subscribe and be the first to know about new collections,
                special offers and more.
              </p>

              <form
                onSubmit={handleNewsletterSubmit}
                className="mt-5 flex flex-col gap-2.5 sm:flex-row"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  aria-label="Email address"
                  className="flex-1 border border-[#E4DDD3] bg-white px-4 py-2.5 text-[12.5px] text-[#241E18] placeholder:text-[#9D9184] focus:border-[#91744B] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isSubscribing}
                  className="bg-[#91744B] px-6 py-2.5 text-[10.5px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#7A603B] disabled:opacity-60"
                >
                  {isSubscribing ? "Sending..." : "Subscribe"}
                </button>
              </form>

              {newsletterMessage && (
                <p className="mt-2.5 flex items-center gap-1.5 text-[12px] text-[#5C4F42]">
                  <Check className="h-3.5 w-3.5 text-[#91744B]" />
                  {newsletterMessage}
                </p>
              )}
            </div>
          </div>
        </section>
      </main>

      {/* 13. Footer */}
      <footer
        id="footer"
        className="border-t border-[#ECE4D8] bg-[#FAF7F2] pt-14 pb-8"
      >
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
            {/* Brand Column */}
            <div className="lg:col-span-5">
              <div className="inline-flex flex-col items-center">
                <span className="font-serif text-[22px] font-medium leading-none tracking-[0.26em] text-[#241E18]">
                  AURELIA
                </span>
                <span className="mt-1 text-[7.5px] font-medium uppercase tracking-[0.34em] text-[#7D7061]">
                  FINE JEWELRY
                </span>
              </div>
              <p className="mt-3.5 max-w-[260px] text-[12.5px] leading-relaxed text-[#6E6357]">
                Timeless jewelry for a more beautiful you.
              </p>
              <SocialBrandsRow />
            </div>

            {/* Link Columns */}
            {FOOTER_COLUMNS.map((col, idx) => (
              <div
                key={col.title}
                className={
                  idx === 0
                    ? "lg:col-span-2"
                    : idx === 1
                    ? "lg:col-span-2"
                    : "lg:col-span-3"
                }
              >
                <h3 className="text-[12.5px] font-semibold text-[#241E18]">
                  {col.title}
                </h3>
                <ul className="mt-3.5 space-y-2 text-[12.5px] text-[#6E6357]">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <a
                        href={link.href}
                        className="transition-colors hover:text-[#91744B]"
                      >
                        {link.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#EAE2D6] pt-6 text-[11.5px] text-[#8C7D6B] sm:flex-row">
            <p>&copy; 2026 Aurelia Jewelry. All rights reserved.</p>
            <p>Made with ♡ for a more beautiful world</p>
          </div>
        </div>
      </footer>

      {/* Interactive Toast */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 border border-[#E5DDD2] bg-[#241E18] px-4 py-2.5 text-[12.5px] text-white shadow-lg">
          <Check className="h-3.5 w-3.5 text-[#E3A939]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Search Overlay */}
      {isSearchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-[#241E18]/45 px-4 pt-20 backdrop-blur-[2px]">
          <div className="w-full max-w-[600px] border border-[#E8DFD3] bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EFEAE2] pb-3">
              <div className="flex flex-1 items-center gap-3">
                <Search className="h-4 w-4 text-[#8C7D6B]" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search rings, necklaces, earrings, bracelets..."
                  className="w-full text-[13.5px] text-[#241E18] placeholder:text-[#9D9184] focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => setIsSearchOpen(false)}
                aria-label="Close search"
                className="p-1 text-[#6E6357] hover:text-[#241E18]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 max-h-[340px] space-y-3 overflow-y-auto">
              {searchResults.length === 0 ? (
                <p className="py-6 text-center text-[13px] text-[#7A6F63]">
                  No pieces matched &ldquo;{searchQuery}&rdquo;.
                </p>
              ) : (
                searchResults.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-4 border border-[#F2EDE5] p-2.5"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={item.image}
                        alt={item.alt}
                        className="h-12 w-12 bg-[#F7F4EF] object-cover"
                      />
                      <div>
                        <p className="text-[13px] font-medium text-[#241E18]">
                          {item.name}
                        </p>
                        <p className="text-[11.5px] text-[#8C7D6B]">
                          ${item.price.toFixed(2)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(item);
                        setIsSearchOpen(false);
                      }}
                      className="bg-[#91744B] px-3.5 py-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-white hover:bg-[#7A603B]"
                    >
                      Add
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Quick View Modal */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#241E18]/50 px-4 backdrop-blur-[2px]">
          <div className="relative grid w-full max-w-[740px] grid-cols-1 overflow-hidden border border-[#E8DFD3] bg-white shadow-2xl sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setQuickViewProduct(null)}
              aria-label="Close quick view"
              className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-[#4E4337] hover:text-[#241E18]"
            >
              <X className="h-4 w-4" />
            </button>
            <div className="aspect-square bg-[#F7F4EF]">
              <img
                src={quickViewProduct.image}
                alt={quickViewProduct.alt}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col justify-center p-7">
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#8C7D6B]">
                {quickViewProduct.material}
              </p>
              <h3 className="mt-2 font-serif text-[28px] leading-tight text-[#241E18]">
                {quickViewProduct.name}
              </h3>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-[16px] font-semibold text-[#241E18]">
                  ${quickViewProduct.price.toFixed(2)}
                </span>
                <span className="text-[13px] text-[#A29587] line-through">
                  ${quickViewProduct.compareAtPrice}
                </span>
              </div>
              <p className="mt-4 text-[13px] leading-relaxed text-[#665B4F]">
                {quickViewProduct.description}
              </p>
              <button
                type="button"
                onClick={() => {
                  addToCart(quickViewProduct);
                  setQuickViewProduct(null);
                  setIsCartOpen(true);
                }}
                className="mt-6 w-full bg-[#91744B] py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#7A603B]"
              >
                Add to Bag
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Shopping Bag Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-[#241E18]/45 backdrop-blur-[2px]">
          <div className="flex h-full w-full max-w-[400px] flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EFEAE2] px-6 py-4">
              <div>
                <h2 className="font-serif text-[22px] text-[#241E18]">
                  {orderConfirmation
                    ? "Order Confirmed"
                    : isCheckoutOpen
                    ? "Checkout"
                    : "Your Bag"}
                </h2>
                <p className="text-[11.5px] text-[#8C7D6B]">
                  {orderConfirmation
                    ? `Reference ${orderConfirmation.id}`
                    : cartSubtotal >= 100
                    ? "Complimentary shipping unlocked"
                    : `Add $${Math.max(0, 100 - cartSubtotal).toFixed(0)} more for free shipping`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsCartOpen(false);
                  setIsCheckoutOpen(false);
                }}
                aria-label="Close bag"
                className="p-1 text-[#6E6357] hover:text-[#241E18]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              {orderConfirmation ? (
                <div className="space-y-4 border border-[#EAE1D5] bg-[#FAF7F2] p-5">
                  <div className="flex items-center gap-2 text-[#91744B]">
                    <Check className="h-5 w-5" />
                    <span className="text-[12px] font-semibold uppercase tracking-[0.14em]">
                      Thank You, {orderConfirmation.customerName}
                    </span>
                  </div>
                  <p className="text-[12.5px] leading-relaxed text-[#5C5146]">
                    Your order{" "}
                    <span className="font-semibold text-[#241E18]">
                      {orderConfirmation.id}
                    </span>{" "}
                    has been recorded. A confirmation will be sent to{" "}
                    <span className="font-medium text-[#241E18]">
                      {orderConfirmation.customerEmail}
                    </span>
                    .
                  </p>
                  <div className="space-y-1.5 border-t border-[#E6DDD0] pt-3 text-[12px]">
                    {orderConfirmation.items.map((item) => (
                      <div
                        key={item.productId}
                        className="flex justify-between text-[#4E4337]"
                      >
                        <span>
                          {item.name} × {item.quantity}
                        </span>
                        <span>${item.lineTotal.toFixed(2)}</span>
                      </div>
                    ))}
                    <div className="flex justify-between pt-1 text-[#6E6357]">
                      <span>Shipping</span>
                      <span>
                        {orderConfirmation.shipping === 0
                          ? "Complimentary"
                          : `$${orderConfirmation.shipping.toFixed(2)}`}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#E6DDD0] pt-2 font-semibold text-[#241E18]">
                      <span>Total Paid</span>
                      <span>${orderConfirmation.total.toFixed(2)}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setOrderConfirmation(null);
                      setIsCartOpen(false);
                    }}
                    className="w-full bg-[#91744B] py-2.5 text-[10.5px] font-medium uppercase tracking-[0.18em] text-white hover:bg-[#7A603B]"
                  >
                    Continue Shopping
                  </button>
                </div>
              ) : isCheckoutOpen ? (
                <form
                  id="checkout-form"
                  onSubmit={handleCheckoutSubmit}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#6E6357]">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Priya Sharma"
                      className="mt-1.5 w-full border border-[#E4DDD3] px-3.5 py-2.5 text-[13px] text-[#241E18] focus:border-[#91744B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#6E6357]">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      placeholder="priya@example.com"
                      className="mt-1.5 w-full border border-[#E4DDD3] px-3.5 py-2.5 text-[13px] text-[#241E18] focus:border-[#91744B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium uppercase tracking-[0.14em] text-[#6E6357]">
                      Shipping Address
                    </label>
                    <textarea
                      rows={3}
                      required
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="240 Mercer Street, Suite 4B, New York, NY 10012"
                      className="mt-1.5 w-full border border-[#E4DDD3] px-3.5 py-2.5 text-[13px] text-[#241E18] focus:border-[#91744B] focus:outline-none"
                    />
                  </div>
                  {checkoutError && (
                    <p className="text-[12px] text-red-700">{checkoutError}</p>
                  )}
                </form>
              ) : cart.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <ShoppingBag className="h-9 w-9 stroke-[1.2] text-[#B8AA99]" />
                  <p className="mt-3 font-serif text-[20px] text-[#241E18]">
                    Your bag is empty
                  </p>
                  <p className="mt-1 text-[12.5px] text-[#7A6F63]">
                    Explore our most loved pieces to begin your collection.
                  </p>
                </div>
              ) : (
                cart.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex gap-3.5 border-b border-[#F2EDE5] pb-4"
                  >
                    <img
                      src={product.image}
                      alt={product.alt}
                      className="h-20 w-20 shrink-0 bg-[#F7F4EF] object-cover"
                    />
                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-[13px] font-medium text-[#241E18]">
                            {product.name}
                          </p>
                          <p className="text-[12px] text-[#7A6F63]">
                            ${product.price.toFixed(2)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, -quantity)}
                          aria-label={`Remove ${product.name}`}
                          className="text-[#9D9184] hover:text-[#241E18]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-2 inline-flex w-fit items-center border border-[#E5DDD2]">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, -1)}
                          aria-label="Decrease quantity"
                          className="px-2 py-1 text-[#5C5146] hover:bg-[#F8F4EE]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-3 text-[12px] font-medium">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, 1)}
                          aria-label="Increase quantity"
                          className="px-2 py-1 text-[#5C5146] hover:bg-[#F8F4EE]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && !orderConfirmation && (
              <div className="border-t border-[#EFEAE2] bg-[#FAF7F2] p-6">
                <div className="flex items-center justify-between text-[13.5px]">
                  <span className="text-[#6E6357]">Subtotal</span>
                  <span className="font-semibold text-[#241E18]">
                    ${cartSubtotal.toFixed(2)}
                  </span>
                </div>
                {isCheckoutOpen ? (
                  <div className="mt-4 flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => setIsCheckoutOpen(false)}
                      className="border border-[#D8CEC0] px-4 py-3 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#5C5146] hover:border-[#91744B]"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      form="checkout-form"
                      disabled={isSubmittingOrder}
                      className="flex-1 bg-[#91744B] py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#7A603B] disabled:opacity-60"
                    >
                      {isSubmittingOrder ? "Placing Order..." : "Place Order"}
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setCheckoutError(null);
                      setIsCheckoutOpen(true);
                    }}
                    className="mt-4 w-full bg-[#91744B] py-3 text-[11px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#7A603B]"
                  >
                    Checkout
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
