const vertexSource = `#version 300 es
precision highp float;

layout(location=0) in vec2 aTube;
layout(location=1) in vec4 aFiber;

uniform float uTime;
uniform float uAspect;
uniform vec2 uPointer;
uniform float uPulse;

out vec3 vPosition;
out vec3 vNormal;
out float vRun;
out float vPulse;
flat out float vSeed;

const float PI = 3.14159265;
const float TAU = 6.28318531;

mat2 spin(float angle) {
  float c = cos(angle);
  float s = sin(angle);
  return mat2(c, s, -s, c);
}

float pulseAt(float t) {
  if (uPulse < 0.0 || uPulse > 2.65) return 0.0;
  float head = 1.8 + uPulse * 3.2;
  float gap = atan(sin(t - head), cos(t - head));
  return exp(-gap * gap * 12.0) * smoothstep(0.0, 0.14, uPulse)
    * (1.0 - smoothstep(1.8, 2.65, uPulse));
}

vec3 path(float t) {
  float seed = aFiber.w;
  float time = uTime;
  float loosen = smoothstep(0.84, 0.99, seed);
  float wave = pulseAt(t);
  float radius = 1.34 + 0.078 * sin(2.0 * t - time * 0.52)
    + 0.064 * cos(3.0 * t + time * 0.36);
  float height = 0.12 * sin(2.0 * t + time * 0.4)
    + 0.038 * cos(3.0 * t - time * 0.7);
  // The bundle wraps three times around the core. Each wire counter-twists within it.
  float turn = 3.0 * t + aFiber.x + time * (0.65 + loosen * 0.29)
    + 0.37 * sin(2.0 * t - time * 0.8)
    + 0.20 * cos(3.0 * t + time * 0.38 + aFiber.x);
  float bundleRadius = 0.207 + 0.052 * sin(3.0 * t + time * 0.82 + aFiber.x)
    + 0.057 * loosen + 0.12 * wave;
  float braid = aFiber.y - 2.0 * t + 0.51 * sin(3.0 * t + time * 0.72 + aFiber.x)
    + time * (0.92 + seed * 0.6);
  float spread = aFiber.z * (0.092 + 0.07 * sin(t * 2.0 + aFiber.x + time * 0.6)
    + loosen * 0.09 + wave * 0.10);
  vec2 offset = spin(turn) * vec2(bundleRadius + cos(braid) * spread * 1.12,
    sin(braid) * spread * 1.55);
  offset += loosen * 0.036 * vec2(cos(6.0 * t - time * 1.6 + seed * TAU),
    sin(5.0 * t + time * 1.3 + seed * TAU));
  return vec3(vec2(cos(t), sin(t)) * (radius + offset.x), height + offset.y);
}

vec3 modelToView(vec3 point) {
  point.yz = spin(0.99 + 0.13 * sin(uTime * 0.42) - uPointer.y * 0.33) * point.yz;
  point.xz = spin(-0.25 + 0.16 * sin(uTime * 0.33 + 0.8) + uPointer.x * 0.42) * point.xz;
  point.xy = spin(0.63 + 0.12 * sin(uTime * 0.28) + uPointer.x * 0.19) * point.xy;
  return point;
}

void main() {
  float t = aTube.x;
  vec3 p = path(t);
  vec3 tangent = normalize(path(t + 0.002) - p);
  vec3 normal = normalize(cross(tangent, vec3(0.0, 0.0, 1.0)));
  vec3 binormal = cross(normal, tangent);
  vec3 section = cos(aTube.y) * normal + sin(aTube.y) * binormal;
  float seed = aFiber.w;
  float cable = 1.0 - smoothstep(0.06, 0.21, seed);
  float thickness = mix(0.0032, 0.0062, seed * seed) + 0.0095 * cable;
  float ribbing = 1.0 + 0.11 * cable
    * cos(t * 61.0 + seed * 6.3);
  vec3 position = modelToView(p + section * thickness * ribbing);
  vPosition = position;
  vNormal = modelToView(section);
  vRun = t;
  vSeed = seed;
  vPulse = pulseAt(t);
  float depth = 5.7 - position.z;
  gl_Position = vec4(position.xy * vec2(3.28 / uAspect, 3.28), (depth - 5.7) * 0.92, depth);
}
`;

