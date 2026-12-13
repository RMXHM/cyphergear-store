# syntax=docker/dockerfile:1

# ---------- Build stage ----------
FROM --platform=linux/arm64 maven:3.9-eclipse-temurin-21 AS build
WORKDIR /build

# Resolve dependencies before copying sources so Docker can reuse this layer.
COPY backend/pom.xml .
RUN mvn -B -q dependency:go-offline

COPY backend/src ./src
RUN mvn -B -q -DskipTests package

# ---------- Runtime stage ----------
FROM --platform=linux/arm64 eclipse-temurin:21-jre-alpine

RUN addgroup -S app && adduser -S app -G app
WORKDIR /app

COPY --from=build /build/target/*.jar app.jar

# The image runs as an unprivileged user. Create the default upload directory
# and hand ownership to it so ImageStorageService can write at runtime.
RUN mkdir -p /app/uploads/products && chown -R app:app /app

USER app
ENV PORT=8080
EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
