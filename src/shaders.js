// GLSL for the sky, the lake surface and the terrain / foliage material tweaks.

export const NOISE = /* glsl */`
vec3 tld_perm(vec3 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
float tld_snoise(vec2 v){
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = tld_perm(tld_perm(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m; m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}
`;

export const SKY_VERT = /* glsl */`
varying vec3 vDir;
void main() {
  vDir = position;
  vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = p.xyww;
}
`;

export const SKY_FRAG = /* glsl */`
uniform vec3 uTop, uHor, uGround, uSunDir, uSunCol, uMoonDir;
uniform float uTime, uNight, uCloud;
varying vec3 vDir;
float tld_h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float tld_h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float tld_vn(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(tld_h2(i), tld_h2(i + vec2(1, 0)), f.x), mix(tld_h2(i + vec2(0, 1)), tld_h2(i + vec2(1, 1)), f.x), f.y);
}
float tld_fbm(vec2 p){
  float s = 0.0, a = 0.5;
  for (int k = 0; k < 5; k++) { s += a * tld_vn(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return s;
}
void main() {
  vec3 d = normalize(vDir);
  float h = d.y;
  vec3 col = mix(uHor, uTop, pow(clamp(h, 0.0, 1.0), 0.5));
  col = mix(col, uGround, smoothstep(0.0, -0.2, h));
  float sd = max(dot(d, uSunDir), 0.0);
  float day = 1.0 - uNight;
  col += uSunCol * (pow(sd, 6.0) * 0.18 + pow(sd, 48.0) * 0.45) * day;
  col += uSunCol * smoothstep(0.99935, 0.9997, sd) * 6.0 * smoothstep(-0.05, 0.02, uSunDir.y);
  float md = max(dot(d, uMoonDir), 0.0);
  col += vec3(0.86, 0.9, 1.0) * smoothstep(0.99905, 0.9994, md) * uNight * 2.0;
  col += vec3(0.25, 0.32, 0.5) * pow(md, 24.0) * uNight * 0.35;
  if (h > 0.0) {
    if (uNight > 0.01) {
      vec3 cell = floor(d * 320.0);
      float s = tld_h3(cell);
      float star = step(0.9972, s) * smoothstep(0.0, 0.3, h);
      col += vec3(star * (0.55 + 0.45 * sin(uTime * 2.5 + s * 90.0)) * uNight * 1.4);
    }
    vec2 uv = d.xz / (h + 0.1) * 1.4 + vec2(uTime * 0.0035, uTime * 0.0012);
    float n = tld_fbm(uv);
    float c = smoothstep(0.52 - uCloud * 0.18, 0.86, n) * smoothstep(0.02, 0.22, h);
    float lit = 0.75 + 0.35 * tld_fbm(uv + uSunDir.xz * 0.15);
    vec3 cc = mix(vec3(1.0), uSunCol, 0.3) * lit;
    cc = mix(cc, uHor, 0.25);
    cc = mix(cc, vec3(0.06, 0.08, 0.13), uNight * 0.85);
    col = mix(col, cc, c * 0.9);
  }
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`;

export const WATER_VERT = /* glsl */`
varying vec3 vW;
#include <fog_pars_vertex>
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vW = wp.xyz;
  vec4 mvPosition = viewMatrix * wp;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`;

export const WATER_FRAG = /* glsl */`
uniform float uTime, uLevel, uNight, uSunAmt;
uniform sampler2D uHeight, uNormals;
uniform vec4 uHM;
uniform vec3 uSunDir, uSunCol, uSkyTop, uSkyHor, uDeep, uShallow;
varying vec3 vW;
#include <fog_pars_fragment>
void main() {
  vec2 huv = vW.xz * uHM.xy + uHM.zw;
  float ground = texture2D(uHeight, huv).r;
  float depth = uLevel - ground;
  if (depth < -0.03) discard;
  vec2 p = vW.xz;
  vec3 n1 = texture2D(uNormals, p * 0.04 + uTime * vec2(0.011, 0.007)).xyz * 2.0 - 1.0;
  vec3 n2 = texture2D(uNormals, p * 0.105 + uTime * vec2(-0.009, 0.014)).xyz * 2.0 - 1.0;
  vec3 n3 = texture2D(uNormals, p * 0.29 + uTime * vec2(0.021, -0.026)).xyz * 2.0 - 1.0;
  vec3 nn = n1 + n2 * 0.6 + n3 * 0.35;
  vec3 N = normalize(vec3(nn.x * 0.3, 1.0, nn.y * 0.3));
  vec3 V = normalize(cameraPosition - vW);
  float NdV = max(dot(N, V), 0.0);
  float fres = 0.02 + 0.98 * pow(1.0 - NdV, 5.0);
  vec3 R = reflect(-V, N);
  R.y = abs(R.y);
  vec3 refl = mix(uSkyHor, uSkyTop, pow(clamp(R.y, 0.0, 1.0), 0.5));
  float dF = 1.0 - exp(-max(depth, 0.0) * 0.3);
  vec3 body = mix(uShallow, uDeep, dF) * (0.25 + 0.75 * uSunAmt);
  vec3 col = mix(body, refl, fres * 0.85);
  float sd = max(dot(R, uSunDir), 0.0);
  float spec = pow(sd, 700.0) * 9.0 + pow(sd, 70.0) * 0.22;
  col += uSunCol * spec * smoothstep(-0.02, 0.08, uSunDir.y);
  vec3 moonDir = vec3(-uSunDir.x, abs(uSunDir.y) + 0.15, -uSunDir.z);
  col += vec3(0.6, 0.7, 0.9) * pow(max(dot(R, normalize(moonDir)), 0.0), 300.0) * uNight * 1.5;
  float edge = 1.0 - smoothstep(0.0, 0.55, depth);
  float fnz = texture2D(uNormals, p * 0.2 + uTime * 0.02).z;
  float lines = smoothstep(0.55, 0.92, sin(depth * 16.0 - uTime * 2.0 + fnz * 6.0) * 0.5 + 0.5);
  float foam = edge * (0.4 + 0.6 * lines);
  col = mix(col, vec3(0.9, 0.95, 0.95) * (0.3 + 0.7 * uSunAmt), foam * 0.7);
  float alpha = clamp(mix(0.28, 0.95, dF) + fres * 0.35 + foam * 0.5, 0.0, 1.0);
  alpha *= smoothstep(-0.03, 0.05, depth);
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`;

