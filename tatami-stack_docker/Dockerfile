# ==========================================
# STAGE 1: Build the React/Vite app
# ==========================================
FROM node:22-slim AS builder

# Set the working directory inside the container
WORKDIR /app

# Copy the package files and install dependencies
COPY package.json package-lock.json ./
RUN npm ci

# Copy the rest of the app's source code
COPY . .

# Build the app for production (Vite outputs to the /dist folder)
RUN npm run build

# ==========================================
# STAGE 2: Serve the app with Nginx
# ==========================================
# Note: I changed 1.29.7 back to 1 to match your earlier successful build!
FROM nginx:1-alpine-slim

# Upgrade underlying Alpine OS packages to patch vulnerabilities
RUN apk update && apk upgrade --no-cache

# --- NEW NON-ROOT CONFIGURATION ---

# 1. Tell Nginx's internal config to listen on 8080 instead of 80
RUN sed -i 's/listen  *80;/listen 8080;/g' /etc/nginx/conf.d/default.conf

# 2. Move the Nginx PID (process ID) file to a temporary folder anyone can access
RUN sed -i 's/^pid.*/pid \/tmp\/nginx.pid;/' /etc/nginx/nginx.conf

# 3. Give TrueNAS's unprivileged user full read/write access to Nginx's log and cache folders
RUN chmod -R 777 /var/cache/nginx /var/run /var/log/nginx

# ----------------------------------

# Copy the built static files from Stage 1 into the Nginx server
COPY --from=builder /app/dist /usr/share/nginx/html

# Expose port 8080 to the outside world
EXPOSE 8080

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]