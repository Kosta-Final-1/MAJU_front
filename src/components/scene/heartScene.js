const FRAG = `precision highp float;uniform float uPx,uDraw;uniform vec2 uRot;
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
float seg(vec2 p,vec2 a,vec2 b){vec2 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.));}
// 체크: 짧은 획 다음 긴 획이 그려진다
vec2 mark(vec2 p){vec2 a=vec2(-16.,1.),b=vec2(-5.,-11.),c=vec2(18.,14.);float k=clamp(uDraw*3.,0.,1.),m=clamp(uDraw*1.5-.5,0.,1.);
  return vec2(uDraw>0.?seg(p,a,mix(a,b,k)):1e3,m>0.?seg(p,b,mix(b,c,m)):1e3);}
float heart(vec3 p){p=(p-vec3(0.,-6.,0.))/47.;float w=p.x*p.x+.1125*p.z*p.z+.004,r=pow(w,.3333),k=p.y*r/w/3.;
  vec3 g=vec3(2.*p.x-k*2.*p.x,2.*p.y-r,4.5*p.z-k*.225*p.z);return(p.x*p.x+2.25*p.z*p.z+p.y*p.y-1.-r*p.y)/max(length(g),.6)*47.*.8;}
vec3 slope(vec3 q){vec2 e=vec2(.25,-.25);return normalize(e.xyy*heart(q+e.xyy)+e.yyx*heart(q+e.yyx)+e.yxy*heart(q+e.yxy)+e.xxx*heart(q+e.xxx));}
vec4 C;// 회전은 한 번만 계산해 몸 좌표에서 광선을 따라간다
vec3 back(vec3 p){p.yz=vec2(C.x*p.y-C.y*p.z,C.y*p.y+C.x*p.z);p.xz=vec2(C.z*p.x-C.w*p.z,C.w*p.x+C.z*p.z);return p;}
vec3 fore(vec3 p){p.xz=vec2(C.z*p.x+C.w*p.z,-C.w*p.x+C.z*p.z);p.yz=vec2(C.x*p.y+C.y*p.z,-C.y*p.y+C.x*p.z);return p;}
void main(){vec2 s=(gl_FragCoord.xy/uPx-.5)*200.;float px=200./uPx,t=0.,near=1e3,at=0.;if(max(abs(s.x),abs(s.y)+6.)>84.){gl_FragColor=vec4(0.);return;}
  C=vec4(cos(uRot.x),sin(uRot.x),cos(uRot.y),sin(uRot.y));vec3 o=back(vec3(s,46.)),r=back(vec3(0.,0.,-1.));bool hit=false;
  for(int i=0;i<48;i++){float d=heart(o+r*t);if(d<near){near=d;at=t;}if(d<.08){hit=true;break;}t+=d*.95;if(t>92.)break;}
  if(!hit&&near>px*1.3){gl_FragColor=vec4(0.);return;}
  float cover=hit?1.:clamp(1.-near/(px*1.3),0.,1.);
  vec3 q=o+r*at,nl=slope(q),n=fore(nl);
  // 유리 속을 지나 뒷면까지 간다. 지나온 두께와 뒷면의 방향으로 속빛을 만든다
  vec3 g=refract(r,nl,.8),b=q-nl*.8;float deep=0.;
  for(int i=0;i<18;i++){float d=-heart(b);if(d<.15&&deep>2.)break;d=max(d*.95,.5);b+=g*d;deep+=d;}
  vec3 m=fore(slope(b));float thick=clamp(deep/62.,0.,1.);
  float side=smoothstep(-34.,30.,mix(q.x,b.x,.5)+q.y*.25),edge=pow(1.-clamp(n.z,0.,1.),2.);
  vec3 c=mix(vec3(.34,.60,1.),vec3(1.,.42,.38),side),pale=mix(c,vec3(.93,.96,1.),.6);
  float glow=pow(clamp(dot(m,normalize(vec3(.4,-.8,-.35))),0.,1.),4.5),top=clamp(dot(n,normalize(vec3(-.4,.8,.45))),0.,1.);
  vec3 col=c*(.10+.13*thick+.16*top+.55*edge)+mix(c,pale,.3)*glow*.9+pale*edge*edge*(.55+.45*top);
  col+=vec3(.96,.98,1.)*(pow(clamp(dot(n,normalize(vec3(-.36,.56,1.))),0.,1.),110.)*.6+pow(clamp(dot(n,normalize(vec3(-.36,.56,1.))),0.,1.),9.)*.10);
  float a=clamp(.10+.10*thick+.25*glow+.5*edge,0.,.9);
  vec2 k=mark((q.xy-vec2(-1.,-1.))*.95);float ink=q.z>0.?1.-smoothstep(3.2,4.3,min(k.x,k.y)):0.;
  col=mix(col,vec3(1.,.98,.97)*(.80+.20*top),ink);a=mix(a,1.,ink);
  gl_FragColor=vec4(min(col,1.)*cover,max(a,0.)*cover);}`;

const COLORS = ["rgba(140,190,255,", "rgba(255,150,134,", "rgba(255,150,134,"];
const smooth = (x) => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };

/**
 * 가입 완료 화면의 유리 하트를 그린다. 하트가 팡 튀는 순간(CSS의 pop 애니메이션) 방울이 퍼지고, 체크가 그려진 뒤 점 물결이 퍼진다.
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
