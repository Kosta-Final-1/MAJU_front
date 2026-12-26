/**
 * 환영 화면의 두 말풍선을 WebGL로 그린다. 물음표만 2D로 그려 위에 얹는다.
 * 기본: 파란 말풍선이 혼자 물음표를 띄우고 고개를 갸웃거린다.
 * isJoyful: 파란 말풍선이 혼자 눈웃음을 지으며 방방 뛰고, 크게 뛰어올라 한 바퀴 돈다.
 * isPaired: 주황 말풍선이 통통 뛰어와 옆에 서고, 둘이 번갈아 통통 튄다.
 * 말풍선 모양과 색은 bubbleScene.js와 같다.
 */
const FRAG = `precision highp float;uniform vec2 uRes,uSquash;uniform float uPair,uJoy;uniform vec3 uPos[2];uniform vec4 uRot[2];uniform vec2 uLid;
const vec3 BODY=vec3(48.5,43.,44.);
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float ellipsoid(vec3 p,vec3 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float oval(vec2 p,vec2 r){float a=length(p/r),b=length(p/(r*r));return a*(a-1.)/max(b,1e-4);}
float cone(vec3 p,vec3 a,vec3 b,float ra,float rb){vec3 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*h)-mix(ra,rb,h);}
vec2 turn(vec2 v,float a){float s=sin(a),c=cos(a);return vec2(c*v.x+s*v.y,c*v.y-s*v.x);}
float map(vec3 p){float tail=smin(cone(p,vec3(-9.,-28.,0.),vec3(-21.,-45.,0.),15.,6.5),cone(p,vec3(-22.,-46.,0.),vec3(-28.5,-56.5,0.),5.5,1.8),6.);return smin(ellipsoid(p,BODY),tail,13.);}
vec4 bubble(vec2 s,int i){
  vec3 pos=i==0?uPos[0]:uPos[1];vec4 r=i==0?uRot[0]:uRot[1];float size=pos.z,sy=i==0?uSquash.x:uSquash.y;
  vec3 lo=vec3((s.x-pos.x)/size*sqrt(sy),((s.y-pos.y)/size+57.)/sy-57.,90.),ld=vec3(0.,0.,-1.);if(i==1)lo.x=-lo.x;
  if(length(lo.xy)>66.)return vec4(0.);
  vec3 v=-ld;lo.xy=turn(lo.xy,r.y);lo.zx=turn(lo.zx,r.x);ld.xy=turn(ld.xy,r.y);ld.zx=turn(ld.zx,r.x);
  float t=20.,dm=1e3,tm=t;for(int k=0;k<40;k++){float d=map(lo+ld*t);if(d<dm){dm=d;tm=t;}if(d<.06||t>160.)break;t+=d;}
  float px=2./uRes.y/size,cov=1.-smoothstep(.06,1.2*px+.06,dm);if(cov<=0.)return vec4(0.);
  vec3 q=lo+ld*tm;vec2 o=vec2(.5,-.5);
  vec3 n=normalize(o.xyy*map(q+o.xyy)+o.yyx*map(q+o.yyx)+o.yxy*map(q+o.yxy)+o.xxx*map(q+o.xxx));
  n.zx=turn(n.zx,-r.x);n.xy=turn(n.xy,-r.y);
  float f=pow(1.-clamp(dot(n,v),0.,1.),2.4);
  vec3 base=i==0?vec3(.25,.50,.83):vec3(.90,.37,.32),lit=i==0?vec3(.68,.84,1.):vec3(1.,.72,.63),warm=i==0?vec3(.90,.76,.82):vec3(1.,.76,.60);
  float key=clamp(dot(n,normalize(vec3(-.42,.78,.46)))*.55+.45,0.,1.);
  vec3 c=base*mix(.46,1.04,key);c=mix(c,lit,smoothstep(.62,1.,key)*.42);
  float face=clamp(dot(n,normalize(vec3(.86,-.30,.42))),0.,1.);c=mix(c,warm,pow(face,2.2)*(i==0?.74:.52)*(.2+.6*uPair));
  c+=lit*f*(.16+.62*smoothstep(.2,-.9,n.x));c+=lit*pow(clamp(dot(n,normalize(vec3(-.62,.42,.66))),0.,1.),7.)*.20;
  float lid=i==0?uLid.x:uLid.y;vec3 g=normalize(q/BODY);g.xz=vec2(cos(r.z)*g.x-sin(r.z)*g.z,sin(r.z)*g.x+cos(r.z)*g.z);
  if(g.z>0.){vec2 e=vec2((abs(g.x)-.265)*48.,(g.y-r.w)*43.);float w=oval(e,vec2(4.4,8.*mix(.10,1.,lid)));vec2 a=vec2(e.x,e.y+3.);float grin=i==0?uJoy:0.;w=mix(w,max(abs(length(a)-5.6)-1.7,-a.y),grin);vec2 k=(e-vec2(-1.2*sign(g.x),3.6))/vec2(1.1,1.5);vec3 dark=mix(vec3(.018,.022,.05),i==0?vec3(.24,.20,.24):vec3(.10,.11,.17),smoothstep(-3.6,0.,w)*smoothstep(-1.,4.,e.x*sign(g.x))*(1.-grin));dark+=.42*exp(-dot(k,k))*lid*(1.-grin);c=mix(c*(1.-.16*exp(-max(w,0.)*.5)),dark,1.-smoothstep(-.35,.55,w));}
  return vec4(c,cov);}
void main(){vec2 s=(gl_FragCoord.xy-.5*uRes)/uRes.y*2.;vec4 a=bubble(s,0),b=bubble(s,1);a.rgb=clamp(a.rgb,0.,1.)*a.a;b.rgb=clamp(b.rgb,0.,1.)*b.a;gl_FragColor=a+b*(1.-a.a);}`;

