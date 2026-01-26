FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:20-alpine
WORKDIR /app
COPY --from=build /app/dist /app/dist
COPY package*.json ./
RUN npm install --omit=dev
<<<<<<< HEAD
EXPOSE 3001
=======
EXPOSE 3000
>>>>>>> feature/gateway-service
CMD ["node", "dist/main.js"]
