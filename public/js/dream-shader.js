// dream-shader.js — Interactive WebGL GLSL Skyspace & Water Caustics Shader
// Honors prefers-reduced-motion, WCAG 2.2.2 Pause/Play control, DPR<=1.5, and offscreen culling.

const VERTEX_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SRC = `
precision mediump float;
varying vec2 v_uv;
uniform float u_time;
uniform vec2 u_res;
uniform vec2 u_pointer;
uniform float u_pulse;
uniform vec3 u_colA;
uniform vec3 u_colB;
uniform vec3 u_colC;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02 + vec2(0.13, -0.09);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
  vec2 ptr = (u_pointer - 0.5) * vec2(aspect, 1.0);

  float dist = length(p - ptr);
  float ripple = sin(dist * 18.0 - u_time * 2.4) * exp(-dist * 3.8) * (0.045 + u_pulse * 0.08);

  float t = u_time * 0.16;
  vec2 q = vec2(
    fbm(p * 1.6 + vec2(t * 0.6, -t * 0.4)),
    fbm(p * 1.6 + vec2(-t * 0.5, t * 0.7) + 3.1)
  );
  vec2 r = vec2(
    fbm(p * 2.1 + 1.8 * q + vec2(1.7, 9.2) + t * 0.35 + ripple),
    fbm(p * 2.1 + 1.8 * q + vec2(8.3, 2.8) - t * 0.28 - ripple)
  );

  float f = fbm(p * 1.8 + 2.2 * r);

  // Horizon water reflection band in lower third
  float horizon = smoothstep(0.46, 0.08, uv.y);
  float waterWave = sin((uv.x * 26.0 + f * 8.0) + u_time * 1.1) * 0.5 + 0.5;
  float caustics = pow(waterWave, 4.0) * horizon * 0.22;

  vec3 col = mix(u_colA, u_colB, smoothstep(0.18, 0.84, f));
  col = mix(col, u_colC, smoothstep(0.45, 0.95, length(q)) * 0.68);
  col += vec3(0.96, 0.84, 0.64) * (caustics + u_pulse * 0.09 * exp(-dist * 2.4));

  // Subtle architectural arch vignette + analog film grain
  float vig = smoothstep(1.15, 0.22, length(p * vec2(0.88, 0.95)));
  col *= mix(0.76, 1.05, vig);
  float grain = (hash(uv * u_res + fract(u_time)) - 0.5) * 0.032;
  col += grain;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const MOOD_PALETTES = [
  // 0: Abyssal Horizon & Travertine Sun (Default / Tidal Glass)
  {
    a: [0.11, 0.22, 0.27], // Deep Aegean water
    b: [0.85, 0.76, 0.64], // Warm sunlit travertine cloud
    c: [0.74, 0.36, 0.22]  // Terracotta dusk horizon
  },
  // 1: Sunlit Limestone & Antique Brass (Hidden Stairwell)
  {
    a: [0.18, 0.16, 0.14], // Charcoal shadow
    b: [0.91, 0.84, 0.72], // Alabaster light shaft
    c: [0.76, 0.56, 0.26]  // Spun brass key
  },
  // 2: Pre-Dawn Astral Gold & Slate (Lucid Flight)
  {
    a: [0.09, 0.15, 0.22], // Pre-dawn slate sky
    b: [0.88, 0.74, 0.52], // Morning gold
    c: [0.34, 0.51, 0.58]  // Lucid horizon mist
  }
];

export function initDreamShader(canvasId = 'dream-shader-canvas') {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return null;

  const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' });
  if (!gl) {
    canvas.style.background = 'linear-gradient(160deg, #1d3942 0%, #c99f6c 58%, #201c18 100%)';
    return null;
  }

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  const vs = compile(gl.VERTEX_SHADER, VERTEX_SRC);
  const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SRC);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);

  const posLoc = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  const uTime = gl.getUniformLocation(prog, 'u_time');
  const uRes = gl.getUniformLocation(prog, 'u_res');
  const uPtr = gl.getUniformLocation(prog, 'u_pointer');
  const uPulse = gl.getUniformLocation(prog, 'u_pulse');
  const uColA = gl.getUniformLocation(prog, 'u_colA');
  const uColB = gl.getUniformLocation(prog, 'u_colB');
  const uColC = gl.getUniformLocation(prog, 'u_colC');

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let userPaused = localStorage.getItem('dc_shader_paused') === '1';
  let inViewport = true;
  let rafId = 0;
  let startTs = performance.now();
  let frozenElapsed = 4.2;

  let targetPtr = { x: 0.52, y: 0.58 };
  let curPtr = { x: 0.52, y: 0.58 };
  let pulseVal = 0;

  let curCols = {
    a: [...MOOD_PALETTES[0].a],
    b: [...MOOD_PALETTES[0].b],
    c: [...MOOD_PALETTES[0].c]
  };
  let targetCols = MOOD_PALETTES[0];

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.floor(rect.width * dpr));
    const h = Math.max(1, Math.floor(rect.height * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  function lerpArr(cur, tgt, k) {
    cur[0] += (tgt[0] - cur[0]) * k;
    cur[1] += (tgt[1] - cur[1]) * k;
    cur[2] += (tgt[2] - cur[2]) * k;
  }

  function renderFrame(now, singleStatic = false) {
    resize();
    const elapsed = singleStatic ? frozenElapsed : (now - startTs) * 0.001;
    curPtr.x += (targetPtr.x - curPtr.x) * 0.06;
    curPtr.y += (targetPtr.y - curPtr.y) * 0.06;
    pulseVal *= 0.93;

    const k = singleStatic ? 1.0 : 0.045;
    lerpArr(curCols.a, targetCols.a, k);
    lerpArr(curCols.b, targetCols.b, k);
    lerpArr(curCols.c, targetCols.c, k);

    gl.uniform1f(uTime, elapsed);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform2f(uPtr, curPtr.x, curPtr.y);
    gl.uniform1f(uPulse, pulseVal);
    gl.uniform3fv(uColA, curCols.a);
    gl.uniform3fv(uColB, curCols.b);
    gl.uniform3fv(uColC, curCols.c);

    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  function shouldAnimate() {
    return !reducedMotionQuery.matches && !userPaused && inViewport && !document.hidden;
  }

  function tick(now) {
    rafId = 0;
    if (!shouldAnimate()) return;
    renderFrame(now, false);
    rafId = requestAnimationFrame(tick);
  }

  function syncLoop() {
    if (shouldAnimate()) {
      if (!rafId) rafId = requestAnimationFrame(tick);
    } else {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      renderFrame(performance.now(), true);
    }
  }

  window.addEventListener('resize', () => {
    resize();
    if (!shouldAnimate()) renderFrame(performance.now(), true);
  }, { passive: true });

  const stage = canvas.closest('#hero-stage') || canvas.parentElement;
  stage?.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    if (!r.width || !r.height) return;
    targetPtr.x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    targetPtr.y = Math.min(1, Math.max(0, 1.0 - (e.clientY - r.top) / r.height));
  }, { passive: true });

  const io = new IntersectionObserver((entries) => {
    inViewport = entries.some((en) => en.isIntersecting);
    syncLoop();
  }, { threshold: 0.02 });
  io.observe(canvas);

  document.addEventListener('visibilitychange', syncLoop);
  reducedMotionQuery.addEventListener?.('change', syncLoop);

  const api = {
    setMood(idx) {
      targetCols = MOOD_PALETTES[idx % MOOD_PALETTES.length] || MOOD_PALETTES[0];
      pulseVal = Math.min(1, pulseVal + 0.55);
      if (!shouldAnimate()) renderFrame(performance.now(), true);
    },
    pulse(strength = 0.45) {
      pulseVal = Math.min(1.0, pulseVal + strength);
    },
    isPaused() {
      return userPaused || reducedMotionQuery.matches;
    },
    togglePause() {
      userPaused = !userPaused;
      localStorage.setItem('dc_shader_paused', userPaused ? '1' : '0');
      if (userPaused) {
        frozenElapsed = (performance.now() - startTs) * 0.001;
      } else {
        startTs = performance.now() - frozenElapsed * 1000;
      }
      syncLoop();
      return userPaused;
    }
  };

  window.DreamShader = api;
  resize();
  syncLoop();
  return api;
}
