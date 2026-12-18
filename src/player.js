// First-person walking: terrain, walkable floors (dock, porch, deck), colliders, wading limits.
import * as THREE from 'three';

const EYE = 1.65, RADIUS = 0.35, GRAV = 22, JUMP = 6.8, STEP = 0.72, MAX_SLOPE = 1.04, WALK = 4.4, RUN = 1.45;

export class Player {
  constructor(camera, T, world) {
    this.cam = camera; this.T = T; this.world = world;
    this.pos = new THREE.Vector3();
    this.vy = 0; this.yaw = 0; this.pitch = 0;
    this.onGround = true;
    this.colliders = [];   // {c:true,x,z,r} circles or {x,z,hw,hd,rot} boxes
    this.floors = [];      // {x,z,hw,hd,rot,y}
    this.bob = 0; this.bobAmt = 0;
    this.moving = false; this.depth = 0;
    this.stepAcc = 0;
    this.onStep = null; this.onSplash = null;
    this.walked = 0;
    this.shake = 0;
  }

  place(x, z, yaw = 0) {
    this.pos.set(x, this.groundAt(x, z, 99), z);
    this.yaw = yaw; this.pitch = -0.05; this.vy = 0;
  }

  inBox(f, x, z, pad = 0) {
    const dx = x - f.x, dz = z - f.z;
    const c = Math.cos(f.rot || 0), s = Math.sin(f.rot || 0);
    const lx = dx * c - dz * s, lz = dx * s + dz * c;
    return Math.abs(lx) <= f.hw + pad && Math.abs(lz) <= f.hd + pad;
  }

  // the walkable height under (x,z) for someone whose feet are at fromY
  groundAt(x, z, fromY = this.pos.y) {
    let g = this.T.heightAt(x, z);
    for (const f of this.floors) if (f.y > g && f.y <= fromY + STEP && this.inBox(f, x, z)) g = f.y;
    return g;
  }

  blocked(x, z, level, wade) {
    const T = this.T;
    const gNew = this.groundAt(x, z), gCur = this.groundAt(this.pos.x, this.pos.z);
    // water too deep
    const dNew = level - gNew, dCur = level - gCur;
    // too deep: you can't wade in further, but if you're already in over your head
    // (the water rose around you) you can swim along as long as you don't go deeper
    if (dNew > wade) {
      if (dCur <= wade) return true;
      if (dNew > dCur + 0.02) return true;
    }
    // too steep (terrain only, while standing on it)
    const tNew = T.heightAt(x, z), tCur = T.heightAt(this.pos.x, this.pos.z);
    const d = Math.hypot(x - this.pos.x, z - this.pos.z);
    if (d > 1e-5 && tNew >= gNew - 0.01 && tNew > this.pos.y - 0.05 && (tNew - tCur) / d > MAX_SLOPE) return true;
    // floors and steps: can't walk up onto something taller than a step
    if (gNew > this.pos.y + STEP) return true;
    // edge of the valley
    if (Math.hypot(x, z) > 186) return true;
    return false;
  }

  collide() {
    const p = this.pos;
    const push = (nx, nz, d) => { p.x += nx * d; p.z += nz * d; };
    for (const c of this.colliders) {
      if (c.top !== undefined && p.y > c.top) continue;
      if (c.c) {
        const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), r = c.r + RADIUS;
        if (d < r && d > 1e-6) push(dx / d, dz / d, r - d);
      } else {
        const cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0);
        const dx = p.x - c.x, dz = p.z - c.z;
        let lx = dx * cs - dz * sn, lz = dx * sn + dz * cs;
        const hx = c.hw + RADIUS, hz = c.hd + RADIUS;
        if (Math.abs(lx) < hx && Math.abs(lz) < hz) {
          const ox = hx - Math.abs(lx), oz = hz - Math.abs(lz);
          if (ox < oz) lx = Math.sign(lx || 1) * hx; else lz = Math.sign(lz || 1) * hz;
          p.x = c.x + lx * cs + lz * sn;
          p.z = c.z - lx * sn + lz * cs;
        }
      }
    }
    for (const t of this.world.treesNear(p.x, p.z)) {
      const dx = p.x - t[0], dz = p.z - t[1], d = Math.hypot(dx, dz), r = t[2] + RADIUS;
      if (d < r && d > 1e-6 && p.y < this.T.heightAt(t[0], t[1]) + 4) push(dx / d, dz / d, r - d);
    }
  }

  update(dt, inp, o) {
    const p = this.pos;
    if (!o.frozen) {
      let fx = 0, fz = 0;
      if (inp.f) fz -= 1; if (inp.b) fz += 1; if (inp.l) fx -= 1; if (inp.r) fx += 1;
      const len = Math.hypot(fx, fz);
      const g0 = this.groundAt(p.x, p.z);
      this.depth = Math.max(0, o.level - g0);
      let speed = WALK * o.speedMul * (inp.run ? RUN : 1);
      speed *= 1 - 0.45 * Math.min(this.depth / 1.2, 1);
      if (len > 0) {
        fx /= len; fz /= len;
        const s = Math.sin(this.yaw), c = Math.cos(this.yaw);
        const vx = (fx * c + fz * s) * speed, vz = (-fx * s + fz * c) * speed;
        const mx = vx * dt, mz = vz * dt;
        const ox = p.x, oz = p.z;
        if (!this.blocked(p.x + mx, p.z + mz, o.level, o.wade)) { p.x += mx; p.z += mz; }
        else {
          if (!this.blocked(p.x + mx, p.z, o.level, o.wade)) p.x += mx;
          else if (!this.blocked(p.x, p.z + mz, o.level, o.wade)) p.z += mz;
        }
        this.collide();
        const moved = Math.hypot(p.x - ox, p.z - oz);
        this.walked += moved;
        this.moving = moved > speed * dt * 0.3;
        if (this.moving && this.onGround) {
          this.bob += moved * 2.1;
          this.stepAcc += moved;
          if (this.stepAcc > (inp.run ? 2.1 : 1.7)) { this.stepAcc = 0; if (this.onStep) this.onStep(this.depth > 0.05); }
        }
      } else { this.moving = false; this.collide(); }
      if (inp.jump && this.onGround && this.depth < 0.6) { this.vy = JUMP; this.onGround = false; }
    } else { this.moving = false; }
    // gravity
    const g = this.groundAt(p.x, p.z);
    this.vy -= GRAV * dt;
    p.y += this.vy * dt;
    if (p.y <= g) {
      if (!this.onGround && this.vy < -7 && this.onSplash && o.level > g) this.onSplash();
      p.y = g; this.vy = 0; this.onGround = true;
    } else if (this.onGround && p.y - g < 0.45 && this.vy <= 0) {
      p.y = g; this.vy = 0;               // stick to the ground walking downhill
    } else this.onGround = false;
    // camera
    this.bobAmt += ((this.moving ? 1 : 0) - this.bobAmt) * Math.min(1, dt * 8);
    const by = Math.abs(Math.sin(this.bob)) * 0.06 * this.bobAmt;
    this.shake = Math.max(0, this.shake - dt);
    const sh = this.shake * 0.25;
    this.cam.position.set(p.x + (Math.random() - 0.5) * sh, p.y + EYE + by + (Math.random() - 0.5) * sh, p.z);
    this.cam.rotation.set(this.pitch, this.yaw, 0);
  }

  look(dx, dy, sens, invert) {
    this.yaw -= dx * 0.0022 * sens;
    this.pitch -= dy * 0.0022 * sens * (invert ? -1 : 1);
    this.pitch = Math.max(-1.5, Math.min(1.5, this.pitch));
  }
}
