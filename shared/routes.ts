import { z } from 'zod';
import { insertUserSchema, insertWatchlistSchema, users, watchlist } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
};

export const api = {
  auth: {
    register: {
      method: 'POST' as const,
      path: '/api/register' as const,
      input: insertUserSchema,
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
      }
    },
    login: {
      method: 'POST' as const,
      path: '/api/login' as const,
      input: insertUserSchema,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    },
    me: {
      method: 'GET' as const,
      path: '/api/me' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      }
    },
    logout: {
      method: 'POST' as const,
      path: '/api/logout' as const,
      responses: {
        200: z.object({ message: z.string() }),
      }
    }
  },
  watchlist: {
    list: {
      method: 'GET' as const,
      path: '/api/watchlist' as const,
      responses: {
        200: z.array(z.custom<typeof watchlist.$inferSelect>()),
        401: errorSchemas.unauthorized,
      }
    },
    add: {
      method: 'POST' as const,
      path: '/api/watchlist' as const,
      input: z.object({
        movieId: z.number(),
        title: z.string(),
        posterPath: z.string().optional().nullable(),
      }),
      responses: {
        201: z.custom<typeof watchlist.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      }
    },
    remove: {
      method: 'DELETE' as const,
      path: '/api/watchlist/:movieId' as const,
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      }
    }
  },
  movies: {
    trending: {
      method: 'GET' as const,
      path: '/api/movies/trending' as const,
      responses: {
        200: z.any(),
      }
    },
    popular: {
      method: 'GET' as const,
      path: '/api/movies/popular' as const,
      responses: {
        200: z.any(),
      }
    },
    search: {
      method: 'GET' as const,
      path: '/api/movies/search' as const,
      input: z.object({
        q: z.string().optional(),
      }).optional(),
      responses: {
        200: z.any(),
      }
    },
    details: {
      method: 'GET' as const,
      path: '/api/movies/:id' as const,
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}