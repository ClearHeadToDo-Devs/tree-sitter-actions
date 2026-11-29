# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),

## [0.14.0] - 2026-11-29

Implements the specification's `#` UUID reference (specifications b26ec5e, Decision 65). Breaking: a bare reference is no longer a UUID prefix. Core adoption follows.

### Changed

A predecessor reference starting with `#` takes a full UUID or 4+ hex characters, as in `<#a00000a0`. A bare reference is always an alias or path, so `<a00000a00/a` parses as a path where its leading hex used to read as a short UUID. Typed `c:` and `a:` references are unchanged. Highlights keep the `#` sigil visible with the reference.

## [0.13.0] - 2026-11-26

Implements the specification's Merge Conflict Markers (specifications v0.9.0). Core adoption follows.

### Added

`conflict_marker`, an extra for git's `<<<<<<<`, `|||||||`, `=======` and `>>>>>>>` lines, so a conflicted file parses between actions at any depth. Description text outranks it, so a marker-like line inside a description (a Markdown `=======` underline) stays `description_text_chunk`; it outranks name text, so a diff3 `|||||||` line after a name is not read as more of that name. Line start is not enforced: that needs an external scanner, which would also fire inside descriptions. Mid-line, a marker was a syntax error or empty aliases before. Highlights capture it as `@comment.error`. Four specification fixtures drive the corpus tests, and the corpus generator now writes `|||`-suffixed separators so a fixture's own `=======` lines are not read as test headers.

### Changed

A run of seven `=` after an action, which parsed as seven empty aliases, is now a `conflict_marker` (accepted in the specification, 2026-11-26). Release check: all 247 valid `.actions` files under `~/Products` parse to identical trees with the old and new parsers, built separately; only error recovery inside three invalid lint fixtures (E004, E005, I012) differs. The recovery shift also makes "Incomplete description link preserves the next action" produce its reviewed tree again.

## [0.12.0] - 2026-11-25

Published with the specification's typed predecessor rule (specifications 4545f27). Core adoption follows in the same session.

### Added

`typed_reference`, a predecessor reference with a `c:` (charter) or `a:` (action) prefix followed by an alias or path, as in `<c:groceries` or `<c:home/groceries`. A letter must follow the colon, and a datetime starts with a digit, so `<c:2026-12-01` still parses as predecessor `c` with a due date. The specification's `with_typed_predecessor.actions` fixture drives the corpus test.

## [0.11.1] - 2026-11-04

### Fixed

Regenerate the parser's embedded language-version metadata after the release bump. Version 0.11.0 shipped correct recurrence syntax but still identified itself as 0.10.0 through Tree-sitter metadata, which Core and the CLI display. A Rust regression now compares linked grammar metadata with the package version. No syntax, CST, formatting or specification contract changes.

## [0.11.0] - 2026-11-03

Published together with specification v0.5.0. Core adoption follows separately.

### Added

Anchored RFC 5545 `R:` recurrence after the complete `@` block, including planned ranges and independent due windows. The grammar parses recurrence regardless of file suffix; Habit scope is a semantic lint owned by the specification and consumers. Approved shared Habit source and formatting fixtures drive CST, corpus, round-trip, idempotence and highlight checks without copied fixtures.

