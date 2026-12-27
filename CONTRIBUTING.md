# Contributing to Pigment

Bug reports, fixes and ideas are all welcome.

- **Bug or feature idea:** [open an issue](https://github.com/SpeeNotPee/Pigment/issues/new/choose).
- **Question:** ask in [Discussions](https://github.com/SpeeNotPee/Pigment/discussions).
- **Small fix:** send a pull request right away.
- **Bigger change:** open a feature request first, so you don't build something
  that can't be merged. Anything Roblox or Sober treat as abuse, such as
  running several clients at once or getting around the anti-cheat, is out of
  scope.

## Set up

You need Rust 1.92 or newer, plus GTK 4.12+ and libadwaita 1.4+ with their
development files.

```sh
# Arch
sudo pacman -S --needed base-devel rust gtk4 libadwaita

# Debian 13+, Ubuntu 24.04+ (get Rust from https://rustup.rs, the packaged one is often too old)
sudo apt install build-essential pkg-config libgtk-4-dev libadwaita-1-dev
```

Then run the app from the repo:

```sh
cargo run --bin pigmentlab
```

It works on your real Sober config and Pigment profiles, so take care with what
you apply. Don't start `pigment-launch` by hand to test it, because it launches
the real Sober.

## Where things go

The [README](README.md#layout) lists the three crates. New logic goes in
`pigment-core`, with a test in the same file. The GUI crate should only show it.

- **Preset mods:** art you made yourself can ship inside the app, in
  `crates/pigment-core/presets/`. Anything else goes in `catalog/presets.json` as
  an `https` link with its SHA-256. Never commit someone else's assets.
- **Website:** edit the files in `site/`, run `python3 site/build.py`, and commit
  the rebuilt `docs/` with it. Don't edit `docs/` by hand. Write it like you'd
  explain it to a friend. The pages load nothing from other hosts, except YouTube
  after someone presses play, and they still have to work without JavaScript. Keep
  the section ids, because old links point at them.

## Before you open a pull request

Run what CI runs:

```sh
cargo fmt --all
cargo clippy --workspace --all-targets --locked -- -D warnings
cargo test --workspace --locked
cargo build --workspace --locked && docker/integration.sh target/debug
```

The last line tests the real binaries against a fake Sober. Despite the folder
name, it doesn't need Docker. If you do have Docker, `docker/run.sh` repeats the
checks in clean Arch, Ubuntu 24.04 and Debian 13 containers.

- Fixing a bug in `pigment-core`? Add a test that fails without your fix.
- Changing the interface? Attach a before and after screenshot.
- Leave the version number alone. It gets bumped when a release is made.

Contributions are released under the project's [MIT license](LICENSE).
