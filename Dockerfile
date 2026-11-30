FROM node:22-alpine

WORKDIR /app

# Set default production environment variables so no manual variables are needed
ENV NODE_ENV=production
ENV PORT=5000
ENV DATA_DIR=/app/data
ENV JWT_SECRET=aiml_portal_jwt_secret_key_2026

# Install dependencies first for efficient caching
COPY package*.json ./
RUN npm install --omit=dev

# Copy application source code
COPY . .

# Ensure data and upload directories exist
RUN mkdir -p /app/data /app/public/uploads

# Expose port
EXPOSE 5000

CMD ["node", "src/server.js"]
