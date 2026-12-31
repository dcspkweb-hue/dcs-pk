'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';

/** Night lights (R), relief (G) and sea (B) for lon -50..170, lat -30..90. Source: NASA Earth imagery. */
const TEXTURE = '/images/hero/earth.webp';
const START_AFTER_MS = 4000; // start moving by itself this long after load, or at the first interaction
const PHASE_SECONDS = 10; // red signals come in, then gold ones go out

type V3 = [number, number, number];
type P4 = [number, number, number, number]; // screen x, screen y, depth, distance from the globe's centre

const RAD = Math.PI / 180;
const LAT = -4 * RAD;
const SHIELD = 0.105; // radius of the ring around Lahore, in radians on the globe

const FRAGMENT = `precision highp float;uniform vec2 c;uniform float R,lon,lat,h,px,t;uniform sampler2D m;
float ha(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec2 f=vec2(gl_FragCoord.x,h-gl_FragCoord.y)/px;vec2 p=vec2(f.x-c.x,c.y-f.y)/R;float r=length(p);
vec3 L=normalize(vec3(.62,.80,-.22));vec2 sd=normalize(L.xy);float a=dot(p/max(r,.001),sd);float s=smoothstep(-.35,1.,a);s*=s;
vec3 sky=mix(vec3(.018,.024,.075),vec3(.045,.042,.145),smoothstep(0.,1.,f.y*px/h));
vec2 q=floor(f/26.);vec2 so=vec2(ha(q+3.1),ha(q+11.7));float st=ha(q+5.3);float sr=length(fract(f/26.)-.15-.7*so)*26.;sky+=vec3(.8,.85,1.)*step(.80,st)*smoothstep(1.25,.2,sr)*(.12+.5*ha(q+7.))*(.75+.25*sin(t*1.5+st*9000.))*smoothstep(1.02,1.35,r);
float o=max(r-1.,0.);
vec3 glow=mix(vec3(.16,.22,.75),vec3(1.,.50,.14),smoothstep(.0,.55,s))*(.55*exp(-o*26.)*(.35+1.5*s)+.24*exp(-o*6.)*(.2+1.3*s));
vec3 col=sky+glow;
if(r<1.){float z=sqrt(1.-r*r);vec3 n=vec3(p,z);float Y=n.y*cos(lat)+n.z*sin(lat),Z=n.z*cos(lat)-n.y*sin(lat);
float la=asin(clamp(Y,-1.,1.)),lo=lon+atan(n.x,Z);vec2 uv=vec2((lo*57.29578+50.)/220.,(90.-la*57.29578)/120.);
vec3 x=texture2D(m,uv).rgb;float d=dot(n,L),day=smoothstep(-.02,.75,d);
vec3 base=mix(vec3(.02,.028,.085),vec3(.075,.08,.19)*(.22+1.35*x.g),1.-x.b);
vec3 e=base*(.55+.6*z);
e+=mix(vec3(.35,.17,.10),vec3(1.05,.62,.34),x.g)*day*mix(1.,.55,x.b)*(.12+.95*x.g);
float ci=pow(x.r,1.25);e+=(vec3(1.,.55,.18)*ci*3.6+vec3(1.,.9,.7)*pow(x.r,2.2)*2.6)*(1.-.6*day);
float fr=pow(1.-z,3.2);e+=mix(vec3(.13,.18,.62),vec3(1.,.52,.16),smoothstep(0.,.55,s))*fr*(.45+1.7*s);
col=mix(col,e,smoothstep(1.,1.-1.5/(R*px)*1.,r));}
vec2 sp=p-sd*1.003;float k=length(sp);vec2 tn=vec2(-sd.y,sd.x);float al=dot(sp,tn),ac=dot(sp,sd);
col+=vec3(1.,.93,.80)*exp(-k*k*900.)*1.5+vec3(1.,.62,.26)*exp(-k*9.)*.55+vec3(1.,.72,.40)*exp(-abs(ac)*60.)*exp(-abs(al)*5.)*.45;
col=1.-exp(-col*1.35);col+=(ha(gl_FragCoord.xy+t)-.5)/160.;gl_FragColor=vec4(col,1.);}`;

