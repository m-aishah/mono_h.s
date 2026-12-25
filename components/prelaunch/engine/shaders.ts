export const VERTEX_SHADER = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const SILK = `
precision highp float;
uniform vec2 resolution;
uniform float time, stir;

float softLimit(float x) {
  float a = exp(x), b = exp(-x);
  return (a - b) / (a + b);
}

float hash(vec2 p) {
  p = fract(p * vec2(.1031, .1030));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x * 97.);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(
    mix(hash(i), hash(i + vec2(1, 0)), f.x),
    mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x),
    f.y
  ) * 2. - 1.;
}

float folds(vec2 p) {
  float c = .946, s = -.324;
  float u = p.x * c + p.y * s, v = -p.x * s + p.y * c;
  float gust = 1. + stir;
  u += gust * (.028 * sin(v * 3.1 - time * .72 + u * 1.7) + .014 * sin(v * 6.3 - time * 1.05 + u * 3.1));
  u = u * (1. + .16 * v) + .09 * noise(vec2(u * 1.1 + 3., v * 1.2 - time * .05));
  float a = .72 + .40 * noise(vec2(u * 1.8 + 9., v * .8 - time * .09));
  float b = .62 + .45 * noise(vec2(u * 2.9 + 21., v * .9 - time * .12));
  float wide = .5 + .5 * sin(6.2832 * (1.45 * u + .10 * noise(vec2(u * 1.5, v + 5.))));
  float mid = .5 + .5 * sin(6.2832 * (2.6 * u + .14 * noise(vec2(u * 2. + 7., v * 1.1)) + .37));
  float fine = .5 + .5 * sin(6.2832 * (4.7 * u + .16 * noise(vec2(u * 3. + 2., v * 1.3)) + .7));
  return a * wide * sqrt(wide + .02) + .30 * b * mid * mid + .075 * b * fine * fine;
}

float foldLight(vec2 q) {
  float e = .006;
  float h = folds(q);
  float dx = (folds(q + vec2(e, 0)) - h) / e, dy = (folds(q + vec2(0, e)) - h) / e;
  vec3 normal = normalize(vec3(-dx * .17, -dy * .17, 1.));
  return (dot(normal, normalize(vec3(-.62, -.30, .72))) - .72) * 1.05 + (h - .55) * .16;
}

float compress(float light) {
  return light < 0. ? -.62 * softLimit(-light / .62) : .34 * softLimit(light / .34);
}

vec3 ivory(float light, float grain) {
  return vec3(.957, .950, .930) + light * vec3(.17, .175, .185) * (light > 0. ? .25 : 1.) + grain * .005;
}

vec3 ink(float light, float grain) {
  return vec3(.150, .147, .136) + light * vec3(.23, .228, .215) + grain * .010;
}

vec3 sage(float light, float grain) {
  return vec3(.645, .630, .580) + light * vec3(.52, .52, .51) + grain * .014;
}
`;

export const BLENDED_CLOTH = `${SILK}
uniform float inkCover, sageCover;

void main() {
  vec2 q = gl_FragCoord.xy / resolution.y;
  q.y = 1. - q.y;
  if (resolution.x < resolution.y) q *= .72;
  float light = compress(foldLight(q));
  float grain = hash(gl_FragCoord.xy) - .5;
  vec3 color = mix(ivory(light, grain), ink(light, grain), inkCover);
  gl_FragColor = vec4(mix(color, sage(light, grain), sageCover), 1.);
}`;

export const SLIDING_CLOTH = `${SILK}
uniform float ivoryCover, inkCover, ivoryReturn, sageCover;

void main() {
  float aspect = resolution.y / resolution.x;
  float scale = 1.;
  vec2 q = gl_FragCoord.xy / resolution.y;
  q.y = 1. - q.y;
  float y = q.y, x = gl_FragCoord.x / resolution.x;
  if (resolution.x < resolution.y) {
    scale = 1.5;
    q = q * scale + vec2(.12, 0.);
  }

  float top = 0., slide = 0., fromHem = 1., moving = 0., shade = 1.;
  for (int i = 0; i < 4; i++) {
    float cover = i == 0 ? ivoryCover : (i == 1 ? inkCover : (i == 2 ? ivoryReturn : sageCover));
    float motion = sin(3.1416 * cover);
    float hem = mix(1.16, -.3422 * aspect - .16, cover) + motion * (
      .055 * sin(y * 3.4 + cover * 5. - .6) +
      .020 * sin(y * 8. - time * 1.5 + cover * 13.) +
      .008 * sin(y * 19. + time * 2.1 + cover * 21.)
    );
    float inside = x - hem - .3422 * y * aspect;
    if (inside > 0.) {
      top = float(i) + 1.;
      fromHem = inside;
      moving = motion;
      slide = (1. - cover) * 1.15 * scale / aspect;
      shade = 1.;
    } else if (cover > .001) {
      float puff = .75 + .25 * sin(y * 6. + cover * 7.);
      shade *= 1. - motion * (.34 * exp(inside / (.13 * puff)) + .22 * exp(inside / .028));
      slide -= motion * .05 * exp(inside / .16);
    }
  }
  q.x -= slide;
  q.y += slide * .10;

  float light = foldLight(q);
  if (top > .5) {
    float ripple = .7 + .3 * sin(y * 7. + time * .9);
    light += moving * (
      .10 * exp(-pow((fromHem - .030) / .020, 2.)) -
      .24 * ripple * exp(-pow((fromHem - .105) / .045, 2.)) +
      .07 * exp(-pow((fromHem - .19) / .05, 2.)) -
      .10 * ripple * exp(-pow((fromHem - .29) / .06, 2.))
    );
  }
  light = compress(light);

  float grain = hash(gl_FragCoord.xy) - .5;
  bool isInk = top > 1.5 && top < 2.5;
  bool isSage = top > 3.5;
  vec3 color = isInk ? ink(light, grain) : (isSage ? sage(light, grain) : ivory(light, grain));

  if (top > .5 && moving > .01) {
    float px = 1.4 / resolution.x;
    float dash = step(.42, fract(y * aspect * 21.));
    float stitch = (1. - smoothstep(px * .7, px * 1.6, abs(fromHem - .036))) * dash;
    vec3 thread = isInk ? vec3(.52, .51, .48) : (isSage ? vec3(.88, .86, .81) : vec3(.55, .53, .49));
    color = mix(color, thread, stitch * .75 * smoothstep(0., .25, moving));
    color *= mix(.80, 1., smoothstep(0., .007, fromHem));
  }
  gl_FragColor = vec4(color * shade, 1.);
}`;
