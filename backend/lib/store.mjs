import { MongoClient } from "mongodb";
import {
  SEED_CATEGORIES,
  SEED_PRODUCTS,
  SEED_TESTIMONIALS,
} from "./seedData.mjs";

const STORE_ID = "main";
const DATABASE_NAME = process.env.MONGODB_DB || "jewellery";
const COLLECTION_NAME = "app_state";

let client;
let connectionPromise;
let writeQueue = Promise.resolve();

function createInitialStore() {
  return {
    categories: SEED_CATEGORIES,
    products: SEED_PRODUCTS,
    testimonials: SEED_TESTIMONIALS,
    carts: {},
    wishlists: {},
    orders: [],
    subscribers: [],
  };
}

async function getCollection() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI must be set to connect to MongoDB Atlas");
  }

  if (!client) {
    client = new MongoClient(uri);
    connectionPromise = client.connect();
  }

  await connectionPromise;
  return client.db(DATABASE_NAME).collection(COLLECTION_NAME);
}

async function getStoreDocument(collection) {
  try {
    await collection.updateOne(
      { _id: STORE_ID },
      { $setOnInsert: { ...createInitialStore(), revision: 0 } },
      { upsert: true }
    );
  } catch (error) {
    if (error?.code !== 11000) {
      throw error;
    }
  }

  const document = await collection.findOne({ _id: STORE_ID });
  if (!document) {
    throw new Error("MongoDB store document was not available after initialization");
  }
  return document;
}

function toStore(document) {
  return {
    categories: document.categories ?? SEED_CATEGORIES,
    products: document.products ?? SEED_PRODUCTS,
    testimonials: document.testimonials ?? SEED_TESTIMONIALS,
    carts: document.carts ?? {},
    wishlists: document.wishlists ?? {},
    orders: document.orders ?? [],
    subscribers: document.subscribers ?? [],
  };
}

export async function readStore() {
  const collection = await getCollection();
  const document = await getStoreDocument(collection);
  return toStore(document);
}

async function mutateStoreInMongo(mutator) {
  const collection = await getCollection();

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const document = await getStoreDocument(collection);
    const store = toStore(document);
    const result = await mutator(store);
    const revision = document.revision ?? 0;
    const update = await collection.replaceOne(
      { _id: STORE_ID, revision },
      { ...store, _id: STORE_ID, revision: revision + 1 }
    );

    if (update.matchedCount === 1) {
      return result;
    }
  }

  throw new Error("MongoDB store update conflicted too many times");
}

export function mutateStore(mutator) {
  const operation = writeQueue.then(() => mutateStoreInMongo(mutator));
  writeQueue = operation.catch(() => {});
  return operation;
}

export function getSessionId(req) {
  const header = req.headers["x-session-id"];
  if (typeof header === "string" && header.trim().length > 0) {
    return header.trim().slice(0, 64);
  }
  return "guest-default";
}
