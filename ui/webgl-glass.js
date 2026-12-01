(() => {
  const VERT_SRC = `
    attribute vec2 aPos;
    varying vec2 vUv;
    void main() {
      vUv = aPos * 0.5 + 0.5;
      gl_Position = vec4(aPos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;
    varying vec2 vUv;

    uniform sampler2D uBgTex;
    uniform float uHasTex;
    uniform vec2 uRes;
    uniform vec3 uTint;
    uniform float uAlpha;
    uniform float uIsPill;

    vec3 sampleCleanBlur(vec2 uv, float radiusPx) {
      if (uHasTex < 0.5) {
        return mix(uTint * 0.32, vec3(0.10, 0.12, 0.16), uv.y);
      }
      vec2 t = radiusPx / max(uRes, vec2(1.0));
      vec3 c = texture2D(uBgTex, clamp(uv, 0.002, 0.998)).rgb * 0.18;

      // Inner ring (4 taps)
      c += texture2D(uBgTex, clamp(uv + vec2( t.x,  0.0), 0.002, 0.998)).rgb * 0.095;
      c += texture2D(uBgTex, clamp(uv + vec2(-t.x,  0.0), 0.002, 0.998)).rgb * 0.095;
      c += texture2D(uBgTex, clamp(uv + vec2( 0.0,  t.y), 0.002, 0.998)).rgb * 0.095;
      c += texture2D(uBgTex, clamp(uv + vec2( 0.0, -t.y), 0.002, 0.998)).rgb * 0.095;

      // Diagonal mid ring (4 taps)
      c += texture2D(uBgTex, clamp(uv + vec2( t.x,  t.y) * 0.9, 0.002, 0.998)).rgb * 0.065;
      c += texture2D(uBgTex, clamp(uv + vec2(-t.x,  t.y) * 0.9, 0.002, 0.998)).rgb * 0.065;
      c += texture2D(uBgTex, clamp(uv + vec2( t.x, -t.y) * 0.9, 0.002, 0.998)).rgb * 0.065;
      c += texture2D(uBgTex, clamp(uv + vec2(-t.x, -t.y) * 0.9, 0.002, 0.998)).rgb * 0.065;

      // Outer ring (4 taps)
      c += texture2D(uBgTex, clamp(uv + vec2( t.x * 1.7,  0.0), 0.002, 0.998)).rgb * 0.045;
      c += texture2D(uBgTex, clamp(uv + vec2(-t.x * 1.7,  0.0), 0.002, 0.998)).rgb * 0.045;
      c += texture2D(uBgTex, clamp(uv + vec2( 0.0,  t.y * 1.7), 0.002, 0.998)).rgb * 0.045;
      c += texture2D(uBgTex, clamp(uv + vec2( 0.0, -t.y * 1.7), 0.002, 0.998)).rgb * 0.045;

      return c;
    }

    vec3 boostVibrancy(vec3 col, float sat) {
      float lum = dot(col, vec3(0.299, 0.587, 0.114));
      return mix(vec3(lum), col, sat);
    }

    void main() {
      // Straight window-edge distance in pixels (no inward corner rounding)
      vec2 distFromEdgePx = min(vUv, 1.0 - vUv) * uRes;
      float minEdgePx = min(distFromEdgePx.x, distFromEdgePx.y);
      float bezelPx = uIsPill > 0.5 ? 10.0 : 16.0;

      // Smooth edge normal pointing outward from window borders
      vec2 edgeDir = vec2(0.0);
      float edgeMaskX = 1.0 - smoothstep(0.0, bezelPx, distFromEdgePx.x);
      float edgeMaskY = 1.0 - smoothstep(0.0, bezelPx, distFromEdgePx.y);
      edgeDir.x = (vUv.x < 0.5 ? -1.0 : 1.0) * edgeMaskX;
      edgeDir.y = (vUv.y < 0.5 ? -1.0 : 1.0) * edgeMaskY;

      vec2 bgUv = vec2(vUv.x, 1.0 - vUv.y);

      // Gentle, clean Apple glass edge refraction (no blocky distortion)
      vec2 refractShift = edgeDir * vec2(0.016, -0.016);
      float blurPx = mix(5.5, 11.0, smoothstep(0.0, bezelPx, minEdgePx));

      vec3 colR = sampleCleanBlur(bgUv - refractShift * 1.12, blurPx);
      vec3 colG = sampleCleanBlur(bgUv - refractShift * 1.00, blurPx);
      vec3 colB = sampleCleanBlur(bgUv - refractShift * 0.88, blurPx);
      vec3 glassBg = boostVibrancy(vec3(colR.r, colG.g, colB.b), 1.18);

      // Clean subtle tint so lyrics remain crisp & readable
      float tintMix = clamp((uAlpha - 0.15) * 0.34, 0.04, 0.34);
      vec3 col = mix(glassBg, uTint * 0.22, tintMix);

      // Crisp 1.5px Apple specular glass rim along top & edges
      float topSpec = (1.0 - smoothstep(0.0, 2.2, (1.0 - vUv.y) * uRes.y)) * 0.24;
      float edgeSpec = (1.0 - smoothstep(0.0, 1.8, minEdgePx)) * 0.16;
      col += vec3(0.96, 0.98, 1.0) * (topSpec + edgeSpec);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  let canvas = null;
  let gl = null;
  let program = null;
  let bgTex = null;
  let hasTex = false;
  let locs = {};
  let rafId = null;
  let captureTimer = null;
  let isCapturing = false;
  let enabled = false;
  let boostUntil = 0;

  let tintColor = [0.07, 0.07, 0.08];
  let glassAlpha = 0.65;
  let isPillMode = false;

  function compileShader(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn("WebGL shader error:", gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function initGL() {
    canvas = document.getElementById("webglGlassCanvas");
    if (!canvas) return false;
    gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: false, antialias: true });
    if (!gl) return false;

    const vs = compileShader(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return false;

    program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("WebGL link error:", gl.getProgramInfoLog(program));
      return false;
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    bgTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, bgTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    locs = {
      uBgTex: gl.getUniformLocation(program, "uBgTex"),
      uHasTex: gl.getUniformLocation(program, "uHasTex"),
      uRes: gl.getUniformLocation(program, "uRes"),
      uTint: gl.getUniformLocation(program, "uTint"),
      uAlpha: gl.getUniformLocation(program, "uAlpha"),
      uIsPill: gl.getUniformLocation(program, "uIsPill"),
    };

    return true;
  }

  function resizeCanvas() {
    if (!canvas || !gl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    }
  }

  async function captureLoop() {
    if (!enabled) {
      captureTimer = null;
      return;
    }

    if (!document.hidden && !isCapturing && window.__TAURI__?.core?.invoke) {
      isCapturing = true;
      try {
        const maxDim = isPillMode ? 380 : 512;
        const buf = await window.__TAURI__.core.invoke("capture_behind_widget", { maxDim });
        if (buf && buf.byteLength > 4 && gl && bgTex) {
          const view = new DataView(buf);
          const w = view.getUint16(0, true);
          const h = view.getUint16(2, true);
          const pixels = new Uint8Array(buf, 4);
          if (w > 0 && h > 0 && pixels.length === w * h * 4) {
            gl.bindTexture(gl.TEXTURE_2D, bgTex);
            gl.texImage2D(
              gl.TEXTURE_2D,
              0,
              gl.RGBA,
              w,
              h,
              0,
              gl.RGBA,
              gl.UNSIGNED_BYTE,
              pixels
            );
            hasTex = true;
          }
        }
      } catch (_) {
      } finally {
        isCapturing = false;
      }
    }

    // Expanded: Realtime 30fps (33ms); Notch: Lightweight (100ms when boosted, 450ms idle)
    const isBoosted = performance.now() < boostUntil;
    const delay = !isPillMode ? 33 : isBoosted ? 100 : 450;
    captureTimer = setTimeout(captureLoop, delay);
  }

  function render() {
    if (!enabled || !gl || !program) {
      rafId = null;
      return;
    }

    if (document.hidden) {
      rafId = requestAnimationFrame(render);
      return;
    }

    resizeCanvas();

    gl.useProgram(program);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, bgTex);
    gl.uniform1i(locs.uBgTex, 0);
    gl.uniform1f(locs.uHasTex, hasTex ? 1.0 : 0.0);

    gl.uniform2f(locs.uRes, canvas.width, canvas.height);
    gl.uniform3fv(locs.uTint, tintColor);
    gl.uniform1f(locs.uAlpha, glassAlpha);
    gl.uniform1f(locs.uIsPill, isPillMode ? 1.0 : 0.0);

    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    rafId = requestAnimationFrame(render);
  }

  window.WebGLGlass = {
    setEnabled(next) {
      if (!canvas && !initGL()) return;
      enabled = Boolean(next);
      canvas.classList.toggle("hidden", !enabled);
      if (enabled) {
        this.boost(600);
        if (!rafId) rafId = requestAnimationFrame(render);
        if (!captureTimer) captureLoop();
      } else {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
        if (captureTimer) {
          clearTimeout(captureTimer);
          captureTimer = null;
        }
      }
    },
    boost(ms = 600) {
      const nextUntil = performance.now() + ms;
      if (nextUntil > boostUntil) boostUntil = nextUntil;
      if (enabled && !isCapturing && captureTimer) {
        clearTimeout(captureTimer);
        captureLoop();
      }
    },
    setPillMode(pill) {
      isPillMode = Boolean(pill);
      this.boost(600);
    },
    setColors(tintRgb) {
      if (tintRgb) {
        tintColor = [tintRgb.r / 255, tintRgb.g / 255, tintRgb.b / 255];
      }
    },
    setAlpha(a) {
      glassAlpha = Math.max(0.15, Math.min(1.0, a));
    },
  };
})();