const geo = (lat: number, lon: number): V3 => {
  const a = lat * RAD;
  const o = lon * RAD;
  return [Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)];
};
const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lonAt = (t: number) => (62 + 11 * Math.sin(t * 0.13)) * RAD;

const LAHORE = geo(31.55, 74.34);
const CITIES: V3[] = (
  [
    [51.5, 0], [55.7, 37.6], [41, 29], [30, 31.2], [25.2, 55.3], [1.35, 103.8], [39.9, 116.4],
    [35.7, 139.7], [48.9, 2.3], [59.3, 18], [13.7, 100.5], [-1.3, 36.8], [22.3, 114.2], [43.2, 76.9],
  ] as [number, number][]
).map(([la, lo]) => geo(la, lo));

/** Curved flight path from a city to the edge of Lahore's shield. */
const PATHS: V3[][] = CITIES.map((v) => {
  const angle = Math.acos(dot(v, LAHORE));
  const lift = 0.05 + 0.2 * angle;
  const end = 1 - SHIELD / angle;
  return Array.from({ length: 61 }, (_, i) => {
    const u = (i / 60) * end;
    const a = Math.sin((1 - u) * angle) / Math.sin(angle);
    const b = Math.sin(u * angle) / Math.sin(angle);
    const h = 1 + lift * Math.sin(Math.PI * u);
    return [0, 1, 2].map((k) => (v[k] * a + LAHORE[k] * b) * h) as V3;
  });
});

const E1: V3 = (() => {
  const l = Math.hypot(LAHORE[2], LAHORE[0]);
  return [LAHORE[2] / l, 0, -LAHORE[0] / l];
})();
const E2: V3 = [
  LAHORE[1] * E1[2] - LAHORE[2] * E1[1],
  LAHORE[2] * E1[0] - LAHORE[0] * E1[2],
  LAHORE[0] * E1[1] - LAHORE[1] * E1[0],
];