const ramp = (t, a, b) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
const mix = (a, b, k) => a + (b - a) * k;
const bell = (x, w) => Math.exp(-((x / w) ** 2));
const blink = (t, ...times) => times.reduce((lid, at) => lid * (1 - Math.max(0, 1 - Math.abs(t - at) / 0.11)), 1);
// 통통 튀기: 뛰기 전과 내려앉을 때 살짝 눌리고, 떠오를 때 살짝 늘어난다. [높이, 세로 비율]
const hop = (t, starts, high, long = 0.46) => starts.reduce(([y, tall], at) => {
  const u = t - at, p = u / long;
  return [y + (p > 0 && p < 1 ? 4 * p * (1 - p) * high : 0), tall * (1 - 0.13 * bell(u, 0.08) - 0.13 * bell(u - long, 0.09) + 0.06 * bell(u - 0.16, 0.08))];
}, [0, 1]);

const WAIT = 0.7, ARRIVE = 2.6, LOOP = 5.4; // 출발하기 전 기다리는 시간, 주황이 다 올 때까지, 함께 튀고 쉬는 한 바퀴(초)
// 물음표: 머리 기준 가로, 세로, 크기, 기울기, 나타나는 때
const MARKS = [[0.60, 0.42, 0.46, 0.22, 0.3], [0.92, 0.10, 0.29, 0.38, 0.75], [-0.62, 0.50, 0.33, -0.28, 2.7]];

