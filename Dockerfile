# A repeatable single-service evaluation deployment; no runtime Git checkout.
FROM node:24-bookworm-slim AS frontend
WORKDIR /src/apps/web-portal
COPY apps/web-portal/package.json apps/web-portal/package-lock.json ./
RUN npm ci
COPY apps/web-portal/ ./
RUN npm run build

FROM python:3.13-slim AS content
WORKDIR /src
COPY requirements-dev.txt ./
RUN pip install --no-cache-dir -r requirements-dev.txt
COPY tools/ tools/
COPY curriculum/ curriculum/
COPY coverage/ coverage/
COPY notes/ notes/
COPY cards/ cards/
COPY scenarios/ scenarios/
COPY schemas/ schemas/
COPY docs/ docs/
RUN python tools/build_staging_bundle.py

FROM eclipse-temurin:25-jdk AS backend
WORKDIR /src/apps/api
COPY apps/api/ ./
COPY --from=frontend /src/apps/web-portal/dist /src/apps/web-portal/dist
RUN ./gradlew --no-daemon -PincludePortal=true test bootJar

FROM eclipse-temurin:25-jre AS runtime
WORKDIR /opt/eim
COPY --from=backend /src/apps/api/build/libs/engineering-interview-mastery-api-0.1.0-SNAPSHOT.jar app.jar
COPY --from=content /src/apps/api/generated/staging-release.json staging-release.json
USER 10001:10001
ENV SPRING_PROFILES_ACTIVE=staging \
    JAVA_TOOL_OPTIONS="-Xms48m -Xmx192m -XX:MaxMetaspaceSize=128m -XX:ReservedCodeCacheSize=48m -XX:MaxDirectMemorySize=32m -XX:+UseSerialGC -XX:ActiveProcessorCount=1 -Xss512k"
EXPOSE 10000
ENTRYPOINT ["java","-jar","/opt/eim/app.jar"]
