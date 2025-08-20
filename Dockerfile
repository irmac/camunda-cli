# Multi-stage build for smaller final image
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install ALL dependencies including dev dependencies for build
RUN npm ci

# Copy source code and build
COPY . .
RUN npm run build

# Final runtime image
FROM node:18-alpine

WORKDIR /app

# Install only production dependencies
COPY package*.json ./
RUN npm ci --only=production && npm cache clean --force

# Copy built application
COPY --from=builder /app/dist ./dist

# Create non-root user for security
RUN addgroup -g 1001 -S camunda-util && \
    adduser -S camunda-util -u 1001

USER camunda-util

# Expose no ports (CLI tool)
EXPOSE 8080

# Set entrypoint
ENTRYPOINT ["node", "dist/cli.js"]
CMD ["--help"]