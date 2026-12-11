# syntax=docker/dockerfile:1

# ==============================
# Dependencies
# ==============================

FROM node:22-alpine AS deps

WORKDIR /app

# Installed in their own layer so code changes reuse the cache.
COPY package.json package-lock.json ./
RUN npm ci

# ==============================
# Build
# ==============================

FROM node:22-alpine AS build

WORKDIR /app

# NEXT_PUBLIC_ variables are inlined into the browser bundle at build time,
# so the Clerk publishable key (public by design) is a build argument.
ARG NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
ENV NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=$NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY

# Makes next.config.ts emit a self-contained server (see output there).
ENV NEXT_OUTPUT=standalone
ENV NEXT_TELEMETRY_DISABLED=1

COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# ==============================
# Runtime
# ==============================

FROM node:22-alpine

WORKDIR /app

RUN adduser -D -H -u 10001 app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
# Docker overwrites HOSTNAME with the container id at run time, which would
# make the server listen on that address only: Compose sets it again.
ENV HOSTNAME=0.0.0.0

COPY --from=build --chown=app:app /app/.next/standalone ./
COPY --from=build --chown=app:app /app/.next/static ./.next/static

USER app

EXPOSE 3000

CMD ["node", "server.js"]
