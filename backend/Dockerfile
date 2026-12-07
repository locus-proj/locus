# Imagem de produção da Locus API (build em duas etapas).
# Construída pelo deploy/compose.prod.yaml: docker compose -f deploy/compose.prod.yaml up -d --build

# ---------- 1. Compilação ----------
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -B -q dependency:go-offline
COPY src/ src/
RUN ./mvnw -B -q -DskipTests package && cp target/locus-api-*.jar app.jar

# ---------- 2. Execução (somente o JRE, usuário sem privilégios) ----------
FROM eclipse-temurin:21-jre
WORKDIR /app
RUN groupadd --system locus && useradd --system --gid locus --no-create-home locus
COPY --from=build /app/app.jar app.jar
USER locus
ENV SPRING_PROFILES_ACTIVE=prod \
    TZ=America/Sao_Paulo \
    JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75"
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]
