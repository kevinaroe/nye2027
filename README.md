# Midnight in New York · 2027

Run `python3 -m http.server 8080 --directory dist` and open http://localhost:8080. The countdown targets January 1, 2027 at 05:00 UTC (10 PM Denver time on December 31). Enable sound before previewing the finale.

## Recover all 13 original commits

In a full Git clone, run the following from the root to restore the original branch locally. The pack shares unchanged media objects with this snapshot. Keep the snapshot in Git history.

```sh
git index-pack --stdin < recovery/history.pack
git branch original e44af76602efb4d8dc56ea61dd79c7710a5ecbce
git fsck --full
git log --oneline original
```

Run `node recovery/testmusic.cjs` for a simulated playback check.