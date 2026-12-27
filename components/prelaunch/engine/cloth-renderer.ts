import { CLOTH, VERTEX_SHADER } from "./shaders";
import { HERO_WIPE, easeSegment } from "./timeline";

const FRAME_INTERVAL = 30;
const MAX_SIDE = 900;
const SWATCH_RATIO = 0.8;

type Uniforms = Record<string, number>;

const BARE: Uniforms = {
  ivoryCover: 0,
  inkCover: 0,
  ivoryReturn: 0,
  sageCover: 0,
  inkBlend: 0,
  sageBlend: 0,
};

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

export class ClothRenderer {
  private readonly locations = new Map<string, WebGLUniformLocation | null>();
  private lastDraw = 0;

  private constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly gl: WebGLRenderingContext,
    private program: WebGLProgram | null,
    private readonly phone: boolean,
  ) {
    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      this.program = null;
    });
    canvas.addEventListener("webglcontextrestored", () => {
      this.locations.clear();
      this.program = ClothRenderer.prepare(gl, phone);
    });
  }

  get isWorking() {
    return this.program !== null;
  }

  static create(canvas: HTMLCanvasElement, phone: boolean) {
    const gl = canvas.getContext("webgl", {
      antialias: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) return null;
    const program = ClothRenderer.prepare(gl, phone);
    return program && new ClothRenderer(canvas, gl, program, phone);
  }

  private static prepare(gl: WebGLRenderingContext, phone: boolean) {
    const program = gl.createProgram();
    if (!program) return null;
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, CLOTH));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const portraitScale = gl.getUniformLocation(program, "portraitScale");
    gl.uniform1f(portraitScale, phone ? 1.5 : 0.72);
    return program;
  }

  draw(
    now: number,
    progress: number,
    clock: number,
    stir: number,
    swatch: HTMLCanvasElement | null,
  ) {
    const covers = this.covers(progress);
    const isSweeping = covers.ivoryCover > 0 && covers.ivoryCover < 1;
    const interval = isSweeping && !this.phone ? 0 : FRAME_INTERVAL;
    if (!this.program || now - this.lastDraw < interval) return;
    this.lastDraw = now;
    const { width, height } = this.resize();
    if (swatch) this.drawSwatch(swatch, width, height, clock, stir);
    this.paint(0, 0, width, height, height, {
      time: 20 + clock,
      stir,
      ...covers,
    });
  }

  private covers(progress: number): Uniforms {
    const inkCover = easeSegment(progress, 2.9, 0.5);
    const ivoryReturn = easeSegment(progress, 6.5, 0.5);
    const sageCover = easeSegment(progress, 12.95, 0.5);
    const wipe = this.phone ? HERO_WIPE.phone : HERO_WIPE.web;
    const ivoryCover = easeSegment(progress, wipe, 0.5);
    if (this.phone) {
      return { ...BARE, ivoryCover, inkCover, ivoryReturn, sageCover };
    }
    return {
      ...BARE,
      ivoryCover,
      inkBlend: inkCover * (1 - ivoryReturn),
      sageBlend: sageCover,
    };
  }

  private drawSwatch(
    swatch: HTMLCanvasElement,
    width: number,
    height: number,
    clock: number,
    stir: number,
  ) {
    const h = Math.min(height, Math.floor(width / SWATCH_RATIO));
    const w = Math.floor(h * SWATCH_RATIO);
    if (swatch.width !== w || swatch.height !== h) {
      swatch.width = w;
      swatch.height = h;
    }
    this.paint(0, 0, w, h, h * 0.62, {
      time: 34 + clock * 1.15,
      stir,
      ...BARE,
      sageCover: 1,
    });
    swatch
      .getContext("2d")
      ?.drawImage(this.canvas, 0, height - h, w, h, 0, 0, w, h);
  }

  private resize() {
    const { clientWidth, clientHeight } = this.canvas;
    const scale = Math.min(
      1,
      MAX_SIDE / Math.max(clientWidth, clientHeight, 1),
    );
    const width = Math.max(2, Math.round(clientWidth * scale));
    const height = Math.max(2, Math.round(clientHeight * scale));
    if (this.canvas.width !== width || this.canvas.height !== height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    return { width, height };
  }

  private paint(
    x: number,
    y: number,
    width: number,
    height: number,
    scaleHeight: number,
    uniforms: Uniforms,
  ) {
    const { gl } = this;
    gl.viewport(x, y, width, height);
    gl.uniform2f(this.location("resolution"), width, scaleHeight);
    for (const [name, value] of Object.entries(uniforms)) {
      gl.uniform1f(this.location(name), value);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private location(name: string) {
    if (!this.locations.has(name)) {
      this.locations.set(name, this.gl.getUniformLocation(this.program!, name));
    }
    return this.locations.get(name) ?? null;
  }
}
