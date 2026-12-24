const FRAG = `precision highp float;uniform float uPx,uDraw;uniform vec2 uRot;
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
// 체크: 짧은 획 다음 긴 획이 그려진다
vec2 mark(vec2 p){vec2 a=vec2(-16.,1.),b=vec2(-5.,-11.),c=vec2(18.,14.);float k=clamp(uDraw*3.,0.,1.),m=clamp(uDraw*1.5-.5,0.,1.);
  return vec2(uDraw>0.?seg(p,a,mix(a,b,k)):1e3,m>0.?seg(p,b,mix(b,c,m)):1e3);}
float heart(vec3 p){p=(p-vec3(0.,-6.,0.))/47.;float w=p.x*p.x+.1125*p.z*p.z+.004,r=pow(w,.3333),k=p.y*r/w/3.;
  vec3 g=vec3(2.*p.x-k*2.*p.x,2.*p.y-r,4.5*p.z-k*.225*p.z);return(p.x*p.x+2.25*p.z*p.z+p.y*p.y-1.-r*p.y)/max(length(g),.6)*47.*.8;}
vec4 C;// 회전은 한 번만 계산해 몸 좌표에서 광선을 따라간다
vec3 back(vec3 p){p.yz=vec2(C.x*p.y-C.y*p.z,C.y*p.y+C.x*p.z);p.xz=vec2(C.z*p.x-C.w*p.z,C.w*p.x+C.z*p.z);return p;}
vec3 fore(vec3 p){p.xz=vec2(C.z*p.x+C.w*p.z,-C.w*p.x+C.z*p.z);p.yz=vec2(C.x*p.y+C.y*p.z,-C.y*p.y+C.x*p.z);return p;}
void main(){vec2 s=(gl_FragCoord.xy/uPx-.5)*200.;float px=200./uPx,t=0.,near=1e3,at=0.;if(max(abs(s.x),abs(s.y)+6.)>84.){gl_FragColor=vec4(0.);return;}
  C=vec4(cos(uRot.x),sin(uRot.x),cos(uRot.y),sin(uRot.y));vec3 o=back(vec3(s,46.)),r=back(vec3(0.,0.,-1.));bool hit=false;
  for(int i=0;i<48;i++){float d=heart(o+r*t);if(d<near){near=d;at=t;}if(d<.08){hit=true;break;}t+=d*.95;if(t>92.)break;}
  if(!hit&&near>px*1.3){gl_FragColor=vec4(0.);return;}
  float cover=hit?1.:clamp(1.-near/(px*1.3),0.,1.);
  vec3 q=o+r*at;vec2 e=vec2(.25,-.25);vec3 nl=normalize(e.xyy*heart(q+e.xyy)+e.yyx*heart(q+e.yyx)+e.yxy*heart(q+e.yxy)+e.xxx*heart(q+e.xxx)),n=fore(nl);
  vec3 blue=vec3(.30,.54,.88),coral=vec3(.92,.41,.35),c;float gloss=.22;
  c=mix(blue,coral,smoothstep(-34.,30.,q.x+q.y*.25));vec2 k=mark((q.xy-vec2(-1.,-1.))*.95);if(q.z>0.)c=mix(vec3(1.,.97,.95),c,smoothstep(3.2,4.3,min(k.x,k.y)));
  float key=clamp(dot(n,normalize(vec3(-.45,.75,.6))),0.,1.),fill=.5+.5*n.y,rim=pow(1.-clamp(n.z,0.,1.),2.6);
  float occ=clamp(.45+heart(q+nl*7.)/13.,0.,1.);
  vec3 col=c*(.34+.30*fill+.62*key)*mix(.62,1.,occ);col+=mix(c,vec3(.75,.87,1.),.6)*rim*.42*(.4+.6*fill);
  col+=vec3(1.,.97,.94)*pow(clamp(dot(n,normalize(vec3(-.32,.52,1.))),0.,1.),38.)*gloss;
  gl_FragColor=vec4(min(col,1.)*cover,cover);}`;

const COLORS = ["rgba(140,190,255,", "rgba(255,150,134,", "rgba(255,150,134,"];
const smooth = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };

