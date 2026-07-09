// Resolves a circle (player, radius r, position has .x/.z) against a list of
// axis-aligned rectangular wall colliders { minX, maxX, minZ, maxZ }.
// Mutates `pos` in place, sliding the player along walls instead of stopping.
export function resolveCollisions(pos, radius, walls) {
  for (let pass = 0; pass < 3; pass++) {
    for (const wall of walls) {
      const closestX = Math.max(wall.minX, Math.min(pos.x, wall.maxX));
      const closestZ = Math.max(wall.minZ, Math.min(pos.z, wall.maxZ));
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        const dist = Math.sqrt(distSq);
        if (dist > 1e-6) {
          const push = radius - dist;
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        } else {
          // Player center exactly on/inside the wall boundary: push out along
          // whichever axis has the smallest overlap.
          const overlapLeft = pos.x - wall.minX;
          const overlapRight = wall.maxX - pos.x;
          const overlapTop = pos.z - wall.minZ;
          const overlapBottom = wall.maxZ - pos.z;
          const min = Math.min(overlapLeft, overlapRight, overlapTop, overlapBottom);
          if (min === overlapLeft) pos.x = wall.minX - radius;
          else if (min === overlapRight) pos.x = wall.maxX + radius;
          else if (min === overlapTop) pos.z = wall.minZ - radius;
          else pos.z = wall.maxZ + radius;
        }
      }
    }
  }
}
