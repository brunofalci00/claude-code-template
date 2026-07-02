# Stack adapter — iOS / Swift

Concrete values to fill the generic placeholders for an iOS (Xcode/SwiftPM) project.
Most commands need **macOS** (Xcode toolchain).

## Commands (CLAUDE.md kernel)
- Test (app): `xcodebuild test -scheme <Scheme> -destination 'platform=iOS Simulator,name=iPhone 15'`
- Test (SwiftPM package): `swift test`
- Build: `xcodebuild -scheme <Scheme> build` (or `swift build`)
- Lint/format: `swiftlint` and `swiftformat .`

## permissions.allow (.claude/settings.json)
```
"Bash(xcodebuild*)", "Bash(swift *)", "Bash(swiftlint*)", "Bash(swiftformat*)", "Bash(fastlane*)"
```

## Secrets to keep out of commits
API keys in `Info.plist` / `*.xcconfig`, `GoogleService-Info.plist`, provisioning profiles
(`*.mobileprovision`), signing certs/keys (`*.p12`, `*.cer`). Add those to `.gitignore`.

## Debug leftovers for /review to flag
`print(`, `debugPrint(`, `dump(`, `// TODO` / `// FIXME`, leftover `#if DEBUG` toggles.

## Patterns & review (skills + agents, load on demand)
- Deep patterns (vendored skills): `swiftui-patterns`, `swift-concurrency-6-2`, `swift-actor-persistence`, `swift-protocol-di-testing`, `liquid-glass-design` (iOS 26), `foundation-models-on-device`, `ios-icon-gen`.
- Review a change: `/review-swift` → dispatches the global `swift-reviewer` agent. Rules reference: `~/.claude/rules/ecc/swift/*`.

## constitution.md ideas (spec-kit)
- SwiftUI: state via `@State`/`@Observable`; views are declarative, logic in models.
- Module/target structure; SwiftPM for shared code.
- Test-first for models/services; SwiftLint clean before commit.

## CI (your own build/test workflow)
Requires a **macOS** runner:
```yaml
runs-on: macos-latest
steps:
  - uses: actions/checkout@v4
  - run: swiftlint
  - run: xcodebuild test -scheme <Scheme> -destination 'platform=iOS Simulator,name=iPhone 15'
```
