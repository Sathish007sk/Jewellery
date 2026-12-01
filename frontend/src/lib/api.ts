import type { CategoryItem, ProductItem, TestimonialItem } from "@/data/jewelry";

export interface CartItemResponse {
  product: ProductItem;
  quantity: number;
  lineTotal: number;
}

export interface CartResponse {
  items: CartItemResponse[];
  itemCount: number;
  subtotal: number;
  freeShippingThreshold: number;
  qualifiesForFreeShipping: boolean;
}

export interface OrderRecord {
  id: string;
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
  items: Array<{
    productId: string;
    name: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
  }>;
  subtotal: number;
  shipping: number;
  total: number;
  status: string;
  createdAt: string;
}

const SESSION_STORAGE_KEY = "aurelia_session_id";

function getClientSessionId(): string {
  if (typeof window === "undefined") return "guest-default";
  let existing = window.localStorage.getItem(SESSION_STORAGE_KEY);
  if (!existing) {
    existing =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    window.localStorage.setItem(SESSION_STORAGE_KEY, existing);
  }
  return existing;
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  headers.set("x-session-id", getClientSessionId());
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(path, {
    ...init,
    headers,
    cache: "no-store",
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(
      typeof data?.error === "string" ? data.error : `Request failed (${response.status})`
    );
  }
  return data as T;
}

export function fetchProducts(params?: {
  category?: string | null;
  search?: string;
  bestSellers?: boolean;
}) {
  const qs = new URLSearchParams();
  if (params?.category) qs.set("category", params.category);
  if (params?.search) qs.set("search", params.search);
  if (params?.bestSellers) qs.set("bestSellers", "true");
  const query = qs.toString();
  return apiFetch<{ products: ProductItem[]; total: number }>(
    `/api/products${query ? `?${query}` : ""}`
  );
}

export function fetchCategories() {
  return apiFetch<{ categories: CategoryItem[] }>("/api/categories");
}

export function fetchTestimonials() {
  return apiFetch<{ testimonials: TestimonialItem[] }>("/api/testimonials");
}

export function fetchCart() {
  return apiFetch<CartResponse>("/api/cart");
}

export function addItemToCart(productId: string, quantity = 1) {
  return apiFetch<CartResponse>("/api/cart", {
    method: "POST",
    body: JSON.stringify({ productId, quantity }),
  });
}

export function updateCartItemQuantity(productId: string, quantity: number) {
  return apiFetch<CartResponse>(`/api/cart/${encodeURIComponent(productId)}`, {
    method: "PATCH",
    body: JSON.stringify({ quantity }),
  });
}

export function fetchWishlist() {
  return apiFetch<{ productIds: string[] }>("/api/wishlist");
}

export function toggleWishlistItem(productId: string) {
  return apiFetch<{ productIds: string[]; saved: boolean }>(
    "/api/wishlist/toggle",
    {
      method: "POST",
      body: JSON.stringify({ productId }),
    }
  );
}

export function placeOrder(payload: {
  customerName: string;
  customerEmail: string;
  shippingAddress: string;
}) {
  return apiFetch<{ order: OrderRecord }>("/api/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function subscribeNewsletter(email: string) {
  return apiFetch<{
    subscribed: boolean;
    alreadySubscribed: boolean;
    message: string;
  }>("/api/newsletter", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}
