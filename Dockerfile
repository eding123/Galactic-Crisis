# Dedicated Galactic Crisis server for online play.
#   docker build -t galactic-crisis .
#   docker run -p 7733:7733 -v gc-saves:/data galactic-crisis
FROM node:22-alpine
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY server ./server
COPY tools/build.mjs ./tools/build.mjs
RUN node tools/build.mjs
EXPOSE 7733
VOLUME /data
CMD ["node", "dist/galactic-crisis-server.cjs", "--dedicated", "--port", "7733", "--saves", "/data"]