const fragmentSource = `#version 300 es
precision highp float;

in vec3 vPosition;
in vec3 vNormal;
in float vRun;
in float vPulse;
flat in float vSeed;
uniform float uTime;
uniform vec2 uPointer;
out vec4 color;

float reflection(vec3 normal, vec3 eye, vec3 light, float size) {
  return pow(max(dot(normal, normalize(light + eye)), 0.0), size);
}

void main() {
  vec3 n = normalize(vNormal);
  vec3 eye = normalize(vec3(0.0, 0.0, 5.7) - vPosition);
  if (dot(n, eye) < 0.0) n = -n;
  vec3 key = normalize(vec3(-0.51 + 0.36 * uPointer.x, 0.73 - 0.28 * uPointer.y, 0.62));
  vec3 rim = normalize(vec3(0.92, 0.25, -0.52));
  vec3 edge = normalize(vec3(-0.18, -0.96, 0.30));
  float darkMetal = mix(0.26, 0.19, vSeed);
  float primary = reflection(n, eye, key, 7.0) * 0.60 + reflection(n, eye, key, 41.0) * 0.99;
  float secondary = reflection(n, eye, rim, 9.0) + reflection(n, eye, rim, 41.0) * 0.47;
  float lower = reflection(n, eye, edge, 10.0);
  float ridges = 0.84 + 0.16 * cos(117.0 * vRun + vSeed * 5.0 + 0.5 * uTime);
  float silver = 1.0 - smoothstep(0.40, 0.87, vSeed);
  vec3 metal = mix(vec3(0.32, 0.11, 0.59), vec3(0.82, 0.87, 1.0), silver);
  vec3 lit = darkMetal * metal + primary * mix(vec3(0.60, 0.34, 1.0), vec3(0.98, 0.99, 1.0), silver)
    + secondary * vec3(0.51, 0.16, 1.0) * 0.91 + lower * vec3(0.44, 0.44, 0.84) * 0.82;
  lit *= mix(1.0, ridges, 1.0 - smoothstep(0.05, 0.16, vSeed));

  float run = 3.0 * vRun - uTime * (2.8 + 2.0 * vSeed) + vSeed * 24.0;
  float light = pow(max(cos(run), 0.0), 28.0);
  float afterglow = pow(max(cos(run - 0.16), 0.0), 8.0);
  float emissive = smoothstep(0.84, 0.96, vSeed) * (light * 0.8 + afterglow * 0.16);
  lit += emissive * vec3(0.65, 0.19, 1.0);
  lit += vPulse * (0.18 + primary * 0.7 + emissive) * vec3(0.65, 0.72, 1.0);
  float depth = clamp(0.84 + vPosition.z * 0.31, 0.46, 1.15);
  color = vec4(1.0 - exp(-lit * depth * 1.22), 1.0);
}
`;

const compositeVertex = `#version 300 es
out vec2 vUv;
void main() {
  vec2 triangle = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = triangle;
  gl_Position = vec4(triangle * 2.0 - 1.0, 0.0, 1.0);
}
`;

const compositeFragment = `#version 300 es
precision highp float;
uniform sampler2D uTexture;
in vec2 vUv;
out vec4 color;

void main() {
  vec4 wire = texture(uTexture, vUv);
  vec3 nearGlow = textureLod(uTexture, vUv, 2.5).rgb;
  vec3 softGlow = textureLod(uTexture, vUv, 4.4).rgb;
  vec3 glow = (nearGlow * 0.18 + softGlow * 0.23) * vec3(0.69, 0.43, 1.0);
  vec3 rgb = min(wire.rgb + (1.0 - wire.rgb) * glow, vec3(1.0));
  color = vec4(rgb, max(wire.a, max(rgb.r, max(rgb.g, rgb.b))));
}
`;

function createProgram(gl, vertexCode, fragmentCode) {
  const shaders = [];
  const program = gl.createProgram();
  try {
    for (const [type, source] of [[gl.VERTEX_SHADER, vertexCode], [gl.FRAGMENT_SHADER, fragmentCode]]) {
      const shader = gl.createShader(type);
      shaders.push(shader);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(shader));
      }
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program));
    }
    return program;
  } catch (error) {
    gl.deleteProgram(program);
    throw error;
  } finally {
    for (const shader of shaders) gl.deleteShader(shader);
  }
}

function tubeMesh(steps, sides) {
  const vertices = new Float32Array((steps + 1) * (sides + 1) * 2);
  const indices = new Uint16Array(steps * sides * 6);
  const stride = sides + 1;
  const turn = Math.PI * 2;
  let vertex = 0;
  let index = 0;

  for (let step = 0; step <= steps; step += 1) {
    for (let side = 0; side <= sides; side += 1) {
      vertices[vertex++] = step / steps * turn;
      vertices[vertex++] = side / sides * turn;
      if (step === steps || side === sides) continue;

      const start = step * stride + side;
      indices[index++] = start;
      indices[index++] = start + stride;
      indices[index++] = start + 1;
      indices[index++] = start + 1;
      indices[index++] = start + stride;
      indices[index++] = start + stride + 1;
    }
  }
  return { vertices, indices };
}

