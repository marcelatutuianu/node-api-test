# Use the official Node.js image from the Docker Hub (LTS version)
FROM node:20-alpine

# Create app directory
WORKDIR /usr/src/app

# Copy package.json and package-lock.json (if available)
COPY package*.json ./

# Install only production dependencies
RUN npm ci --only=production

# Bundle app source code inside the Docker image
COPY . .

# Expose port (our app runs on 3000)
EXPOSE 3000

# Command to run our app
CMD [ "node", "index.js" ]
