# Builds the UFOops site (platform/) together with the finished games. Run from the repo root.
FROM rust:1.96-slim-bookworm AS build
WORKDIR /src
COPY platform/Cargo.toml platform/Cargo.lock ./
RUN mkdir src && echo 'fn main(){}' > src/main.rs && cargo build --release --locked && rm -rf src
COPY platform/src src
RUN touch src/main.rs && cargo build --release --locked

FROM debian:bookworm-slim AS games
RUN apt-get update && apt-get install -y --no-install-recommends brotli
WORKDIR /games
# One pair of lines per game: the finished page and its icons.
COPY black-hole-city/index.html black-hole-city/
COPY black-hole-city/icon black-hole-city/icon
COPY asteroid-grill/index.html asteroid-grill/
COPY asteroid-grill/icon asteroid-grill/icon
COPY heavy-cow/index.html heavy-cow/
COPY heavy-cow/icon heavy-cow/icon
COPY gravity-granny/index.html gravity-granny/
COPY gravity-granny/icon gravity-granny/icon
COPY goose-boss/index.html goose-boss/
COPY goose-boss/icon goose-boss/icon
COPY crab-barber/index.html crab-barber/
COPY crab-barber/icon crab-barber/icon
COPY ghost-landlord/index.html ghost-landlord/
COPY ghost-landlord/icon ghost-landlord/icon
COPY snail-taxi/index.html snail-taxi/
COPY snail-taxi/icon snail-taxi/icon
COPY paws-off/index.html paws-off/
COPY paws-off/icon paws-off/icon
COPY sock-heist/index.html sock-heist/
COPY sock-heist/icon sock-heist/icon
COPY quiet-bird/index.html quiet-bird/
COPY quiet-bird/icon quiet-bird/icon
COPY pigeon-airlines/index.html pigeon-airlines/
COPY pigeon-airlines/icon pigeon-airlines/icon
COPY cat-ceo/index.html cat-ceo/
COPY cat-ceo/icon cat-ceo/icon
COPY gnome-guard/index.html gnome-guard/
COPY gnome-guard/icon gnome-guard/icon
COPY duck-court/index.html duck-court/
COPY duck-court/icon duck-court/icon
COPY toast-grand-prix/index.html toast-grand-prix/
COPY toast-grand-prix/icon toast-grand-prix/icon
RUN for f in */index.html; do brotli -q 10 -k "$f" & gzip -9 -k "$f" & done; wait

FROM debian:bookworm-slim
WORKDIR /app
COPY --from=build /src/target/release/ufoops /usr/local/bin/ufoops
COPY --from=games /games /games
COPY platform/content content
COPY platform/static static
ENV APP_DIR=/app GAMES_DIR=/games PORT=8080
USER nobody
EXPOSE 8080
CMD ["ufoops"]
