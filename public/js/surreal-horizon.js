// surreal-horizon.js — 60fps WebGL Photorealistic Surrealist Horizon, Physical Water Ripples & Liquid Dissolve Engine
// Animates real photographic surrealist plates with perspective-correct ocean waves, interactive cursor & typing
// water ripples, sunlight Fresnel specular glints, atmospheric cloud drift, and liquid-refraction scene morphing.

export function initSurrealHorizon(canvasId, options = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const scenes = options.scenes || [
    { src: '/img/surreal-dawn-horizon.jpg', horizon: 0.499, orb: [0.5, 0.38] },
    { src: '/img/oneiric-portal.jpg', horizon: 0.58, orb: [0.5, 0.42] },
    { src: '/img/oneiric-depths.jpg', horizon: 0.38, orb: [0.5, 0.32] }
  ];

  const gl = canvas.getContext('webgl', {
    alpha: false,
    antialias: true,
    powerPreference: 'high-performance'
  });
  if (!gl) return null;

  const VERT_SRC = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;
    varying vec2 v_uv;

    uniform sampler2D u_texA;
    uniform sampler2D u_texB;
    uniform vec2 u_res;
    uniform vec2 u_sizeA;
    uniform vec2 u_sizeB;
    uniform float u_horizonA;
    uniform float u_horizonB;
    uniform float u_mix;         // 0..1 liquid morph transition
    uniform float u_time;
    uniform vec2 u_mouse;        // 0..1 damped cursor
    uniform vec3 u_ripples[8];   // (uv.x, uv.y, birthTime)

    vec2 coverUV(vec2 uv, vec2 imgSize) {
      float cAsp = u_res.x / max(u_res.y, 1.0);
      float iAsp = imgSize.x / max(imgSize.y, 1.0);
      vec2 s = vec2(1.0);
      if (cAsp > iAsp) s.y = iAsp / cAsp;
      else s.x = cAsp / iAsp;
      return (uv - 0.5) * s + 0.5;
    }

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }
    float noise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(
        mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
        mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
        u.y
      );
    }

    float fbm(vec2 p) {
      float v = 0.0;
      float a = 0.5;
      for (int i = 0; i < 3; i++) {
        v += a * noise(p);
        p *= 2.03;
        a *= 0.5;
      }
      return v;
    }

    float waterHeight(vec2 uv, float depth, float horizon) {
      float z = 1.0 / (depth + 0.058);
      float x = (uv.x - 0.5) * z * 2.35;
      float t = u_time;

      float h = 0.0;
      //Realistic multi-directional shallow sea swells
      h += sin(x * 3.1 + z * 2.5 - t * 1.35) * 0.24;
      h += sin(-x * 2.4 + z * 3.8 - t * 1.02) * 0.18;
      h += sin(x * 5.6 - z * 4.2 + t * 1.65) * 0.09;
      h += (fbm(vec2(x * 1.2 + t * 0.14, z * 1.05 - t * 0.18)) - 0.5) * 0.30;

      h *= smoothstep(0.0, 0.12, depth);

      // Interactive concentric water ripples from cursor & dream typing
      float aspect = u_res.x / max(u_res.y, 1.0);
      for (int i = 0; i < 8; i++) {
        vec3 rp = u_ripples[i];
        if (rp.z >= 0.0) {
          float age = t - rp.z;
          if (age >= 0.0 && age < 4.8) {
            vec2 d = uv - rp.xy;
            d.x *= aspect;
            d.y *= 1.65;
            float dist = length(d);
            float front = age * 0.20;
            float ring = exp(-abs(dist - front) * 28.0);
            float fade = exp(-age * 0.95) * smoothstep(0.0, 0.08, age);
            h += sin((dist - front) * 84.0) * ring * fade * 0.72;
          }
        }
      }
      return h;
    }

    vec3 sampleSurrealScene(sampler2D tex, vec2 imgSize, float horizon, vec2 screenUV, float warpAmt) {
      vec2 baseUV = coverUV(screenUV, imgSize);
      vec2 cam = (u_mouse - 0.5) * vec2(0.015, 0.008);

      float waterMask = smoothstep(horizon - 0.008, horizon + 0.026, baseUV.y);
      vec2 uv = baseUV;
      float glint = 0.0;
      float caustic = 0.0;

      if (waterMask > 0.001) {
        float depth = max(0.0, baseUV.y - horizon);
        float eps = 0.002;
        float hC = waterHeight(baseUV, depth, horizon);
        float hR = waterHeight(baseUV + vec2(eps, 0.0), depth, horizon);
        float hD = waterHeight(baseUV + vec2(0.0, eps), depth, horizon);
        vec2 grad = vec2(hR - hC, hD - hC) / eps;

        float refractScale = (0.0022 + depth * 0.0075) * waterMask;
        vec2 wUV = baseUV + grad * refractScale + cam * (0.45 + depth * 0.95);
        wUV.y = max(horizon - 0.003, wUV.y);
        uv = mix(baseUV, wUV, waterMask);

        vec3 N = normalize(vec3(-grad.x * 0.06, -grad.y * 0.06, 1.0));
        vec3 L = normalize(vec3(0.24, -0.44, 0.86));
        glint = pow(max(dot(N, L), 0.0), 56.0) * waterMask * (0.32 + depth * 0.5);
        caustic = max(0.0, hC) * 0.032 * waterMask * smoothstep(0.02, 0.24, depth);
      }

      if (waterMask < 0.999) {
        float skyMask = 1.0 - waterMask;
        float centerDist = length((baseUV - vec2(0.5, 0.38)) * vec2(1.28, 1.0));
        // Outer clouds glide across the morning sky while central doorway holds architectural crispness
        float cloudZone = smoothstep(0.16, 0.42, centerDist) * smoothstep(horizon, 0.05, baseUV.y);
        float cloudDrift = sin(u_time * 0.085 + baseUV.y * 3.6) * 0.0068 * cloudZone;

        // Surreal optical breathing lens right inside the doorway's levitating glass crescent sphere
        float orbZone = smoothstep(0.085, 0.012, centerDist);
        vec2 orbRefract = vec2(
          sin(u_time * 1.15 + baseUV.y * 22.0),
          cos(u_time * 0.95 + baseUV.x * 22.0)
        ) * 0.0036 * orbZone;

        // Passing morning sunbeam veil
        vec2 sUV = baseUV + cam * (0.32 + cloudZone * 0.65) + vec2(cloudDrift, 0.0) + orbRefract;
        uv = mix(uv, sUV, skyMask);
      }

      // Liquid refraction distortion during scene dissolve
      if (warpAmt > 0.001) {
        float n = fbm(uv * 5.5 + u_time * 0.45) - 0.5;
        uv += vec2(n, -n * 0.7) * warpAmt * 0.085;
      }

      uv = clamp(uv, vec2(0.002), vec2(0.998));
      vec3 col = texture2D(tex, uv).rgb;

      // Subtle breathing morning light ray across the doorway
      float sunRay = smoothstep(0.55, 0.0, abs((screenUV.x - 0.52) + (screenUV.y - 0.3) * 0.45));
      col += vec3(1.0, 0.96, 0.92) * sunRay * (0.018 + 0.014 * sin(u_time * 0.55));

      col += vec3(1.0, 0.98, 0.95) * glint;
      col += vec3(0.86, 0.93, 0.98) * caustic;
      return col;
    }

    void main() {
      float m = clamp(u_mix, 0.0, 1.0);
      float warp = sin(m * 3.14159265);

      vec3 colA = sampleSurrealScene(u_texA, u_sizeA, u_horizonA, v_uv, warp * m);
      if (m <= 0.001) {
        gl_FragColor = vec4(colA, 1.0);
        return;
      }
      vec3 colB = sampleSurrealScene(u_texB, u_sizeB, u_horizonB, v_uv, warp * (1.0 - m));

      // Organic wave-front wipe during morph
      float organicMix = smoothstep(0.0, 1.0, m * 1.25 - (fbm(v_uv * 4.5) * 0.25));
      gl_FragColor = vec4(mix(colA, colB, organicMix), 1.0);
    }
  `;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('SurrealHorizon shader error:', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const posLoc = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const locs = {
    texA: gl.getUniformLocation(prog, 'u_texA'),
    texB: gl.getUniformLocation(prog, 'u_texB'),
    res: gl.getUniformLocation(prog, 'u_res'),
    sizeA: gl.getUniformLocation(prog, 'u_sizeA'),
    sizeB: gl.getUniformLocation(prog, 'u_sizeB'),
    horizonA: gl.getUniformLocation(prog, 'u_horizonA'),
    horizonB: gl.getUniformLocation(prog, 'u_horizonB'),
    mix: gl.getUniformLocation(prog, 'u_mix'),
    time: gl.getUniformLocation(prog, 'u_time'),
    mouse: gl.getUniformLocation(prog, 'u_mouse'),
    ripples: Array.from({ length: 8 }, (_, i) => gl.getUniformLocation(prog, `u_ripples[${i}]`))
  };

  const loadedScenes = scenes.map((sc) => {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([236, 241, 248, 255]));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    const entry = { tex, w: 1920, h: 1080, horizon: sc.horizon, ready: false };
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      entry.w = img.naturalWidth || 1920;
      entry.h = img.naturalHeight || 1080;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      entry.ready = true;
      canvas.classList.add('is-loaded');
    };
    img.onerror = () => {
      // Fallback to oneiric-portal.jpg if primary asset hasn't landed
      if (sc.src !== '/img/oneiric-portal.jpg') img.src = '/img/oneiric-portal.jpg';
    };
    img.src = sc.src;
    return entry;
  });

  let idxA = 0;
  let idxB = 0;
  let mixProgress = 0;
  let morphing = false;

  let targetMouse = { x: 0.5, y: 0.48 };
  let smoothMouse = { x: 0.5, y: 0.48 };
  const ripples = Array.from({ length: 8 }, () => ({ x: 0.5, y: 0.72, t: -10 }));
  let rippleIdx = 0;
  let lastMoveRipple = 0;

  const startMs = performance.now();
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = reducedMotion;
  let visible = true;
  let rafId = null;

  function nowSec() {
    return (performance.now() - startMs) * 0.001;
  }

  function addRipple(x, y) {
    if (paused) return;
    const h = loadedScenes[idxA]?.horizon ?? 0.55;
    ripples[rippleIdx] = {
      x: Math.min(0.95, Math.max(0.05, x)),
      y: Math.min(0.95, Math.max(h + 0.025, y)),
      t: nowSec()
    };
    rippleIdx = (rippleIdx + 1) % ripples.length;
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(r.width * dpr));
    const h = Math.max(1, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  const host = canvas.parentElement || canvas;
  host.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    targetMouse.x = Math.min(1, Math.max(0, x));
    targetMouse.y = Math.min(1, Math.max(0, y));
    const now = performance.now();
    const h = loadedScenes[idxA]?.horizon ?? 0.55;
    if (y > h && now - lastMoveRipple > 170) {
      lastMoveRipple = now;
      addRipple(x, y);
    }
  }, { passive: true });

  host.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    addRipple((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  }, { passive: true });

  window.addEventListener('resize', resize, { passive: true });
  resize();

  const io = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    if (visible && !paused && !rafId) rafId = requestAnimationFrame(loop);
  }, { threshold: 0.05 });
  io.observe(canvas);

  // Subtle ambient water droplet every ~4.5s so the reflection feels alive even hands-free
  let nextAmbientDrop = 1.2;

  function renderFrame() {
    const sA = loadedScenes[idxA];
    const sB = loadedScenes[idxB];
    if (!sA?.ready) return;

    resize();
    const t = nowSec();
    if (!paused && t > nextAmbientDrop) {
      addRipple(0.32 + Math.random() * 0.36, (sA.horizon || 0.55) + 0.08 + Math.random() * 0.25);
      nextAmbientDrop = t + 3.8 + Math.random() * 2.2;
    }

    if (morphing) {
      mixProgress += 0.022;
      if (mixProgress >= 1) {
        idxA = idxB;
        mixProgress = 0;
        morphing = false;
      }
    }

    smoothMouse.x += (targetMouse.x - smoothMouse.x) * 0.055;
    smoothMouse.y += (targetMouse.y - smoothMouse.y) * 0.055;

    gl.useProgram(prog);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, sA.tex);
    gl.uniform1i(locs.texA, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, (sB?.ready ? sB : sA).tex);
    gl.uniform1i(locs.texB, 1);

    gl.uniform2f(locs.res, canvas.width, canvas.height);
    gl.uniform2f(locs.sizeA, sA.w, sA.h);
    gl.uniform2f(locs.sizeB, (sB?.ready ? sB : sA).w, (sB?.ready ? sB : sA).h);
    gl.uniform1f(locs.horizonA, sA.horizon);
    gl.uniform1f(locs.horizonB, (sB?.ready ? sB : sA).horizon);
    gl.uniform1f(locs.mix, morphing ? mixProgress : 0.0);
    gl.uniform1f(locs.time, paused ? 1.0 : t);
    gl.uniform2f(locs.mouse, smoothMouse.x, smoothMouse.y);

    for (let i = 0; i < 8; i++) {
      gl.uniform3f(locs.ripples[i], ripples[i].x, ripples[i].y, ripples[i].t);
    }

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function loop() {
    rafId = null;
    if (!visible) return;
    renderFrame();
    if (!paused) rafId = requestAnimationFrame(loop);
  }

  if (!paused) rafId = requestAnimationFrame(loop);

  const api = {
    setScene(newIdx) {
      const clamped = Math.max(0, Math.min(loadedScenes.length - 1, newIdx));
      if (clamped === idxA && !morphing) {
        addRipple(0.5, (loadedScenes[idxA]?.horizon ?? 0.55) + 0.14);
        return;
      }
      if (morphing) idxA = idxB;
      idxB = clamped;
      mixProgress = 0.001;
      morphing = true;
      addRipple(0.5, 0.72);
      if (paused) {
        idxA = clamped;
        morphing = false;
        renderFrame();
      }
    },
    dropRipple(x, y) {
      const h = loadedScenes[idxA]?.horizon ?? 0.55;
      addRipple(x ?? (0.35 + Math.random() * 0.3), y ?? (h + 0.1 + Math.random() * 0.22));
    },
    togglePause() {
      paused = !paused;
      if (!paused && !rafId) rafId = requestAnimationFrame(loop);
      return paused;
    }
  };
  window.SurrealHorizon = api;
  return api;
}
