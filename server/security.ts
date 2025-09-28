// Security utilities for account lockout and rate limiting
import { Request } from "express";

interface LoginAttempt {
  attempts: number;
  lastAttempt: Date;
  lockedUntil?: Date;
}

// In-memory store for failed login attempts
const failedLoginAttempts = new Map<string, LoginAttempt>();

const MAX_LOGIN_ATTEMPTS = 5;
const LOCKOUT_DURATION = 15 * 60 * 1000; // 15 minutes
const ATTEMPT_WINDOW = 15 * 60 * 1000; // 15 minutes

/**
 * Get the client IP address from request
 */
export function getClientIP(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  const clientIP = typeof forwarded === 'string' 
    ? forwarded.split(',')[0].trim()
    : req.connection.remoteAddress || req.socket.remoteAddress || 'unknown';
  
  return clientIP;
}

/**
 * Check if an IP address is currently locked out
 */
export function isIPLocked(ip: string): boolean {
  const attempt = failedLoginAttempts.get(ip);
  
  if (!attempt) return false;
  
  if (attempt.lockedUntil && attempt.lockedUntil > new Date()) {
    return true;
  }
  
  // Clear expired lockout
  if (attempt.lockedUntil && attempt.lockedUntil <= new Date()) {
    failedLoginAttempts.delete(ip);
    return false;
  }
  
  return false;
}

/**
 * Record a failed login attempt
 */
export function recordFailedAttempt(ip: string): void {
  const now = new Date();
  const attempt = failedLoginAttempts.get(ip);
  
  if (!attempt) {
    failedLoginAttempts.set(ip, {
      attempts: 1,
      lastAttempt: now
    });
    return;
  }
  
  // Reset attempts if too much time has passed
  const timeSinceLastAttempt = now.getTime() - attempt.lastAttempt.getTime();
  if (timeSinceLastAttempt > ATTEMPT_WINDOW) {
    failedLoginAttempts.set(ip, {
      attempts: 1,
      lastAttempt: now
    });
    return;
  }
  
  attempt.attempts++;
  attempt.lastAttempt = now;
  
  // Lock account if too many attempts
  if (attempt.attempts >= MAX_LOGIN_ATTEMPTS) {
    attempt.lockedUntil = new Date(now.getTime() + LOCKOUT_DURATION);
  }
  
  failedLoginAttempts.set(ip, attempt);
}

/**
 * Clear failed attempts for an IP (after successful login)
 */
export function clearFailedAttempts(ip: string): void {
  failedLoginAttempts.delete(ip);
}

/**
 * Get remaining lockout time in minutes
 */
export function getRemainingLockoutTime(ip: string): number {
  const attempt = failedLoginAttempts.get(ip);
  
  if (!attempt || !attempt.lockedUntil) return 0;
  
  const remaining = attempt.lockedUntil.getTime() - new Date().getTime();
  return Math.max(0, Math.ceil(remaining / (1000 * 60)));
}

/**
 * Sanitize user input to prevent injection attacks
 */
export function sanitizeInput(input: string): string {
  if (typeof input !== 'string') return '';
  
  return input
    .trim()
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove script tags
    .replace(/javascript:/gi, '') // Remove javascript: protocols
    .replace(/on\w+\s*=/gi, '') // Remove event handlers
    .substring(0, 1000); // Limit length
}

/**
 * Validate that a string contains only safe characters for usernames
 */
export function isValidUsername(username: string): boolean {
  if (!username || typeof username !== 'string') return false;
  
  // Allow letters, numbers, hyphens, underscores
  const usernameRegex = /^[a-zA-Z0-9_-]{3,20}$/;
  return usernameRegex.test(username);
}

/**
 * Check if email has a valid format
 */
export function isValidEmail(email: string): boolean {
  if (!email || typeof email !== 'string') return false;
  
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email) && email.length <= 100;
}

/**
 * Check password strength
 */
export function isStrongPassword(password: string): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  
  if (!password || typeof password !== 'string') {
    return { valid: false, errors: ['Mot de passe requis'] };
  }
  
  if (password.length < 8) {
    errors.push('Le mot de passe doit contenir au moins 8 caractères');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins une majuscule');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins une minuscule');
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins un chiffre');
  }
  
  if (!/[^A-Za-z0-9]/.test(password)) {
    errors.push('Le mot de passe doit contenir au moins un caractère spécial');
  }
  
  if (password.length > 128) {
    errors.push('Le mot de passe ne peut pas dépasser 128 caractères');
  }
  
  return { valid: errors.length === 0, errors };
}

/**
 * Clean up expired lockouts periodically
 */
export function cleanupExpiredLockouts(): void {
  const now = new Date();
  
  for (const [ip, attempt] of Array.from(failedLoginAttempts.entries())) {
    if (attempt.lockedUntil && attempt.lockedUntil <= now) {
      failedLoginAttempts.delete(ip);
    }
    
    // Also clean up old attempts that are outside the window
    const timeSinceLastAttempt = now.getTime() - attempt.lastAttempt.getTime();
    if (timeSinceLastAttempt > ATTEMPT_WINDOW * 2) {
      failedLoginAttempts.delete(ip);
    }
  }
}

// Clean up expired lockouts every 5 minutes
setInterval(cleanupExpiredLockouts, 5 * 60 * 1000);