function fiberSeeds(count) {
  const turn = Math.PI * 2;
  const groups = 5;
  const data = new Float32Array(count * 4);
  for (let index = 0; index < count; index += 1) {
    const seed = (index * 0.61803398875 + 0.37) % 1;
    const inGroup = Math.floor(index / groups);
    // Spread the wires evenly through the cross-section of each bundle.
    data.set([
      (index % groups) / groups * turn,
      inGroup * 2.39996323 + (index % groups) * 0.48,
      Math.sqrt(((inGroup * 0.7548776662 + 0.13) % 1)),
      seed,
    ], index * 4);
  }
  return data;
}

export function createRingRenderer(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;

  const compact = window.matchMedia('(max-width: 620px), (pointer: coarse)').matches;
  const strands = compact ? 95 : 155;
  const mesh = tubeMesh(compact ? 144 : 192, compact ? 5 : 6);
  const release = [];
  const allocate = (kind) => {
    const object = gl['create' + kind]();
    release.push(() => gl['delete' + kind](object));
    return object;
  };
  const program = (vertex, fragment) => {
    const object = createProgram(gl, vertex, fragment);
    release.push(() => gl.deleteProgram(object));
    return object;
  };
  const destroy = () => {
    for (const deleteObject of release) deleteObject();
    release.length = 0;
  };

  try {
    const wires = program(vertexSource, fragmentSource);
    const composite = program(compositeVertex, compositeFragment);
    const uniform = Object.fromEntries(['uTime', 'uAspect', 'uPointer', 'uPulse'].map(
      (name) => [name, gl.getUniformLocation(wires, name)],
    ));
    const model = allocate('VertexArray');
    gl.bindVertexArray(model);
    const attribute = (location, size, values, divisor) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, allocate('Buffer'));
      gl.bufferData(gl.ARRAY_BUFFER, values, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(location);
      gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
      gl.vertexAttribDivisor(location, divisor);
    };
    attribute(0, 2, mesh.vertices, 0);
    attribute(1, 4, fiberSeeds(strands), 1);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, allocate('Buffer'));
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
    const screen = allocate('VertexArray');

    const multisampled = allocate('Framebuffer');
    const resolved = allocate('Framebuffer');
    const surface = allocate('Renderbuffer');
    const depth = allocate('Renderbuffer');
    const texture = allocate('Texture');
    const colorSamples = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.RGBA8, gl.SAMPLES);
    const depthSamples = gl.getInternalformatParameter(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, gl.SAMPLES);
    const samples = colorSamples.find((count) => count <= (compact ? 2 : 4) && depthSamples.includes(count))
      ?? colorSamples.find((count) => depthSamples.includes(count))
      ?? 0;

    gl.useProgram(composite);
    gl.uniform1i(gl.getUniformLocation(composite, 'uTexture'), 0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    function resize() {
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return false;
      const ratio = Math.min(window.devicePixelRatio || 1, 1.75, 1120 / Math.max(clientWidth, clientHeight));
      const width = Math.round(clientWidth * ratio);
      const height = Math.round(clientHeight * ratio);
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);

      gl.bindFramebuffer(gl.FRAMEBUFFER, multisampled);
      gl.bindRenderbuffer(gl.RENDERBUFFER, surface);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.RGBA8, width, height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, surface);
      gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, gl.DEPTH_COMPONENT16, width, height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);
      const samplingReady = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;

      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, resolved);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      return samplingReady && gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    }

    function draw(time, x, y, pulse) {
      const { width, height } = canvas;
      gl.bindFramebuffer(gl.FRAMEBUFFER, multisampled);
      gl.enable(gl.DEPTH_TEST);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(wires);
      gl.uniform1f(uniform.uTime, time);
      gl.uniform1f(uniform.uAspect, width / height);
      gl.uniform2f(uniform.uPointer, x, y);
      gl.uniform1f(uniform.uPulse, pulse);
      gl.bindVertexArray(model);
      gl.drawElementsInstanced(gl.TRIANGLES, mesh.indices.length, gl.UNSIGNED_SHORT, 0, strands);

      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, multisampled);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, resolved);
      // Resolve the wire edges, then reuse the mip levels for the two glow widths.
      gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.disable(gl.DEPTH_TEST);
      gl.useProgram(composite);
      gl.bindVertexArray(screen);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    return { resize, draw, destroy };
  } catch (error) {
    destroy();
    console.warn('WebGL ring could not be initialized.', error);
    return null;
  }
}