export default function startFriendsScene(host, { isPaired = false, isJoyful = false } = {}) {
  const canvas = host.appendChild(document.createElement("canvas")), pen = canvas.getContext("2d");
  const paper = document.createElement("canvas"), gl = paper.getContext("webgl", { antialias: false, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) { canvas.remove(); return { stop() {} }; }
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}"], [gl.FRAGMENT_SHADER, FRAG]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source); gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
  }
  gl.bindAttribLocation(program, 0, "p"); gl.linkProgram(program); gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const U = Object.fromEntries(["uRes", "uSquash", "uPair", "uJoy", "uPos", "uRot", "uLid"].map((name) => [name, gl.getUniformLocation(program, name)]));

  // t: 혼자 두리번거린 시간, met: 주황이 출발한 뒤 지난 시간, glad: 기뻐한 시간. 화면이 다 넘어온 뒤에 움직인다
  // 움직임을 줄인 기기에서는 물음표가 뜬 모습이나 둘이 나란히 있는 모습으로 멈춰 있다
  let t = calm ? 1 : 0, met = calm ? ARRIVE + 3.6 : -WAIT, glad = calm ? 0 : -WAIT, last = 0, frame = 0;
  const draw = () => {
    const k = Math.min(devicePixelRatio || 1, 2), w = Math.round(host.clientWidth * k), h = Math.round(host.clientHeight * k);
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = paper.width = w; canvas.height = paper.height = h; gl.viewport(0, 0, w, h); }
    const edge = w / h + 0.7, c = isPaired ? Math.max(0, met) : 0, s = t % 6.6, d = c > ARRIVE ? (c - ARRIVE) % LOOP : -1;

    // 혼자: 오른쪽 위를 보며 갸웃, 왼쪽을 보며 갸웃, 앞을 보고 눈을 깜빡인다
    const right = ramp(s, 0.3, 0.9) * (1 - ramp(s, 2.2, 2.7)), left = ramp(s, 2.7, 3.3) * (1 - ramp(s, 4.5, 5.1));
    const alone = [0.18 * (right - left), 0.17 * (left - right), 0.44 * (right - left), 0.13 * (right + left * 0.7)];

    // 둘: 주황이 세 번 뛰어서 오고, 파랑은 깜짝 놀라 한 번 튀며 자리를 내준다
    const room = ramp(c, 0.35, 1.05), size = mix(0.0118, 0.0106, room);
    const steps = [0.55, 1.1, 1.65], walk = steps.reduce((sum, at) => sum + Math.min(1, Math.max(0, (c - at) / 0.46)), 0) / 3;
    let blue = hop(c, isPaired ? [0.4] : [], 0.26), orange = hop(c, steps, 0.34);
    if (d >= 0) { blue = hop(d, [0.35, 1.45, 3.0], 0.30); orange = hop(d, [0.9, 2.0, 3.0], 0.30); }
    const greet = ramp(c, 0.3, 0.7), smile = d >= 0 ? ramp(d, 3.7, 4.1) * (1 - ramp(d, 5.0, 5.4)) : 0, facing = 1 - smile; // 함께 튄 뒤 이쪽을 본다
    // 기쁨: 좌우로 방방 세 번 뛰고, 크게 뛰어올라 한 바퀴 돈 뒤 잠깐 쉰다
    const j = isJoyful ? Math.max(0, glad) % 5.2 : -1; let sway = 0, spin = 0, lean = 0, grin = 0;
    if (j >= 0) {
      const [y1, q1] = hop(j, [0.2, 0.66, 1.12, 3.5, 3.96], 0.32), [y2, q2] = hop(j, [1.85], 0.5, 0.64);
      blue = [y1 + y2, q1 * q2]; spin = 2 * Math.PI * ramp(j, 1.88, 2.5);
      const side = (a, b) => ramp(j, a, a + 0.42) * (1 - ramp(j, b, b + 0.42));
      sway = 0.26 * (side(0.2, 0.66) * -1 + side(0.66, 1.12)) + 0.2 * (side(3.5, 3.96) * -1); lean = sway * 0.55;
      grin = calm ? 1 : ramp(j, 0.1, 0.3) * (1 - ramp(j, 2.9, 3.1)) + ramp(j, 3.4, 3.6) * (1 - ramp(j, 4.6, 4.8));
    }
    const base = -0.22, breath = Math.sin(t * 1.7) * 0.012;
    const pos = [mix(0, -0.62, room) + sway, base + blue[0], size, mix(edge, 0.62, walk), base + orange[0], 0.0106];
    const turn = [0.24, 0.04, 0.42, 0.03].map((v) => v * facing);
    const rot = [...(isJoyful ? [spin, lean, 0, 0.03] : alone.map((v, i) => mix(v, turn[i], greet))), ...turn];

    gl.uniform2f(U.uRes, w, h); gl.uniform1f(U.uPair, walk); gl.uniform1f(U.uJoy, grin); gl.uniform3fv(U.uPos, pos); gl.uniform4fv(U.uRot, rot);
    gl.uniform2f(U.uSquash, blue[1] + breath, orange[1] - breath);
    gl.uniform2f(U.uLid, isJoyful ? blink(j, 3.25, 5.0) : d >= 0 ? blink(d, 2.7, 4.5) : blink(s, 1.5, 3.9, 5.5, 5.85), blink(d, 0.5, 4.7));
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    pen.setTransform(1, 0, 0, 1, 0, 0); pen.clearRect(0, 0, w, h);
    const u = h / 2;
    // 바닥의 옅은 그림자. 높이 뛸수록 작고 옅어진다
    for (const [x, , big, high] of [[...pos.slice(0, 3), blue[0]], [...pos.slice(3), orange[0]]]) {
      pen.setTransform(u, 0, 0, u * 0.17, w / 2 + x * u, h / 2 - (base - 57 * big - 0.02) * u);
      const wide = big * 40 * (1 - high * 0.9), dark = pen.createRadialGradient(0, 0, 0, 0, 0, wide);
      dark.addColorStop(0, `rgba(0,3,14,${0.6 * (1 - high * 1.8)})`); dark.addColorStop(1, "rgba(0,3,14,0)");
      pen.fillStyle = dark; pen.fillRect(-wide, -wide, wide * 2, wide * 2);
    }
    pen.setTransform(1, 0, 0, 1, 0, 0); pen.drawImage(paper, 0, 0);
    const gone = isJoyful ? 0 : 1 - ramp(c, 0.25, 0.6);
    pen.textAlign = "center"; pen.textBaseline = "middle"; pen.fillStyle = "#cfe3ff";
    for (const [x, y, big, lean, at] of MARKS) {
      const q = (s - at), show = ramp(q, 0, 0.28) * (1 - ramp(q, 1.9, 2.4)) * gone; if (show <= 0.01) continue;
      const pop = show * (1 + 0.22 * bell(q - 0.3, 0.13));
      pen.setTransform(1, 0, 0, 1, w / 2 + x * u, h / 2 - (y + 0.05 * q) * u); pen.rotate(lean + 0.07 * Math.sin(q * 2.6)); pen.scale(pop, pop);
      pen.font = `700 ${big * u}px TmoneyRoundWind, sans-serif`; pen.globalAlpha = Math.min(1, show) * 0.92; pen.fillText("?", 0, 0);
    }
    pen.globalAlpha = 1;
  };
  const tick = (ms) => {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.05, (ms - (last || ms)) / 1000); last = ms;
    t += dt; met += dt; glad += dt; draw();
  };
  const watch = new ResizeObserver(draw);
  watch.observe(host); draw();
  if (calm) document.fonts.ready.then(draw); // 물음표 글꼴이 늦게 와도 다시 그린다
  else frame = requestAnimationFrame(tick);
  return {
    stop() { cancelAnimationFrame(frame); watch.disconnect(); gl.getExtension("WEBGL_lose_context")?.loseContext(); canvas.remove(); },
  };
}
