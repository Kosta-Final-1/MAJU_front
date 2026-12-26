/**
 * 두 말풍선이 거울을 사이에 두고 마주보는 장면을 WebGL로 그린다.
 * single을 주면 거울 없이 말풍선 하나만 정면을 본다.
 * cast의 prop: 0 안경, 1 귀, 2 별 머리핀, 3 고깔모자, 4 케이크 크림과 촛불, 5 리본
 * single: { who: -1 파랑 / 1 주황, look: 고개를 돌린 정도, cast: 번갈아 변할 모습 [{ tint, prop }],
 *           size: 가장 큰 크기, fit: 크기 1일 때 필요한 높이(px), lift: 가운데보다 올린 정도, room: 장면이 놓일 빈 자리, isResting(): 쉬어도 되는지 }
 */
export default function startBubbleScene(host, { single, onOpen, onDone } = {}) {
  // 좌표는 화면 가운데가 (0,0), 위가 +, 390px 너비 기준이다
  const MIRROR = [50, 8], TALL = 118, TILT = Math.asin(48/118); // 거울: 위치, 반지름, 비스듬한 각도
  const FRAG = `
  precision highp float;
  uniform vec2 uRes, uMid; uniform float uScale, uTime, uZoom, uAngle, uGlow, uMeet, uOpen, uSeen, uFront, uCast; uniform vec3 uTint, uProp, uDay; // uProp: 안경, 귀, 별 머리핀이 나온 정도, uDay: 고깔모자, 촛불, 리본이 나온 정도
  uniform vec3 uPos[2]; uniform vec4 uRot[2]; uniform vec2 uLid; // 회전: 몸 돌기, 갸웃, 눈 좌우, 눈 위아래
  const float CAM = 620.; const vec2 MC = vec2(${MIRROR.map(v => v.toFixed(1))}); const float TALL = ${TALL}.;

  float smin(float a, float b, float k){ float h = max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
  float ellipsoid(vec3 p, vec3 r){ float a = length(p/r), b = length(p/(r*r)); return a*(a-1.)/max(b,1e-4); }
  float oval(vec2 p, vec2 r){ float a = length(p/r), b = length(p/(r*r)); return a*(a-1.)/max(b,1e-4); }
  float cone(vec3 p, vec3 a, vec3 b, float ra, float rb){
    vec3 d = b-a; float h = clamp(dot(p-a,d)/dot(d,d),0.,1.); return length(p-a-d*h)-mix(ra,rb,h); }
  vec2 turn(vec2 v, float a){ float s = sin(a), c = cos(a); return vec2(c*v.x+s*v.y, c*v.y-s*v.x); }
  const vec3 BODY = vec3(48.5,43.,44.);

  // 말풍선 하나의 모양. 몸 기준 좌표에서 잰다
  float map(vec3 p){
    float tail = smin(cone(p, vec3(-9.,-28.,0.), vec3(-21.,-45.,0.), 15., 6.5), cone(p, vec3(-22.,-46.,0.), vec3(-28.5,-56.5,0.), 5.5, 1.8), 6.);
    return smin(ellipsoid(p, BODY), tail, 13.); }

  // 소품: 얼굴 방향 기준 좌표에서 잰다
  float star(vec2 p, float r){
    const vec2 k1 = vec2(.809017,-.587785), k2 = vec2(-.809017,-.587785);
    p.x = abs(p.x); p -= 2.*max(dot(k1,p),0.)*k1; p -= 2.*max(dot(k2,p),0.)*k2; p.x = abs(p.x); p.y -= r;
    vec2 ba = .52*vec2(.587785,.809017)-vec2(0.,1.); float h = clamp(dot(p,ba)/dot(ba,ba),0.,r);
    return length(p-ba*h)*sign(p.y*ba.x-p.x*ba.y); }
  // 귀 안에서의 자리. 끝으로 갈수록 좁아진다
  vec3 inEar(vec3 p){ p = vec3(abs(p.x),p.yz)-vec3(mix(24.,27.,uProp.y),mix(18.,33.,uProp.y),0.); p.xy = turn(p.xy,-.36); p.x *= 1.+.030*max(p.y+6.,0.); return p; }
  float ears(vec3 p){ return ellipsoid(inEar(p), vec3(17.,23.,9.))*.7; }
  float extra(vec3 p){
    float d = 1e3;
    if(uProp.x>.01){
      vec3 q = vec3(abs(p.x),p.yz)-vec3(13.4,-.5,43.6); q.xz = vec2(.964*q.x-.266*q.z, .266*q.x+.964*q.z);
      d = length(vec2(length(q.xy)-11.4, q.z))-1.4;
      q = vec3(abs(p.x),p.yz);
      d = min(d, cone(q, vec3(0.,2.6,46.4), vec3(2.6,1.6,46.4), 1.2, 1.2));
      d = min(d, min(cone(q, vec3(24.4,1.5,40.6), vec3(37.,2.5,31.5), .9, .9), cone(q, vec3(37.,2.5,31.5), vec3(48.,4.,10.), .9, .9)));
      d += (1.-uProp.x)*3.;
    }
    if(uProp.z>.01){
      const vec3 dir = vec3(.47,.60,.647); vec3 c = dir/length(dir/BODY), w = normalize(dir/(BODY*BODY)), u = normalize(cross(vec3(0.,1.,0.),w)); p -= c;
      vec2 e = vec2(star(vec2(dot(p,u),dot(p,cross(w,u))), 12.*uProp.z), abs(dot(p,w)-1.)-1.4);
      d = min(d, min(max(e.x,e.y),0.)+length(max(e,0.))-1.3*uProp.z);
    }
    if(uDay.x>.01) d = min(d, min(cone(p, vec3(5.,38.,-1.), vec3(13.,75.,-3.), 18., 1.5)*.8, length(p-vec3(14.,80.,-3.))-6.5));
    if(uDay.y>.01){
      vec3 q = p-vec3(.8*sin(uTime*5.),76.,0.); q.x += .14*(q.y+6.)*sin(uTime*3.7);
      d = min(d, min(cone(p, vec3(0.,38.,0.), vec3(0.,63.,0.), 4.6, 4.6), ellipsoid(q, vec3(4.4,8.+.6*sin(uTime*7.),4.4))*.8));
    }
    if(uDay.z>.01){
      vec3 q = vec3(abs(p.x),p.yz)-vec3(15.5,52.,4.); q.xy = turn(q.xy,.42);
      d = min(d, min(ellipsoid(q, vec3(14.5,9.5+q.x*.28,6.5))*.7, ellipsoid(p-vec3(0.,47.,6.), vec3(6.4,6.8,6.4))));
    }
    return d; }
  // 케이크 크림: 머리 위에 물결 모양으로 덮인 정도
  float icing(vec3 p){ vec3 g = normalize(p/BODY); return uDay.y*smoothstep(-.035,.035, g.y-.50-.085*sin(atan(g.x,g.z)*6.+.6)); }
  float turned; // 얼굴이 돌아간 각도
  vec3 toFace(vec3 p){ float s = sin(turned), c = cos(turned); return vec3(c*p.x-s*p.z, p.y, s*p.x+c*p.z); }
  float whole(vec3 p){
    float d = map(p); if(uCast<.5) return d;
    vec3 f = toFace(p); if(uProp.y>.01) d = smin(d, ears(f), 4.);
    if(uDay.y>.01) d -= 2.2*icing(f);
    return min(d, extra(f)); }

  vec4 bubble(vec3 ro, vec3 rd, int i){
    vec3 lo = ro-(i==0 ? uPos[0] : uPos[1]), ld = rd; vec4 r = i==0 ? uRot[0] : uRot[1];
    if(i==1){ lo *= mix(1.09,1.,uFront); lo.x = -lo.x; ld.x = -ld.x; } // 오른쪽은 좌우가 뒤집힌다. 거울 속은 조금 작다
    float b = dot(lo,ld), h = b*b-dot(lo,lo)+mix(4096.,uDay.x+uDay.y+uDay.z>.01 ? 8100. : 5476.,uCast); turned = r.z;
    if(h<0.) return vec4(0.);
    vec3 v = -ld;
    lo.xy = turn(lo.xy, r.y); lo.zx = turn(lo.zx, r.x); ld.xy = turn(ld.xy, r.y); ld.zx = turn(ld.zx, r.x);
    h = sqrt(h); float t = -b-h, end = -b+h, dm = 1e3, tm = t;
    for(int k=0;k<44;k++){ float d = whole(lo+ld*t); if(d<dm){ dm=d; tm=t; } if(d<.06||t>end) break; t += d; }
    float px = 1./(uScale*uZoom), cov = 1.-smoothstep(.06, 1.2*px+.06, dm); if(cov<=0.) return vec4(0.);
    vec3 q = lo+ld*tm; vec2 o = vec2(.5,-.5);
    vec3 n = normalize(o.xyy*whole(q+o.xyy)+o.yyx*whole(q+o.yyx)+o.yxy*whole(q+o.yxy)+o.xxx*whole(q+o.xxx));
    n.zx = turn(n.zx, -r.x); n.xy = turn(n.xy, -r.y); // +x가 상대가 있는 쪽
    float nv = clamp(dot(n,v),0.,1.), f = pow(1.-nv,2.4);
    vec3 base = i==0 ? vec3(.25,.50,.83) : vec3(.90,.37,.32);
    vec3 lit  = i==0 ? vec3(.68,.84,1.) : vec3(1.,.72,.63);
    vec3 warm = i==0 ? vec3(.90,.76,.82) : vec3(1.,.76,.60);
    bool isProp = false;
    if(uCast>.5){
      vec3 f3 = toFace(q); base = uTint; lit = mix(uTint, vec3(1.), .58); warm = mix(uTint, vec3(1.,.93,.86), .62);
      if(uProp.y>.01) { vec3 k = inEar(f3)-vec3(0.,1.5,0.); base = mix(base, vec3(.93,.50,.46), .7*uProp.y*smoothstep(1.,.72,length(k.xy/vec2(11.,16.)))*smoothstep(3.,6.,k.z)*smoothstep(-1.,5.,ellipsoid(q,BODY))); }
      if(extra(f3)<.35){ isProp = true; base = uProp.z>.5 ? vec3(.98,.76,.36) : vec3(.86,.68,.44); lit = vec3(1.,.93,.78); warm = lit; }
      if(uDay.x+uDay.y+uDay.z>.5){
        vec3 cream = vec3(.99,.93,.86), coral = vec3(.93,.45,.37);
        if(isProp){
          lit = vec3(1.,.95,.90); warm = vec3(1.,.88,.80);
          if(uDay.y>.5 && f3.y>67.8) return vec4(mix(vec3(1.,.62,.22), vec3(1.,.95,.72), smoothstep(84.,71.,f3.y)*nv), cov); // 불꽃
          if(uDay.x>.5){ float k = dot(f3-vec3(5.,38.,-1.), normalize(vec3(8.,37.,-2.))); base = f3.y>74. ? cream : mix(coral, cream, smoothstep(.46,.5,abs(fract(k/13.)-.5)*1.6)); }
          else if(uDay.y>.5) base = mix(coral, cream, smoothstep(-.05,.05,sin((f3.y+f3.x*.9)*.62)));
          else base = coral*(length(f3-vec3(0.,47.,6.))<7.2 ? .86 : 1.);
        } else if(uDay.y>.5){ float k = icing(f3); base = mix(base, cream, k); lit = mix(lit, vec3(1.), k); }
      }
    }
    float key = clamp(dot(n,normalize(vec3(-.42,.78,.46)))*.55+.45,0.,1.);
    vec3 c = base*mix(.46,1.04,key);
    c = mix(c, lit, smoothstep(.62,1.,key)*.42);
    // 상대에게서 오는 빛: 마주 볼수록 서로의 색이 물든다
    float face = clamp(dot(n,normalize(vec3(.86,-.30,.42))),0.,1.);
    c = mix(c, warm, pow(face,2.2)*(i==0?.74:.52)*(.25+.75*uMeet));
    // 등 쪽 테두리와 겉면의 은은한 빛
    c += lit*f*(.16+.62*smoothstep(.2,-.9,n.x));
    c += lit*pow(clamp(dot(n,normalize(vec3(-.62,.42,.66))),0.,1.),7.)*.20;
    // 눈: 얼굴 방향으로 겉면을 따라 움직인다
    float lid = i==0 ? uLid.x : uLid.y;
    vec3 g = normalize(q/BODY); g.xz = vec2(cos(r.z)*g.x-sin(r.z)*g.z, sin(r.z)*g.x+cos(r.z)*g.z);
    if(g.z>0. && !isProp){
      vec2 e = vec2((abs(g.x)-.265)*48., (g.y-r.w)*43.);
      float open = mix(.10,1.,lid), w = oval(e, vec2(4.4,8.*open));
      float ink = 1.-smoothstep(-.35,.55,w);
      vec3 dark = mix(vec3(.018,.022,.05), i==0 ? vec3(.24,.20,.24) : vec3(.10,.11,.17), smoothstep(-3.6,0.,w)*smoothstep(-1.,4.,e.x*sign(g.x)));
      dark += .42*exp(-dot((e-vec2(-1.2*sign(g.x),3.6))/vec2(1.1,1.5),(e-vec2(-1.2*sign(g.x),3.6))/vec2(1.1,1.5)))*lid;
      c = mix(c*(1.-.16*exp(-max(w,0.)*.5)), dark, ink);
    }
    return vec4(c, cov); }

  float blob(vec2 p, vec2 c, vec2 r){ p = (p-c)/r; return exp(-dot(p,p)); }
  void main(){
    vec2 s = (gl_FragCoord.xy-uMid)/uScale, uv = gl_FragCoord.xy/uRes;
    vec2 p = s/uZoom + MC*(1.-1./uZoom);
    vec3 ro = vec3(0.,0.,CAM), rd = normalize(vec3(p,-CAM));
    // 뒤 배경과 바닥
    vec3 bg = mix(vec3(0.,.046,.125), vec3(.004,.076,.178), smoothstep(1.,.55,uv.y)*smoothstep(0.,.45,uv.y));
    bg += vec3(.004,.022,.06)*blob(p,vec2(-60.,5.),vec2(150.,130.));
    float low = 24.*uFront, ground = smoothstep(-96.+low,-116.+low,p.y);
    float under = clamp((uPos[0].z+620.)/620.,0.,1.);
    bg += vec3(.055,.125,.26)*blob(p,vec2(uPos[0].x-6.,-112.+low),vec2(92.,26.))*mix(.18,1.,ground)*under*uGlow;
    bg += vec3(.44,.21,.16)*(blob(p,vec2(MC.x+4.,-113.),vec2(30.,11.))*.75+blob(p,vec2(MC.x+8.,-122.),vec2(66.,34.))*.42)*ground*uGlow*(.35+.65*uMeet)*(1.-uFront);
    bg += mix(vec3(.30,.13,.10), uTint*.28, uCast)*blob(p,vec2(uPos[1].x+6.,-112.+low),vec2(92.,26.))*ground*uFront;
    bg += vec3(.30,.13,.09)*blob(p,vec2(MC.x+46.,-4.),vec2(34.,70.))*.36*uMeet*(1.-uFront);
    bg += vec3(.75,.38,.14)*(.34+.04*sin(uTime*6.))*uDay.y*blob(p,vec2(uPos[1].x,74.),vec2(34.,34.)); // 촛불 빛
    // 거울
    float rx = TALL*sin(uAngle), thick = 5.*cos(uAngle), px = 1./(uScale*uZoom);
    vec2 m = p-MC; float d = oval(m, vec2(max(rx,.6),TALL)), d2 = oval(m-vec2(thick,-.6), vec2(max(rx,.6),TALL-.8));
    float in1 = 1.-smoothstep(-px,px,d), in2 = 1.-smoothstep(-px,px,d2);
    vec3 c = bg;
    float side = m.y/TALL;
    vec3 edge = mix(vec3(.20,.25,.40), vec3(.72,.62,.66), exp(-side*side*7.)*(.3+.7*uMeet));
    edge = mix(edge, vec3(.55,.62,.80), smoothstep(.45,.8,side)*.5);
    c = mix(c, edge, in2*(1.-in1)*.85*uSeen);
    c += vec3(.8,.82,.95)*(1.-smoothstep(0.,1.*max(px,.6),abs(d2)))*(1.-in1)*.35*uSeen;
    if(in1*uSeen>0.){
      vec3 g = mix(vec3(.055,.095,.225), vec3(.105,.155,.315), smoothstep(.2,-1.,side));
      g += vec3(.05,.07,.13)*smoothstep(.55,1.,side+m.x/max(rx,1.)*.25);
      g += vec3(.62,.27,.17)*blob(p,uPos[1].xy+vec2(14.,2.),vec2(42.,46.))*.62*clamp(1.+uPos[1].z/260.,0.,1.);
      g += vec3(.42,.20,.16)*blob(m,vec2(8.,-TALL),vec2(34.,16.))*uMeet;
      vec4 B = bubble(ro,rd,1); g = mix(g, B.rgb, B.a*smoothstep(-330.,-90.,uPos[1].z));
      // 유리 오른쪽 안쪽에 고이는 따뜻한 빛과 옅은 반사
      g += vec3(.60,.32,.22)*smoothstep(13.,0.,-d)*smoothstep(0.,rx,m.x)*exp(-pow((m.y+18.)/52.,2.))*.55*uMeet;
      g += vec3(.5,.6,.85)*.05*smoothstep(3.,0.,abs(m.x*.9+m.y*.32-22.)-9.)*.6;
      c = mix(c, g, in1*uSeen);
    }
    float line = 1.-smoothstep(.45*px, 1.05+.6*px, abs(d));
    c = mix(c, vec3(.86,.85,.93), line*(.58+.30*sin(side*2.6+1.2))*uSeen);
    c += vec3(.5,.55,.9)*exp(-abs(d)*.16)*.10*uSeen*(1.+2.5*(1.-uGlow));
    if(uFront>.5){ vec4 B = bubble(ro,rd,1); c = mix(c, B.rgb, B.a); }
    vec4 A = bubble(ro,rd,0); c = mix(c, A.rgb, A.a*smoothstep(-700.,-420.,uPos[0].z));
    // 거울 속으로 들어가면 거울 안쪽부터 열려 다음 화면이 보인다
    float a = 1.-in1*uOpen;
    c += vec3(1.,.66,.52)*in1*(1.-uOpen)*smoothstep(1.,3.2,uZoom)*.45;
    c += (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.; // 띠 방지
    gl_FragColor = vec4(clamp(c,0.,1.)*a, a);
  }`;

  const [cv, dust] = [0, 1].map(() => host.appendChild(document.createElement("canvas")));
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: true }), g2 = dust.getContext("2d");
  if (!gl) { cv.remove(); dust.remove(); return { enter: () => false, stop: () => {} }; }
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }"));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr); gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,3,-1,-1,3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(gl.getAttribLocation(pr, "a"), 2, gl.FLOAT, false, 0, 0);
  const U = {}; for (const n of ["uRes","uMid","uScale","uTime","uZoom","uAngle","uGlow","uMeet","uOpen","uSeen","uFront","uCast","uTint","uProp","uDay","uPos","uRot","uLid"]) U[n] = gl.getUniformLocation(pr, n);

  let W, H, scale, mid;
  const fit = () => {
    const k = Math.min(devicePixelRatio || 1, 2); W = host.clientWidth || 1; H = host.clientHeight || 1; const size = single && Math.max(.4, Math.min(single.size, single.room.offsetHeight/single.fit)); scale = single ? Math.min(W/390, 1.35)*size : Math.min(W/390, H/700, 1.35); mid = single ? single.room.offsetTop+single.room.offsetHeight/2-(single.lift ?? 18)*size : H/2;
    for (const c of [cv, dust]) { c.width = W*k; c.height = H*k; }
    gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform2f(U.uMid, cv.width/2, cv.height-mid*k); gl.uniform1f(U.uScale, k*scale); g2.setTransform(k, 0, 0, k, 0, 0);
  };
  fit();

  const span = (t, a, b) => Math.min(1, Math.max(0, (t-a)/(b-a))), ease = x => x*x*(3-2*x), out = x => 1-(1-x)**3;
  const bump = (t, a, b, c, d) => ease(span(t, a, b))-ease(span(t, c, d)); // a~b 올라가고 c~d 내려온다
  const MEET = 3.1;

  // 모습이 하나면 돌지 않는다. 여럿이면 한 모습으로 1.9초 있다가 1.1초 동안 한 바퀴 돌며, 등을 보일 때 다음 모습으로 바뀐다
  const turnAt = t => { if (single?.cast?.length === 1) return { n: 0, x: 0 }; const k = Math.max(0, t-MEET)/3, n = Math.floor(k); return { n, x: span((k-n)*3, 1.9, 3) }; };

  // 거울에서 d만큼 떨어진 말풍선. 뒤쪽 멀리서 크게 돌아 들어와 상대를 향해 멈춘다
  const place = (t, side) => {
    if (single) { // 하나만 가운데 떠서 정면을 본다(다른 하나는 화면 밖). 눈만 가끔 깜빡인다
      const p = side > 0 ? 1.1 : 0, c = (t+p*.12)%5.2, spin = single.cast ? 2*Math.PI*ease(turnAt(t).x) : 0;
      return { pos: [side === single.who ? 0 : 9999, -3+2.8*Math.sin(t*1.15-p), 0], lid: 1-Math.max(...[1.6, 4.3, 4.6].map(b => bump(c, b, b+.09, b+.12, b+.26))),
        rot: [.04*Math.sin(t*.8-p) + spin, .035*Math.sin(t*.7-p), single.look || 0, .02] };
    }
    const q = (1-span(t, .35, MEET))**2.2, late = side > 0 ? .16 : 0, i = t-MEET-late; // 거울 속은 반 박자 늦게 따라 한다
    const on = ease(span(i, 0, 1.2)), c = i > 5 ? (i-5)%8 : -1;                         // 8초마다 같은 동작을 되풀이
    const lean = bump(i, .5, 1.1, 1.7, 2.5) + bump(c, 3.6, 4.3, 5.1, 6);                // 서로에게 살짝 다가간다
    const peek = bump(c, .4, 1.2, 2, 2.8);                                             // 잠깐 이쪽을 보고 다시 마주본다
    const far = side < 0 ? 108 : 100;
    const x = (side < 0 ? -62.4 : 53) + side*(far*Math.sin(2.4*q) - (side < 0 ? 7 : 2.5)*lean);
    const y = -3 + 46*Math.sin(3*q) + 2.6*Math.sin(t*1.15 - late*2)*on;
    const z = -680*q + 210*Math.sin(Math.PI*q);
    const blink = Math.max(...[.25, .55, 3.4].map(b => bump(i, b, b+.09, b+.12, b+.24)), ...[3.1, 6.9].map(b => bump(c, b, b+.09, b+.12, b+.26)));
    return { pos: [x, y, z], lid: 1-blink,
      rot: [-3.6*q + .05*Math.sin(t*.8)*on, .22*Math.sin(3*q) - .07*lean, .60 - .34*peek + .05*lean, .02 + .06*Math.sin(3*q)] };
  };

  // 거울 오른쪽 가장자리에서 흩어지는 빛 가루와 뒤의 별 몇 개
  let seed = 7; const rnd = () => (seed = seed*16807 % 2147483647)/2147483647;
  const bits = Array.from({ length: 64 }, () => ({ a: -1.05+rnd()*2, r: .35+rnd()**3*1.25, life: 5+rnd()*6, off: rnd(), far: 8+rnd()**2*44, up: -8+rnd()*34, w: rnd()*6 }));
  const stars = Array.from({ length: 16 }, () => [rnd(), rnd(), .35+rnd()*.5, rnd()*6]);
  const sprinkle = (t, meet, zoom) => {
    g2.clearRect(0, 0, W, H); const fade = 1-span(zoom, 1, 1.8); if (!fade) return;
    for (const [x, y, r, w] of stars) { g2.globalAlpha = fade*(.32+.16*Math.sin(t*.7+w)); g2.fillStyle = "#c9d3f2"; g2.beginPath(); g2.arc(x*W, y*H, r, 0, 7); g2.fill(); }
    const burst = 1+.9*bump(t, MEET-.2, MEET+.5, MEET+.9, MEET+3);
    if (!single) for (const b of bits) {
      const l = (t/b.life+b.off) % 1, x = MIRROR[0]+48*Math.cos(b.a)-10+b.far*l*burst+2*Math.sin(t*.6+b.w), y = MIRROR[1]+105*Math.sin(b.a)*.8+b.up*l;
      const X = W/2+(MIRROR[0]+(x-MIRROR[0])*zoom)*scale, Y = mid-(MIRROR[1]+(y-MIRROR[1])*zoom)*scale;
      const A = fade*meet*Math.sin(Math.PI*l)*(.65+.35*Math.sin(t*2+b.w));
      if (b.r > 1) { const h = g2.createRadialGradient(X, Y, 0, X, Y, b.r*5); h.addColorStop(0, "rgba(255,170,120,.55)"); h.addColorStop(1, "rgba(255,150,100,0)"); g2.globalAlpha = A; g2.fillStyle = h; g2.fillRect(X-9, Y-9, 18, 18); }
      g2.globalAlpha = A*.95; g2.fillStyle = b.r > .8 ? "#ffd9c2" : "#f0ab8c"; g2.beginPath(); g2.arc(X, Y, b.r, 0, 7); g2.fill();
    }
    g2.globalAlpha = 1;
  };

  let t = still ? MEET+3.2 : single ? MEET : 0, rate = 1, last = 0, dive = -1;
  const draw = () => {
    const l = place(t, -1), r = place(t, 1), d = Math.max(0, dive);
    const meet = ease(span(t, 2.1, MEET+.3)), z = ease(span(d, 0, 1.5)), full = Math.hypot(W/2, H/2)/(TALL*scale)*1.12;
    const zoom = full**z;
    gl.uniform1f(U.uTime, t); gl.uniform1f(U.uZoom, zoom);
    gl.uniform1f(U.uAngle, .12+(TILT-.12)*out(span(t, .1, 1.5)) + .012*Math.sin(t*.7) + (Math.PI/2-TILT)*ease(span(d, 0, 1.25)));
    gl.uniform1f(U.uSeen, single ? 0 : ease(span(t, 0, .7))); gl.uniform1f(U.uFront, single ? 1 : 0); gl.uniform1f(U.uGlow, ease(span(t, .3, 1.8))); gl.uniform1f(U.uMeet, single ? 0 : meet);
    if (single?.cast) {
      const { n, x } = turnAt(t), of = i => single.cast[i % single.cast.length], a = of(n), b = of(n+1), m = ease(span(x, .36, .64));
      const off = 1-ease(span(x, .34, .5)), on = ease(span(x, .5, .66));
      gl.uniform1f(U.uCast, 1); gl.uniform3fv(U.uTint, a.tint.map((v, i) => v+(b.tint[i]-v)*m));
      const shown = [0, 1, 2, 3, 4, 5].map(i => (a.prop === i ? off : 0)+(b.prop === i ? on : 0));
      gl.uniform3fv(U.uProp, shown.slice(0, 3)); gl.uniform3fv(U.uDay, shown.slice(3));
    }
    gl.uniform1f(U.uOpen, ease(span(d, .65, 1.4)));
    gl.uniform3fv(U.uPos, [...l.pos, ...r.pos]); gl.uniform4fv(U.uRot, [...l.rot, ...r.rot]); gl.uniform2f(U.uLid, l.lid, r.lid);
    gl.drawArrays(gl.TRIANGLES, 0, 3); sprinkle(t, meet, zoom);
  };
  let frame = 0, resting = 0;
  const tick = now => {
    const dt = Math.min(.1, (now-(last || now))/1000); last = now; t += dt*rate;
    if (rate > 1 && t >= MEET+.4) { rate = 1; go(); } // 빨리 감던 중이면 마주본 뒤에 들어간다
    if (dive >= 0) dive += dt;
    resting = single?.isResting() ? resting+1 : 0; // 흐려진 뒤에는 그리지 않는다
    if (resting < 30) draw();
    if (dive < 1.55) frame = requestAnimationFrame(tick); else onDone();
  };
  const go = () => { dive = 0; onOpen(); };
  draw();
  if (!still) frame = requestAnimationFrame(tick);
  // 화면 크기나 남는 자리가 바뀌면 다시 맞춘다
  const watch = new ResizeObserver(() => { fit(); draw(); });
  watch.observe(host); if (single) watch.observe(single.room);

  return {
    /** 거울 속으로 들어간다. 움직임을 줄인 기기에서는 false를 돌려주므로 바로 이동하면 된다. */
    enter() {
      if (still) return false;
      if (dive < 0 && rate === 1) { if (t < MEET+.4) rate = 3.2; else go(); }
      return true;
    },
    stop() {
      cancelAnimationFrame(frame); watch.disconnect();
      gl.getExtension("WEBGL_lose_context")?.loseContext(); cv.remove(); dust.remove();
    },
  };
}
