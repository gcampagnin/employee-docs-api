FROM node:20-alpine AS base
WORKDIR /app

# Install dependencies first for better layer caching
COPY package.json yarn.lock* ./
RUN yarn install --frozen-lockfile || yarn install

# Copy source
COPY . .

# Build
RUN yarn build

# Expose and run
EXPOSE 3000
CMD ["node", "dist/server.js"]

