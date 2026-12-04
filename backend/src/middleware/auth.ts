import type { Request, Response, NextFunction } from "express";
import type { User } from "@supabase/supabase-js";
import { supabaseAdmin } from "../config/supabase";
import { ensureUserProfile } from "../lib/ensureUserProfile";

declare global {
  namespace Express {
    interface Request {
      user?: User;
      accessToken?: string;
    }
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) return null;
  const token = header.slice("Bearer ".length).trim();
  return token.length > 0 ? token : null;
}

export async function optionalAuth(
  req: Request,
  _res: Response,
  next: NextFunction,
) {
  const token = extractBearerToken(req);
  if (!token) return next();

  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (!error && data?.user) {
      await ensureUserProfile(data.user);
      req.user = data.user;
      req.accessToken = token;
    }
  } catch {
    // Fail open for optional auth routes
  }

  next();
}

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: "Missing authorization token." });
    return;
  }

  try {
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data?.user) {
      res.status(401).json({ error: "Invalid or expired session." });
      return;
    }

    await ensureUserProfile(data.user);
    req.user = data.user;
    req.accessToken = token;
    next();
  } catch (err) {
    console.error("[auth] Verification error:", err);
    res.status(500).json({ error: "Failed to verify session." });
  }
}

export async function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (!req.user) {
    res.status(401).json({ error: "Authentication required." });
    return;
  }

  const { data, error } = await supabaseAdmin
    .from("profiles")
    .select("role")
    .eq("id", req.user.id)
    .maybeSingle();

  if (error) {
    res.status(500).json({ error: "Failed to verify admin role." });
    return;
  }

  if (data?.role !== "admin") {
    res.status(403).json({ error: "Admin access required." });
    return;
  }

  next();
}
