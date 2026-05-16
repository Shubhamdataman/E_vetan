# Stage 1: Build
FROM node:20-alpine AS builder

# Define which app to build (passed during build time)
ARG APP_NAME

WORKDIR /app

# Copy dependency files first for better caching
COPY package*.json ./
COPY scripts/ ./scripts/
RUN npm install

# Copy the rest of the workspace
COPY . .

# Build the specific app using the ARG
# NX puts the output in dist/apps/[APP_NAME]
RUN npx nx build ${APP_NAME} --prod

# Stage 2: Serve with Nginx
FROM nginx:stable-alpine

# Re-declare ARG in the second stage to use it in paths
ARG APP_NAME

# Copy the build output from the builder stage
# NX usually outputs to dist/apps/APP_NAME
COPY --from=builder /app/dist/${APP_NAME} /usr/share/nginx/html

# Optional: Add a custom Nginx config if you need client-side routing
# COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]