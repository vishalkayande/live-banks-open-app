# ==========================================
# Stage 1: Build the React frontend
# ==========================================
FROM node:22-alpine AS builder

WORKDIR /app/frontend

# Copy frontend configuration files
COPY frontend/package.json ./

# Install frontend dependencies
RUN npm install

# Copy frontend source files
COPY frontend/ ./

# Build the frontend to /app/frontend/dist
RUN npm run build

# ==========================================
# Stage 2: Build the backend runtime
# ==========================================
FROM node:22-alpine

WORKDIR /app

# Set node environment to production
ENV NODE_ENV=production
ENV PORT=8080

# Copy root package.json for Express backend dependencies
COPY package.json ./

# Install production-only dependencies for backend
RUN npm install --omit=dev

# Copy backend server entrypoint
COPY server.js ./

# Copy compiled frontend build assets from the builder stage
COPY --from=builder /app/frontend/dist ./frontend/dist

# Expose port 8080 (Cloud Run default)
EXPOSE 8080

# Command to run the application
CMD ["npm", "start"]