### Changed
`do_date` accepts an ISO 8601 interval, `@start/end`, a planned block (platform Decision 51). Its fields are now `start` (the planned start; a lone date/time) and `end` (optional, the block's end); the old `datetime` field is gone, so consumers that read `do_date datetime:` must read `start:`. A trailing `D<minutes>` still parses on `do_date` so files migrate, and no longer on `due_date`, where it never had a meaning.

`due_date` accepts an ISO 8601 interval, `:start/end` (platform Decision 48). Its fields are now `start` (optional, the window's lower bound) and `end` (the deadline); the old `datetime` field is gone, so queries and consumers that read `due_date datetime:` must read `end:`.

## [0.10.0] - 2026-08-03
### Changed
Aligned the toolchain and release metadata across every binding.

Before this release the four package manifests disagreed on both the crate version (npm `0.10.0`, Cargo `0.9.4`, Python/`tree-sitter.json` `0.1.0`) and the supported tree-sitter line. The checked-in parser had already been regenerated at ABI 15, but the npm binding still pinned `tree-sitter-cli ^0.22.6` (max ABI 14), so `npm run test:all` failed immediately with `Incompatible language version 15`.

- Unified all manifests (`package.json`, `Cargo.toml`, `pyproject.toml`, `tree-sitter.json`) to `0.10.0`.
- Leveled the npm binding up to the `0.25.x` tree-sitter line (CLI + runtime), which reads/emits ABI 15 — matching the already-regenerated parser and the Rust consumers (`clearhead-core`/`clearhead-lsp` on the `0.26.x` crate, which reads ABI 15). npm's runtime binding caps at `0.25.1`; the `0.26.x` line is Rust-only.
- Bumped the Rust dev-dependency to `tree-sitter 0.26.3` and Python's core extra to `tree-sitter~=0.26`.
- Rebuilt the Node native addon for Node 26 (`node-addon-api ^8.9.0`).
- `clearhead-core` and `clearhead-lsp` now pin the path dependency at `0.10.0`.

The full `npm run test:all` suite (grammar, schema, formatting, highlights, node bindings) passes green again.

## [0.9.0] - 2025-12-30
### Removed
No longer exporting the schema or examples within the rust bindings.

These were always janky and ive decided to move them and all other shared docs to the new [specifications repo](https://github.com/ClearHeadToDo-Devs/specifications.git) to better separate concerns.

This means downstream consumers are expected to vendor the examples and schemas directly to reduce direct dependencies and allow migration at at their own pace instead of coupling them to the treesitter implementation.

## [0.6.0] - 2024-12-24

### Added
- **Recurring Actions Support**: Full implementation of recurring actions using RFC 5545 RRULE syntax
  - New `R:` prefix for recurrence rules (e.g., `R:FREQ=WEEKLY;BYDAY=MO,WE,FR`)
  - Supports all RRULE components: FREQ, INTERVAL, COUNT, UNTIL, BYDAY, BYMONTH, BYMONTHDAY, etc.
  - Template + log model for tracking recurring action completions
- **Enhanced Date/Time Parsing**:
  - Grammar now separately captures `datetime`, `duration`, and `recurrence` components
  - Strict ISO 8601 datetime format: `YYYY-MM-DD` or `YYYY-MM-DDTHH:MM` with optional timezone
  - Duration syntax: `D` + minutes (e.g., `D30` for 30 minutes)
- **Schema Enhancements**:
  - SQL schema: Enhanced `action_recurrence` table with complete RRULE field mapping
  - JSON schema: Auto-generated with structured recurrence object
- **Documentation**:
  - Comprehensive recurrence documentation in `docs/action_specification.md`
  - Common recurrence pattern examples (daily, weekly, monthly, yearly)
  - Template + log file convention for completion tracking
  - Design rationale for choosing RRULE over custom syntax
- **Examples**:
  - `examples/recurring_templates.actions`: 10 common recurring patterns
  - `examples/recurring_log_example.actions`: Shows completion logging
  - Quick example section added to README.md

### Changed
- **BREAKING**: Date/time format now strictly ISO 8601 (previously accepted 12-hour AM/PM format)
  - Old: `@2019-01-01 12:01AM`
  - New: `@2019-01-01T00:01`
- **BREAKING**: Removed custom recurrence shorthand syntax (RD, RW, RM, RY)
  - Old: `@2025-01-20 RW Mon,Wed,Fri`
  - New: `@2025-01-20 R:FREQ=WEEKLY;BYDAY=MO,WE,FR`
- Updated all example files to use new ISO 8601 + RRULE syntax
- Grammar: `do_date` now has structured children (`datetime`, `duration`, `recurrence`) instead of opaque string

### Fixed
- Recurrence regex now properly terminates at metadata markers (was consuming trailing whitespace)
- Highlights query updated to work with new grammar structure (removed invalid `uuid` node reference)

### Technical
- All test trees and corpus files regenerated for new grammar
- 100% test pass rate maintained (14/14 tests passing)
- SQL schema synced between canonical schema and clearhead-cli implementation

## [0.5.0] - Prior Release

Initial public release with core action parsing functionality.

