import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";

import { scrypt, randomBytes, timingSafeEqual } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync(password, salt, 64)) as Buffer;
  return `${buf.toString("hex")}.${salt}`;
}

async function comparePasswords(supplied: string, stored: string) {
  const [hashed, salt] = stored.split(".");
  const hashedBuf = Buffer.from(hashed, "hex");
  const suppliedBuf = (await scryptAsync(supplied, salt, 64)) as Buffer;
  return timingSafeEqual(hashedBuf, suppliedBuf);
}

declare module 'express-session' {
  interface SessionData {
    userId: number;
  }
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.use(session({
    secret: process.env.SESSION_SECRET || 'secret',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false } // HTTP only for local dev
  }));

  const requireAuth = (req: Request, res: Response, next: NextFunction) => {
    if (!req.session.userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    next();
  };

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existing = await storage.getUserByUsername(input.username);
      if (existing) {
        return res.status(400).json({ message: "Username exists", field: "username" });
      }
      const hashedPassword = await hashPassword(input.password);
      const user = await storage.createUser({ username: input.username, password: hashedPassword });
      req.session.userId = user.id;
      res.status(201).json(user);
    } catch (e) {
      if (e instanceof z.ZodError) return res.status(400).json({ message: e.errors[0].message, field: e.errors[0].path.join('.') });
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByUsername(input.username);
      if (!user || !(await comparePasswords(input.password, user.password))) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      req.session.userId = user.id;
      res.status(200).json(user);
    } catch (e) {
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.get(api.auth.me.path, requireAuth, async (req, res) => {
    const user = await storage.getUser(req.session.userId!);
    if (!user) return res.status(401).json({ message: "Unauthorized" });
    res.status(200).json(user);
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {
      res.status(200).json({ message: "Logged out" });
    });
  });

  app.get(api.watchlist.list.path, requireAuth, async (req, res) => {
    const items = await storage.getWatchlist(req.session.userId!);
    res.status(200).json(items);
  });

  app.post(api.watchlist.add.path, requireAuth, async (req, res) => {
    try {
      const input = api.watchlist.add.input.parse(req.body);
      const exists = await storage.isInWatchlist(req.session.userId!, input.movieId);
      if (exists) {
         return res.status(400).json({ message: "Already in watchlist" });
      }
      const added = await storage.addToWatchlist({
        userId: req.session.userId!,
        ...input,
      });
      res.status(201).json(added);
    } catch (e) {
      if (e instanceof z.ZodError) return res.status(400).json({ message: e.errors[0].message });
      res.status(500).json({ message: "Internal error" });
    }
  });

  app.delete(api.watchlist.remove.path, requireAuth, async (req, res) => {
    await storage.removeFromWatchlist(req.session.userId!, Number(req.params.movieId));
    res.status(204).end();
  });

  const TMDB_BASE = 'https://api.themoviedb.org/3';
  
  const fetchTMDB = async (path: string, queryParams: URLSearchParams = new URLSearchParams()) => {
    const apiKey = process.env.TMDB_API_KEY;
    if (!apiKey) throw new Error("TMDB_API_KEY is not set in environment variables.");
    
    queryParams.append('api_key', apiKey);
    const url = `${TMDB_BASE}${path}?${queryParams.toString()}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`TMDB Error: ${response.statusText}`);
    return await response.json();
  };

  app.get(api.movies.trending.path, async (req, res) => {
    try {
      const data = await fetchTMDB('/trending/movie/day');
      res.status(200).json(data);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.get(api.movies.popular.path, async (req, res) => {
    try {
      const data = await fetchTMDB('/movie/popular');
      res.status(200).json(data);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.get(api.movies.search.path, async (req, res) => {
    try {
      const q = req.query.q as string;
      if (!q) return res.status(200).json({ results: [] });
      const params = new URLSearchParams({ query: q });
      const data = await fetchTMDB('/search/movie', params);
      res.status(200).json(data);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  app.get(api.movies.details.path, async (req, res) => {
    try {
      const params = new URLSearchParams({ append_to_response: 'videos,credits' });
      const data = await fetchTMDB(`/movie/${req.params.id}`, params);
      res.status(200).json(data);
    } catch (e: any) {
      res.status(500).json({ message: e.message });
    }
  });

  return httpServer;
}