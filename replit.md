# Riiverse & TVii+ Project

## Overview

This is a full-stack web application inspired by Nintendo's Wii U social platform, featuring Riiverse (social networking) and TVii+ (streaming service). The project is built with a modern tech stack including React, TypeScript, Express, and PostgreSQL, designed to recreate the Nintendo Wii U experience in a web environment.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: TanStack Query for server state
- **Routing**: Wouter for client-side routing
- **UI Components**: Radix UI primitives with custom Nintendo-inspired theming
- **Build Tool**: Vite for development and production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript (ESM modules)
- **Authentication**: Passport.js with local strategy and session management
- **API Design**: RESTful endpoints with proper error handling
- **Content Moderation**: Custom ModBot system for automatic content filtering

### Database Architecture
- **Database**: PostgreSQL (configured for Neon serverless)
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema**: Comprehensive schema covering users, posts, comments, warnings, activities, and TV shows
- **Session Storage**: PostgreSQL-based session store using connect-pg-simple

## Key Components

### Authentication System
- Session-based authentication with secure password hashing (scrypt)
- User registration and login with form validation
- Protected routes and middleware for authorization
- Multi-language support for user interfaces

### Riiverse Social Platform
- Post creation with content validation
- Comment system with nested interactions
- Automatic moderation system (ModBot)
- User warnings and ban system
- Activity feeds and community features

### TVii+ Streaming Service
- Featured content display
- Content categorization (Gaming, Movies, TV Shows, Kids)
- Continue watching functionality
- Recommendation system
- Watchlist management

### Moderation System
- Automated content filtering for inappropriate content
- Progressive warning system (5 warnings = 1 day ban, 7 = 1 week, 8 = 1 month, 9+ = permanent)
- Multi-language moderation with French as default
- Real-time content checking before post publication

## Data Flow

1. **User Authentication**: Users register/login → Session created → JWT-like session management
2. **Content Creation**: User creates post → ModBot validation → Database storage → Real-time updates
3. **Social Interactions**: Comments, likes, shares → Activity generation → Feed updates
4. **Moderation**: Content flagged → ModBot analysis → Warning system → Potential user sanctions
5. **TV Content**: Browse content → Add to watchlist → Track progress → Generate recommendations

## External Dependencies

### Core Dependencies
- **@neondatabase/serverless**: PostgreSQL database connection
- **drizzle-orm**: Type-safe database operations
- **passport**: Authentication middleware
- **express-session**: Session management
- **connect-pg-simple**: PostgreSQL session storage

### Frontend Dependencies
- **@tanstack/react-query**: Server state management
- **@radix-ui/***: Accessible UI components
- **tailwindcss**: Utility-first CSS framework
- **wouter**: Lightweight routing
- **react-hook-form**: Form handling with validation

### Development Dependencies
- **tsx**: TypeScript execution
- **esbuild**: Fast bundling for production
- **vite**: Development server and build tool

## Deployment Strategy

### Development
- Uses Vite dev server with hot module replacement
- Express server runs on tsx for TypeScript support
- Database migrations handled by Drizzle Kit
- Replit-specific plugins for development environment

### Production
- Vite builds static assets to `dist/public`
- Express server bundled with esbuild to `dist/index.js`
- PostgreSQL database with connection pooling
- Session-based authentication with secure cookies
- Static file serving from Express in production

### Database Management
- Schema defined in `shared/schema.ts`
- Migrations in `db/migrations/`
- Seeding script for initial data
- Environment-based configuration

## Changelog

```
Changelog:
- July 04, 2025. Initial setup
- July 04, 2025. Added console-specific pages (Wii U, 3DS, Wii) with official logos
- July 04, 2025. Integrated official Home logo (minimalist face design)
- July 04, 2025. Updated navigation for unified account system
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```