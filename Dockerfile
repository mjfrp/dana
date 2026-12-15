FROM node:24-bookworm-slim
WORKDIR /app
ENV DANA_DATA=/data NODE_ENV=production
RUN mkdir -p /data && chown 10001:10001 /data
COPY app.mjs database.mjs schema.sql ./
COPY server/ ./server/
COPY static/ ./static/
USER 10001:10001
EXPOSE 8000
CMD ["node", "app.mjs"]
