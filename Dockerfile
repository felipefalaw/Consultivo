# Etapa 1: Build com Maven
FROM maven:3.9.8-eclipse-temurin-17 AS build

# Define o diretório de trabalho
WORKDIR /app

# Copia o conteúdo do projeto para dentro do container
COPY . .

# Compila o projeto sem rodar testes
RUN mvn clean package -DskipTests

# Etapa 2: Executa a aplicação
FROM eclipse-temurin:17-jdk

WORKDIR /app

# Copia o JAR gerado na etapa anterior
COPY --from=build /app/target/armazenar-0.0.1-SNAPSHOT.jar app.jar

# Expõe a porta da aplicação
EXPOSE 8080

# Comando para rodar o Spring Boot
ENTRYPOINT ["java", "-jar", "app.jar"]
