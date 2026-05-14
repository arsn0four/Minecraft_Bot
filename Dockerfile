FROM node:20-alpine

WORKDIR /app

COPY backend/package*.json ./backend/
RUN cd backend && npm install --production

COPY . .

RUN mkdir -p logs

EXPOSE 3000

CMD ["node", "backend/server.js"]