/**
 * 가입 완료 하트를 그린다. 하트가 팡 튀는 순간(CSS의 pop 애니메이션) 방울이 퍼지고, 체크가 그려진 뒤 점 물결이 퍼진다.
 * icon: 하트가 놓일 상자, field: 방울과 물결을 그릴 화면 전체
 */
export default function startHeartScene(icon, field) {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const heart = icon.appendChild(document.createElement("canvas"));
  const dots = field.appendChild(document.createElement("canvas"));
  const remove = () => { heart.remove(); dots.remove(); };
  const gl = heart.getContext("webgl", { antialias: false, premultipliedAlpha: true });
  if (!gl) { remove(); return () => {}; }

  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"],
    [gl.FRAGMENT_SHADER, FRAG],
  ]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "p");
  gl.linkProgram(program);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const [uPx, uDraw, uRot] = ["uPx", "uDraw", "uRot"].map((name) => gl.getUniformLocation(program, name));

  const pen = dots.getContext("2d");
  const born = performance.now();
  let frame = 0;
  const draw = () => {
    if (!calm) frame = requestAnimationFrame(draw);
    const now = performance.now() / 1000;
    const age = calm ? 99 : now - born / 1000;
    const t = calm ? 0 : now;

    const n = Math.max(1, Math.round(icon.clientWidth * 2));
    if (heart.width !== n) { heart.width = heart.height = n; gl.viewport(0, 0, n, n); }
    gl.uniform1f(uPx, n);
    gl.uniform1f(uDraw, smooth((age - 2.4) / 0.55));
    gl.uniform2f(uRot, 0.05 + 0.03 * Math.sin(t * 0.7), 0.15 * Math.sin(t * 0.62));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (calm) return;

    const ratio = Math.min(devicePixelRatio || 1, 2);
    const w = field.clientWidth, h = field.clientHeight;
    if (dots.width !== Math.round(w * ratio) || dots.height !== Math.round(h * ratio)) {
      dots.width = Math.round(w * ratio);
      dots.height = Math.round(h * ratio);
    }
    pen.setTransform(ratio, 0, 0, ratio, 0, 0);
    pen.clearRect(0, 0, w, h);
    const size = icon.offsetWidth / 200, cx = w / 2, cy = icon.offsetTop + icon.offsetHeight / 2;
    const circle = (x, y, r, color) => { pen.fillStyle = color; pen.beginPath(); pen.arc(x, y, r, 0, 7); pen.fill(); };

    const burst = (age - 1.22) / 0.85;
    if (burst > 0 && burst < 1) {
      const out = 1 - (1 - burst) ** 3;
      for (let i = 0; i < 18; i++) {
        const r = size * (46 + (58 + ((i * 7) % 34)) * out);
        circle(cx + Math.cos(i * 2.399) * r, cy + Math.sin(i * 2.399) * r,
          size * (2 + (i % 4)) * (1 - burst * 0.6), `${COLORS[i % 3]}${(1 - burst) * 0.9})`);
      }
    }

    // 점 물결은 5.5초마다 되풀이된다
    if (age < 2.7) return;
    const p = ((age - 2.7) % 5.5) / 3;
    if (p > 1.3) return;
    const inner = 74 * size, end = cy + 126 * size, radius = inner + p * w * 0.75;
    for (let y = cy % 13; y < end; y += 13) {
      for (let x = cx % 13; x < w; x += 13) {
        const d = Math.hypot(x - cx, y - cy);
        if (d < inner) continue;
        const alpha = Math.exp(-(((d - radius) / 34) ** 2)) * 0.55 * Math.max(0, 1 - p * 0.75) * Math.min(1, (end - y) / 40);
        if (alpha < 0.02) continue;
        const m = Math.min(1, (d - inner) / 150);
        circle(x, y, 1.1, `rgba(${255 - 95 * m},${178 + 24 * m},${160 + 95 * m},${alpha})`);
      }
    }
  };
  draw();

  return () => {
    cancelAnimationFrame(frame);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    remove();
  };
}
