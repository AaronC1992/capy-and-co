# Room Activity State

Keep room navigation and household activities in a separate pure state model, then persist that model alongside (not inside) character looks.

## What Happened

For Capy & Co. task `rooms-household`, the four-room home needed food, bath, rest, play, music, and resident meters without disturbing the existing styling reducer. Keeping room/activity actions in `game/home.ts` made them independently testable and let storage validate/migrate them as one versioned field.

## Takeaway

Model room IDs and activities as a small typed reducer with bounded per-resident values. Keep household IDs authoritative for which characters are rendered; preserve away characters' looks and activity data. Add new persisted home fields through the existing save migration and validate their shape before restoring them.

## History
- 2026-12-04 (Capy & Co./rooms-household): initial
