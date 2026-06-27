# ──────────────────────────────────────────────
# Medipot Backend — Production Dockerfile
# Multi-stage build for minimal image size
# ──────────────────────────────────────────────

FROM node:20-alpine AS builder

WORKDIR /app

# Install dependencies first (layer caching)
COPY package*.json ./
RUN npm ci --only=production

# Copy application code
COPY . .

# ──────────────────────────────────────────────
FROM node:20-alpine AS runtime

# Security: run as non-root user
RUN addgroup -g 1001 -S medipot && \
    adduser -S medipot -u 1001 -G medipot

WORKDIR /app

# Copy from builder
COPY --from=builder --chown=medipot:medipot /app ./

# Switch to non-root user
USER medipot

# Expose port
EXPOSE 5000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD wget --no-verbose --tries=1 --spider http://localhost:5000/api || exit 1

# Start server
CMD ["node", "src/server.js"]
