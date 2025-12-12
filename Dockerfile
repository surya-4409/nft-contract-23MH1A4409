FROM node:18-bullseye

# Install basic tools
RUN apt-get update && apt-get install -y --no-install-recommends python3 build-essential ca-certificates && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package files first for caching
COPY package.json package-lock.json* ./

# Install dependencies
RUN npm ci --silent

# Copy project
COPY . .

# Compile contracts so tests won't need to compile on container start
RUN npx hardhat compile

# Default command: run tests
CMD ["npm", "test"]