// Lakebed look: dry silt gets paler and cracked, a dark wet band follows the waterline,
// old water levels leave faint rings, and light ripples (caustics) play under the water.
export function patchTerrain(mat, U) {
  mat.customProgramCacheKey = () => 'tld-terrain';
  mat.onBeforeCompile = (s) => {
    s.uniforms.uLevel = U.level;
    s.uniforms.uTime = U.time;
    s.uniforms.uSunCol = U.sunCol;
    s.uniforms.uSunAmt = U.sunAmt;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWPos;\nuniform float uLevel, uTime, uSunAmt;\nuniform vec3 uSunCol;\n' + NOISE)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float tAbove = vWPos.y - uLevel;
        float tUnder = max(-tAbove, 0.0);
        float tLake = 1.0 - smoothstep(-0.3, 0.05, vWPos.y);
        float tWet = (1.0 - smoothstep(0.0, 1.7, tAbove)) * step(0.0, tAbove) * tLake;
        float tDry = tLake * step(0.0, tAbove) * (1.0 - tWet);
        float tn = tld_snoise(vWPos.xz * 0.3);
        float crack = smoothstep(0.88, 0.97, 1.0 - abs(tld_snoise(vWPos.xz * 0.85 + tn * 0.5)));
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 1.25 + vec3(0.03, 0.025, 0.012), tDry * 0.8);
        diffuseColor.rgb *= 1.0 - crack * tDry * 0.4;
        float ring = smoothstep(0.86, 0.99, fract(vWPos.y * 1.5 + tn * 0.04));
        diffuseColor.rgb += ring * tDry * 0.045;
        diffuseColor.rgb *= 1.0 - tWet * 0.45;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.46, 0.7, 0.68), clamp(tUnder / 5.0, 0.0, 1.0));
      `)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        roughnessFactor = mix(roughnessFactor, 0.32, tWet);`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        if (tUnder > 0.0) {
          vec2 cp = vWPos.xz * 0.3;
          float c1 = pow(1.0 - abs(tld_snoise(cp + vec2(uTime * 0.12, uTime * 0.06))), 7.0);
          float c2 = pow(1.0 - abs(tld_snoise(cp * 1.35 - vec2(uTime * 0.08, -uTime * 0.1) + 4.0)), 7.0);
          float cf = smoothstep(0.0, 0.35, tUnder) * (1.0 - smoothstep(1.5, 8.0, tUnder));
          reflectedLight.directDiffuse += (c1 + c2) * cf * uSunCol * uSunAmt * diffuseColor.rgb * 1.5;
        }`);
  };
}

// Instanced foliage sways in the wind.
export function patchSway(mat, U, key, amount = 0.012) {
  mat.customProgramCacheKey = () => 'tld-sway-' + key;
  mat.onBeforeCompile = (s) => {
    s.uniforms.uTime = U.time;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
          float sw = sin(uTime * 1.3 + ip.x * 0.37 + ip.z * 0.23) * 0.6 + sin(uTime * 2.1 + ip.x * 0.11 - ip.z * 0.07) * 0.3;
          float hh = max(position.y - 0.15, 0.0);
          transformed.x += sw * hh * hh * ${amount.toFixed(4)};
          transformed.z += sw * hh * hh * ${(amount * 0.7).toFixed(4)};
        #endif`);
  };
}

export const POINTS_VERT = /* glsl */`
attribute float aSize;
attribute vec4 aColor;
uniform float uScale;
varying vec4 vColor;
void main() {
  vColor = aColor;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = aSize * uScale / max(-mv.z, 0.1);
  gl_Position = projectionMatrix * mv;
}
`;

export const POINTS_FRAG = /* glsl */`
varying vec4 vColor;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  gl_FragColor = vec4(vColor.rgb, vColor.a * smoothstep(0.5, 0.15, d));
  #include <colorspace_fragment>
}
`;
