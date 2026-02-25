import { db } from "./db";
import { users, watchlist, type InsertUser, type User, type InsertWatchlist, type WatchlistItem } from "@shared/schema";
import { eq, and } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  getWatchlist(userId: number): Promise<WatchlistItem[]>;
  addToWatchlist(item: InsertWatchlist): Promise<WatchlistItem>;
  removeFromWatchlist(userId: number, movieId: number): Promise<void>;
  isInWatchlist(userId: number, movieId: number): Promise<boolean>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async getWatchlist(userId: number): Promise<WatchlistItem[]> {
    return await db.select().from(watchlist).where(eq(watchlist.userId, userId));
  }

  async addToWatchlist(item: InsertWatchlist): Promise<WatchlistItem> {
    const [added] = await db.insert(watchlist).values(item).returning();
    return added;
  }

  async removeFromWatchlist(userId: number, movieId: number): Promise<void> {
    await db.delete(watchlist).where(and(eq(watchlist.userId, userId), eq(watchlist.movieId, movieId)));
  }

  async isInWatchlist(userId: number, movieId: number): Promise<boolean> {
    const items = await db.select().from(watchlist).where(and(eq(watchlist.userId, userId), eq(watchlist.movieId, movieId)));
    return items.length > 0;
  }
}

export const storage = new DatabaseStorage();