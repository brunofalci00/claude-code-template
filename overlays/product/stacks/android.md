# Stack adapter — Android / Kotlin

Concrete values to fill the generic placeholders for an Android (Gradle/Kotlin) project.

## Commands (CLAUDE.md kernel)
- Test (unit): `./gradlew test`
- Test (instrumented): `./gradlew connectedAndroidTest`
- Build / typecheck: `./gradlew assembleDebug` (or `./gradlew build`)
- Lint/format: `./gradlew ktlintCheck` (or `./gradlew detekt`)

## permissions.allow (.claude/settings.json)
```
"Bash(./gradlew*)", "Bash(gradle*)"
```

## Secrets to keep out of commits
`local.properties`, `gradle.properties` (signing/keys), `google-services.json`, keystores
(`*.jks` / `*.keystore`), API keys in `res/values/strings.xml` or `BuildConfig`.
Add to `.gitignore`: `local.properties`, `*.jks`, `*.keystore`.

## Debug leftovers for /review to flag
`Log.d(` / `Log.v(`, `println(`, `TODO()`, `@Preview` left on production composables, `dbg`.

## Patterns & review (skills + agents, load on demand)
- Deep patterns (vendored skills): `kotlin-patterns`, `kotlin-coroutines-flows`, `kotlin-testing`, `android-clean-architecture`.
- Review a change: `/review-kotlin` → dispatches the global `kotlin-reviewer` agent. Rules reference: `~/.claude/rules/ecc/kotlin/*`.

## constitution.md ideas (spec-kit)
- Compose: state hoisting; no business logic in composables; preview-safe.
- Module structure (`app/`, `core/`, `feature/*`); one-way dependency direction.
- Test-first for ViewModels/use-cases; ktlint clean before commit.

## CI (your own build/test workflow)
Runs on `ubuntu-latest` with JDK + Gradle cache:
```yaml
runs-on: ubuntu-latest
steps:
  - uses: actions/checkout@v4
  - uses: actions/setup-java@v4
    with: { distribution: temurin, java-version: "21" }
  - run: ./gradlew test ktlintCheck
```