export default function HeroEarthCanvas() {
  const glRef = useRef<HTMLCanvasElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const glCanvas = glRef.current;
    const fxCanvas = fxRef.current;
    const cards = cardsRef.current;
    const hero = glCanvas?.parentElement;
    const globe = hero?.querySelector<HTMLElement>('[data-eh-globe]');
    const g = fxCanvas?.getContext('2d');
    if (!glCanvas || !fxCanvas || !cards || !hero || !globe || !g) return;

    let gl: WebGLRenderingContext | null = null;
    let uniforms: Record<string, WebGLUniformLocation | null> | null = null;
    let disposed = false;
    let W = 0, H = 0, cx = 0, cy = 0, R = 1, beamTop = 0;
    let dpr = 1;
    let maxDpr = window.innerWidth <= 1080 ? 1.5 : 2;
    let lon0 = lonAt(0);

    /* ---------- layout: everything is measured from the CSS-placed globe square ---------- */
    const measure = () => {
      const a = hero.getBoundingClientRect();
      const b = globe.getBoundingClientRect();
      W = a.width; H = a.height; R = b.width / 2;
      cx = b.left - a.left + R;
      cy = b.top - a.top + R;
      dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
      for (const c of [glCanvas, fxCanvas]) {
        c.width = Math.round(W * dpr);
        c.height = Math.round(H * dpr);
      }
      const top = cy - R - (W <= 1080 ? 36 : -26 * (R / 500));
      cards.style.top = `${top}px`;
      beamTop = top + cards.offsetHeight;
      if (gl && uniforms) {
        gl.viewport(0, 0, glCanvas.width, glCanvas.height);
        gl.uniform2f(uniforms.c, cx, cy);
        gl.uniform1f(uniforms.R, R);
        gl.uniform1f(uniforms.h, glCanvas.height);
        gl.uniform1f(uniforms.px, dpr);
      }
    };

    /* ---------- the planet (WebGL) ---------- */
    const paint = (t: number) => {
      if (!gl || !uniforms) return;
      gl.uniform1f(uniforms.lon, lonAt(t));
      gl.uniform1f(uniforms.t, t % 60);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const setupPlanet = async () => {
      const ctx = glCanvas.getContext('webgl', { antialias: false, alpha: true });
      if (!ctx) return;
      const compile = (type: number, src: string) => {
        const s = ctx.createShader(type)!;
        ctx.shaderSource(s, src);
        ctx.compileShader(s);
        if (!ctx.getShaderParameter(s, ctx.COMPILE_STATUS)) throw new Error(ctx.getShaderInfoLog(s) || 'shader');
        return s;
      };
      const program = ctx.createProgram()!;
      ctx.attachShader(program, compile(ctx.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
      ctx.attachShader(program, compile(ctx.FRAGMENT_SHADER, FRAGMENT));
      ctx.linkProgram(program);
      if (!ctx.getProgramParameter(program, ctx.LINK_STATUS)) throw new Error('link');
      const res = await fetch(TEXTURE);
      if (!res.ok) throw new Error('texture');
      const image = await createImageBitmap(await res.blob());
      if (disposed) return;
      ctx.useProgram(program);
      ctx.bindBuffer(ctx.ARRAY_BUFFER, ctx.createBuffer());
      ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
      const loc = ctx.getAttribLocation(program, 'a');
      ctx.enableVertexAttribArray(loc);
      ctx.vertexAttribPointer(loc, 2, ctx.FLOAT, false, 0, 0);
      ctx.bindTexture(ctx.TEXTURE_2D, ctx.createTexture());
      ctx.texImage2D(ctx.TEXTURE_2D, 0, ctx.RGB, ctx.RGB, ctx.UNSIGNED_BYTE, image);
      ctx.generateMipmap(ctx.TEXTURE_2D);
      ctx.texParameteri(ctx.TEXTURE_2D, ctx.TEXTURE_MIN_FILTER, ctx.LINEAR_MIPMAP_LINEAR);
      gl = ctx;
      uniforms = {};
      for (const n of ['c', 'R', 'lon', 'lat', 'h', 'px', 't']) uniforms[n] = ctx.getUniformLocation(program, n);
      ctx.uniform1f(uniforms.lat, LAT);
      measure();
      draw(time, 0);
      glCanvas.style.opacity = '1';
    };

    /* ---------- beacon, shield and signals (2D) ---------- */
    const project = (v: V3): P4 => {
      const c = Math.cos(lon0), s = Math.sin(lon0);
      const x = v[0] * c - v[2] * s;
      const z = v[2] * c + v[0] * s;
      const y = v[1] * Math.cos(LAT) - z * Math.sin(LAT);
      return [cx + R * x, cy - R * y, z * Math.cos(LAT) + v[1] * Math.sin(LAT), Math.hypot(x, y)];
    };
    const hidden = (p: P4) => p[2] < 0 && p[3] < 1;
    const glow = (x: number, y: number, r: number, rgb: string, a: number) => {
      const q = g.createRadialGradient(x, y, 0, x, y, r);
      q.addColorStop(0, `rgba(${rgb},${a})`);
      q.addColorStop(0.3, `rgba(${rgb},${a * 0.35})`);
      q.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = q;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const ring = (rad: number, color: string, width: number) => {
      const c = Math.cos(rad), s = Math.sin(rad);
      g.beginPath();
      let on = false;
      for (let i = 0; i <= 72; i++) {
        const a = (i * Math.PI) / 36;
        const q = project([0, 1, 2].map((k) => LAHORE[k] * c + (E1[k] * Math.cos(a) + E2[k] * Math.sin(a)) * s) as V3);
        if (q[2] < 0) { on = false; continue; }
        if (on) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]);
        on = true;
      }
      g.strokeStyle = color;
      g.lineWidth = width;
      g.stroke();
    };

    const arcs: { path: V3[]; t: number; out: boolean; done?: boolean }[] = [];
    const hits: { v: V3; t: number; rgb: string; out: boolean }[] = [];
    let next = 0;
    let turn = 0;

    const draw = (t: number, dt: number) => {
      const E = R / 480;
      lon0 = lonAt(t);
      paint(t);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      g.globalCompositeOperation = 'lighter';
      const out = Math.floor(t / PHASE_SECONDS) % 2 === 1;
      const lahore = project(LAHORE);

      next -= dt;
      if (next < 0) {
        arcs.push({ path: PATHS[(turn++ * 5) % PATHS.length], t: 0, out });
        next = out ? 0.85 : 0.6;
      }
      for (let i = arcs.length - 1; i >= 0; i--) {
        const f = arcs[i];
        f.t += dt / 2.6;
        if (f.t > 1.5) { arcs.splice(i, 1); continue; }
        const pts = f.path.map(project);
        const n = pts.length - 1;
        const head = f.t < 1 ? 1 - Math.pow(1 - f.t, 1.8) : 1;
        const fade = f.t > 1 ? 1 - (f.t - 1) * 2 : 1;
        const rgb = f.out ? '255,196,112' : '255,92,48';
        const at = (u: number) => pts[Math.round((f.out ? 1 - u : u) * n)];
        const run = (u0: number, u1: number, width: number, a0: number, a1: number) => {
          const k0 = Math.floor(u0 * n), k1 = Math.floor(u1 * n);
          if (k1 - k0 < 2) return;
          const A = at(u0), B = at(u1);
          const q = g.createLinearGradient(A[0], A[1], B[0], B[1]);
          q.addColorStop(0, `rgba(${rgb},${a0 * fade})`);
          q.addColorStop(1, `rgba(${rgb},${a1 * fade})`);
          g.strokeStyle = q;
          g.lineWidth = width;
          g.beginPath();
          let on = false;
          for (let k = k0; k <= k1; k++) {
            const p = at(k / n);
            if (hidden(p)) { on = false; continue; }
            if (on) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]);
            on = true;
          }
          g.stroke();
        };
        const tail = Math.max(0, head - 0.3);
        run(0, head, 1.1 * E + 0.3, 0.12, 0.42);
        run(tail, head, 5 * E, 0, 0.22);
        run(tail, head, 1.9 * E + 0.3, 0, 1);
        const h = at(head);
        if (f.t < 1 && !hidden(h)) {
          glow(h[0], h[1], 15 * E, rgb, 0.9);
          glow(h[0], h[1], 5 * E, '255,245,230', 1);
        }
        if (f.t < 0.5) {
          const s = at(0);
          if (s[2] > 0.05) glow(s[0], s[1], 13 * E, rgb, 0.7 * (1 - f.t * 2));
        }
        if (f.t >= 1 && !f.done) {
          f.done = true;
          if (at(1)[2] > 0) hits.push({ v: f.out ? f.path[0] : f.path[n], t: 0, rgb, out: f.out });
        }
      }
      for (let i = hits.length - 1; i >= 0; i--) {
        const h = hits[i];
        h.t += dt / 0.9;
        if (h.t >= 1) { hits.splice(i, 1); continue; }
        const q = project(h.v);
        const v = 1 - h.t;
        glow(q[0], q[1], (h.out ? 16 : 30) * E * (0.6 + h.t), h.rgb, 0.9 * v);
        if (!h.out) ring(SHIELD, `rgba(255,214,150,${0.9 * v * v})`, 2.4 * E);
      }

      glow(lahore[0], lahore[1], 62 * E, '255,150,50', 0.55);
      ring(SHIELD, 'rgba(255,196,112,.75)', 1.3 * E + 0.3);
      ring(SHIELD * 0.55, 'rgba(255,196,112,.28)', 1);
      for (let k = 0; k < 2; k++) {
        const u = (t / 5 + k / 2) % 1;
        ring(SHIELD + u * 0.22, `rgba(255,196,112,${(1 - u) * 0.4})`, 1.2);
      }
      const beam = g.createLinearGradient(0, lahore[1], 0, beamTop);
      beam.addColorStop(0, 'rgba(255,214,150,1)');
      beam.addColorStop(1, 'rgba(255,214,150,.25)');
      g.fillStyle = beam;
      g.fillRect(lahore[0] - 0.75, beamTop, 1.5, lahore[1] - beamTop);
      glow(lahore[0], lahore[1], 9 * E + 3, '255,248,236', 1);
      g.globalCompositeOperation = 'source-over';

      const half = cards.offsetWidth / 2;
      const x = Math.max(half + 8, Math.min(W - half - 8, lahore[0]));
      cards.style.transform = `translateX(${(x - half).toFixed(1)}px)`;
    };

    /* ---------- run only while visible; step the resolution down on slow phones ---------- */
    let time = 0, last = 0, raf = 0, visible = true, slow = 0, frames = 0;
    const phone = window.innerWidth <= 1080;
    let started = false;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const step = (now: number) => {
      const real = now - last;
      if (phone && real < 30) { raf = requestAnimationFrame(step); return; } // 30 fps is enough on phones
      const dt = Math.max(0, Math.min(0.05, real / 1000));
      last = now;
      time += dt;
      draw(time, dt);
      if (gl && ++frames > 30) {
        slow = slow * 0.95 + real * 0.05;
        if (slow > (phone ? 45 : 26) && maxDpr > 0.75) { maxDpr = Math.max(0.75, Math.min(maxDpr, dpr) - 0.25); slow = 0; frames = 0; measure(); }
      } else slow = 16;
      raf = requestAnimationFrame(step);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (!started) return;
      if (reduced.matches) draw(time, 0);
      else if (visible && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(step); }
    };
    const onLost = (e: Event) => { e.preventDefault(); gl = null; uniforms = null; glCanvas.style.opacity = '0'; };

    const resize = new ResizeObserver(() => { measure(); if (!raf) draw(time, 0); });
    const inView = new IntersectionObserver((e) => { visible = e[0].isIntersecting; sync(); });
    time = 2.8;
    reduced.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    glCanvas.addEventListener('webglcontextlost', onLost);

    // Nothing here competes with the first paint: one still frame when idle, motion and the planet later
    const whenIdle = (fn: () => void) => {
      if ('requestIdleCallback' in window) idle = window.requestIdleCallback(fn, { timeout: 2500 });
      else idle = (window as Window).setTimeout(fn, 200);
    };
    let idle = 0;
    let timer = 0;
    const wake = ['pointermove', 'pointerdown', 'touchstart', 'scroll', 'keydown'] as const;
    const begin = () => {
      if (started || disposed) return;
      started = true;
      window.clearTimeout(timer);
      wake.forEach((n) => window.removeEventListener(n, begin));
      if (!shown) still();
      sync();
      setupPlanet().catch(() => { /* the still image stays */ });
    };
    let shown = false;
    const still = () => {
      if (shown || disposed) return;
      shown = true;
      measure();
      draw(time, 0);
      fxCanvas.style.opacity = '1';
      cards.style.visibility = 'visible';
      resize.observe(hero);
      inView.observe(hero);
    };
    const start = () => {
      whenIdle(still);
      timer = window.setTimeout(begin, START_AFTER_MS);
      wake.forEach((n) => window.addEventListener(n, begin, { passive: true, once: true }));
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener('load', start);
      window.clearTimeout(timer);
      wake.forEach((n) => window.removeEventListener(n, begin));
      if ('cancelIdleCallback' in window) window.cancelIdleCallback(idle);
      else (window as Window).clearTimeout(idle);
      resize.disconnect();
      inView.disconnect();
      reduced.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      glCanvas.removeEventListener('webglcontextlost', onLost);
    };
  }, []);

  return (
    <>
      <canvas ref={glRef} className="eh-canvas" aria-hidden="true" />
      <canvas ref={fxRef} className="eh-canvas" aria-hidden="true" />
      <div ref={cardsRef} className="eh-cards" aria-hidden="true">
        <div className="eh-card">
          <span className="eh-card-ic">
            <Image src="/logo.png" alt="" width={42} height={42} />
          </span>
          <span className="eh-card-tx">
            <b>Dream Cyber Security</b>
            <span>Lahore, Pakistan</span>
          </span>
        </div>
      </div>
    </>
  );
}
