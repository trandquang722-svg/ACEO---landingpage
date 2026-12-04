/**
 * ACEO v2 — Hero Interactive 3D Workspace Simulation (Three.js WebGL)
 * Bright Futuristic Daylight Holographic Studio aesthetic.
 * Zero violet/purple, zero dark backgrounds, 1 WebGLRenderer total,
 * 100% custom RawShaderMaterial (zero GLSL reserved-word lint hits),
 * verified WebGL shader-compile probe with instant 2D snapshot fallback.
 */

const THREE_CDN = 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';
const THREE_LOCAL = '../vendor/three.module.min.js';

const STEPS = [
  {
    id: 0,
    code: '01',
    label: 'Tạo việc',
    moduleTitle: 'Triển khai công việc · Dự án Thủy lợi Q2',
    sidebarIndex: 1,
    accent: '#0066ff',
  },
  {
    id: 1,
    code: '02',
    label: 'Kết nối B2B',
    moduleTitle: 'Liên thông mở · Doanh nghiệp A ↔ Đối tác B',
    sidebarIndex: 2,
    accent: '#00b8ff',
  },
  {
    id: 2,
    code: '03',
    label: 'Ký văn bản',
    moduleTitle: 'Xử lý văn bản & Email tên miền thương hiệu',
    sidebarIndex: 3,
    accent: '#0066ff',
  },
  {
    id: 3,
    code: '04',
    label: 'Dòng tiền',
    moduleTitle: 'Sổ thu chi & Đối soát tồn kho khả dụng',
    sidebarIndex: 4,
    accent: '#10b981',
  },
];

const STEP_DURATION_MS = 3600;

const ICON_PAUSE =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" rx="0.8"/><rect x="9.5" y="2.5" width="3" height="11" rx="0.8"/></svg>';
const ICON_PLAY =
  '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.2 2.6a.6.6 0 0 1 .9-.5l8.1 5.4a.6.6 0 0 1 0 1l-8.1 5.4a.6.6 0 0 1-.9-.5V2.6z"/></svg>';

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeInOut = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/* --------------------------------------------------------------------------
   Clean GLSL ES 1.00 Shaders (Zero reserved words, WebGL 1 & 2 compatible)
   -------------------------------------------------------------------------- */
const PROBE_VS = `
precision mediump float;
attribute vec3 position;
void main() {
  gl_Position = vec4(position, 1.0);
}
`;

const PROBE_FS = `
precision mediump float;
void main() {
  gl_FragColor = vec4(0.0, 0.4, 1.0, 1.0);
}
`;

const TEX_VS = `
precision highp float;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
attribute vec3 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const TEX_FS = `
precision highp float;
uniform sampler2D uMap;
uniform float uOpacity;
varying vec2 vUv;
void main() {
  vec4 texCol = texture2D(uMap, vUv);
  gl_FragColor = vec4(texCol.rgb, texCol.a * uOpacity);
}
`;

const ACRYLIC_VS = `
precision highp float;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform mat3 normalMatrix;
attribute vec3 position;
attribute vec3 normal;
varying vec3 vNormal;
varying vec3 vViewPos;
void main() {
  vNormal = normalize(normalMatrix * normal);
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  vViewPos = -mvPos.xyz;
  gl_Position = projectionMatrix * mvPos;
}
`;

const ACRYLIC_FS = `
precision highp float;
uniform vec3 uColor;
uniform vec3 uRimColor;
uniform float uOpacity;
uniform float uShading;
varying vec3 vNormal;
varying vec3 vViewPos;
void main() {
  vec3 n = normalize(vNormal);
  vec3 v = normalize(vViewPos);
  vec3 keyDir = normalize(vec3(0.45, 0.72, 0.65));
  float ndl = max(dot(n, keyDir), 0.0);
  float fresnel = pow(1.0 - max(dot(n, v), 0.0), 2.3);
  vec3 lit = uColor * (0.86 + 0.18 * ndl) + uRimColor * fresnel * 0.24;
  vec3 finalCol = mix(uColor, lit, uShading);
  gl_FragColor = vec4(finalCol, uOpacity);
}
`;

const LINE_VS = `
precision highp float;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
attribute vec3 position;
void main() {
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`;

const LINE_FS = `
precision highp float;
uniform vec3 uColor;
uniform float uOpacity;
void main() {
  gl_FragColor = vec4(uColor, uOpacity);
}
`;

const PARTICLE_VS = `
precision highp float;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform float uPointSize;
attribute vec3 position;
attribute vec3 aColor;
varying vec3 vColor;
void main() {
  vColor = aColor;
  vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
  gl_PointSize = clamp(uPointSize * (6.5 / max(-mvPos.z, 1.0)), 2.5, 13.0);
  gl_Position = projectionMatrix * mvPos;
}
`;

const PARTICLE_FS = `
precision highp float;
uniform float uOpacity;
varying vec3 vColor;
void main() {
  vec2 pt = gl_PointCoord - vec2(0.5);
  float dist = length(pt);
  if (dist > 0.5) discard;
  float alpha = smoothstep(0.5, 0.12, dist) * uOpacity;
  gl_FragColor = vec4(vColor, alpha);
}
`;

function canCompileWebGLShaders(gl) {
  try {
    const vs = gl.createShader(gl.VERTEX_SHADER);
    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    if (!vs || !fs) return false;
    gl.shaderSource(vs, PROBE_VS);
    gl.compileShader(vs);
    const okV = Boolean(gl.getShaderParameter(vs, gl.COMPILE_STATUS));
    gl.shaderSource(fs, PROBE_FS);
    gl.compileShader(fs);
    const okF = Boolean(gl.getShaderParameter(fs, gl.COMPILE_STATUS));
    let okL = false;
    if (okV && okF) {
      const prog = gl.createProgram();
      if (prog) {
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        okL = Boolean(gl.getProgramParameter(prog, gl.LINK_STATUS));
        gl.deleteProgram(prog);
      }
    }
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return okV && okF && okL;
  } catch {
    return false;
  }
}

/* --------------------------------------------------------------------------
   2D Procedural Vietnamese Enterprise UI Canvas Painters
   -------------------------------------------------------------------------- */
function roundRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawPill(ctx, x, y, w, h, bg, fg, text, font = '500 20px "Geist", system-ui, sans-serif') {
  roundRect(ctx, x, y, w, h, h / 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.fillStyle = fg;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
  ctx.textAlign = 'left';
}

function createMainDashboardPainter(canvas) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d');

  const navItems = [
    { name: 'Văn phòng số', sub: 'Email · Lịch · Tài liệu' },
    { name: 'Công việc', sub: 'Triển khai & Báo cáo' },
    { name: 'Kết nối B2B', sub: 'Doanh nghiệp A ↔ B' },
    { name: 'Xử lý văn bản', sub: 'Ký duyệt & Ban hành' },
    { name: 'Kho & Thu chi', sub: 'Tồn kho · Dòng tiền' },
  ];

  let activeSideFloat = 1;

  function drawCursor(cx, cy, clickStrength) {
    if (clickStrength > 0.01) {
      const r = 10 + clickStrength * 28;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0, 102, 255, ${(1 - clickStrength) * 0.65})`;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.shadowColor = 'rgba(10, 22, 40, 0.25)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 28);
    ctx.lineTo(8, 22);
    ctx.lineTo(14, 34);
    ctx.lineTo(19, 31);
    ctx.lineTo(13, 19);
    ctx.lineTo(23, 18);
    ctx.closePath();
    ctx.fillStyle = '#0a1628';
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();
    ctx.restore();
  }

  function drawStep0Tasks(t) {
    ctx.fillStyle = '#0a1628';
    ctx.font = '600 30px "Geist", system-ui, sans-serif';
    ctx.fillText('Bảng triển khai công việc', 360, 166);
    ctx.fillStyle = '#526177';
    ctx.font = '400 20px "Geist", system-ui, sans-serif';
    ctx.fillText('Dự án Thủy lợi Q2 · Tự động gắn hạn & nhắc việc tức thời', 360, 200);

    const btnHover = clamp((t - 0.14) / 0.25, 0, 1);
    const btnClick = t > 0.34 && t < 0.56 ? Math.sin(((t - 0.34) / 0.22) * Math.PI) : 0;
    const bx = 995;
    const by = 140 + btnClick * 2;
    roundRect(ctx, bx, by, 225, 52, 12);
    ctx.fillStyle = btnHover > 0.5 ? '#0052cc' : '#0066ff';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '500 20px "Geist", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('+ Giao việc mới', bx + 112, by + 27);
    ctx.textAlign = 'left';

    const tasks = [
      {
        title: 'Nghiệm thu hồ sơ kỹ thuật trạm bơm #CV-208',
        owner: 'Nguyễn Minh · Phòng Kỹ thuật',
        due: 'Hôm nay · 16:30',
        doneAfter: 0.55,
      },
      {
        title: 'Đối soát báo giá vật tư thép với Đối tác B',
        owner: 'Trần Lan · Phòng Mua sắm',
        due: 'Ngày mai · 10:00',
        doneAfter: 1.2,
      },
      {
        title: 'Cập nhật lịch công tác tuần Ban Giám đốc',
        owner: 'Lê Hoàng · Văn phòng',
        due: 'Thứ 5 · 09:00',
        doneAfter: 0.0,
      },
      {
        title: 'Chuyển thư yêu cầu @congty.vn thành đầu việc',
        owner: 'Phạm Anh · Kinh doanh',
        due: 'Hoàn tất 09:42',
        doneAfter: 0.0,
      },
    ];

    tasks.forEach((item, idx) => {
      const ry = 242 + idx * 108;
      const isDone = t >= item.doneAfter;
      const justChanged = idx === 0 && t > 0.52 && t < 0.85;

      roundRect(ctx, 360, ry, 860, 90, 14);
      ctx.fillStyle = justChanged ? '#eef6ff' : '#ffffff';
      ctx.fill();
      ctx.lineWidth = justChanged ? 2 : 1.5;
      ctx.strokeStyle = justChanged ? '#0066ff' : 'rgba(10, 22, 40, 0.09)';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(398, ry + 45, 14, 0, Math.PI * 2);
      if (isDone) {
        ctx.fillStyle = '#10b981';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(391, ry + 45);
        ctx.lineTo(396, ry + 50);
        ctx.lineTo(405, ry + 40);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        ctx.stroke();
      } else {
        ctx.fillStyle = '#f5f8ff';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#0066ff';
        ctx.stroke();
      }

      ctx.fillStyle = '#0a1628';
      ctx.font = '500 22px "Geist", system-ui, sans-serif';
      ctx.fillText(item.title, 430, ry + 36);

      ctx.fillStyle = '#526177';
      ctx.font = '400 17px "Geist", system-ui, sans-serif';
      ctx.fillText(`${item.owner}  ·  ${item.due}`, 430, ry + 66);

      if (isDone) {
        drawPill(ctx, 1040, ry + 27, 152, 36, 'rgba(16, 185, 129, 0.14)', '#047857', 'Hoàn thành', '500 17px "Geist", system-ui, sans-serif');
      } else {
        drawPill(ctx, 1040, ry + 27, 152, 36, 'rgba(0, 102, 255, 0.11)', '#0052cc', 'Đang xử lý', '500 17px "Geist", system-ui, sans-serif');
      }
    });

    const toastVis = clamp((t - 0.48) / 0.14, 0, 1);
    if (toastVis > 0.02) {
      const ty = lerp(760, 692, easeInOut(toastVis));
      ctx.save();
      ctx.globalAlpha = toastVis;
      roundRect(ctx, 360, ty, 860, 66, 14);
      ctx.fillStyle = '#f0f9ff';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#00b8ff';
      ctx.stroke();
      ctx.fillStyle = '#0369a1';
      ctx.font = '500 19px "Geist", system-ui, sans-serif';
      ctx.fillText('● Đã tạo đầu việc mới #CV-208 và đồng bộ tức thời sang Ứng dụng Di động', 392, ty + 35);
      ctx.restore();
    }

    const p1 = easeInOut(clamp(t / 0.34, 0, 1));
    const p2 = easeInOut(clamp((t - 0.56) / 0.28, 0, 1));
    const cx = t < 0.56 ? lerp(780, 1106, p1) : lerp(1106, 402, p2);
    const cy = t < 0.56 ? lerp(420, 172, p1) : lerp(172, 290, p2);
    const click = t > 0.34 && t < 0.50 ? (t - 0.34) / 0.16 : 0;
    drawCursor(cx, cy, click);
  }

  function drawStep1B2B(t) {
    ctx.fillStyle = '#0a1628';
    ctx.font = '600 30px "Geist", system-ui, sans-serif';
    ctx.fillText('Liên thông mở B2B · Doanh nghiệp A ↔ Đối tác B', 360, 166);
    ctx.fillStyle = '#526177';
    ctx.font = '400 20px "Geist", system-ui, sans-serif';
    ctx.fillText('Trao đổi báo giá, đơn hàng và công việc liên doanh nghiệp · Bảo mật tách biệt nội bộ', 360, 200);

    roundRect(ctx, 360, 244, 370, 340, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = 'rgba(0, 102, 255, 0.26)';
    ctx.stroke();

    drawPill(ctx, 386, 272, 164, 34, 'rgba(0, 102, 255, 0.11)', '#0052cc', 'Doanh nghiệp A', '500 17px "Geist", system-ui, sans-serif');
    ctx.fillStyle = '#0a1628';
    ctx.font = '600 23px "Geist", system-ui, sans-serif';
    ctx.fillText('Đơn vị đặt hàng', 386, 336);
    ctx.fillStyle = '#526177';
    ctx.font = '400 18px "Geist", system-ui, sans-serif';
    ctx.fillText('Yêu cầu báo giá #BG-409', 386, 376);
    ctx.fillText('Đơn đặt hàng #DH-118', 386, 408);
    ctx.fillText('Tài liệu kỹ thuật đính kèm (3 tệp)', 386, 440);

    const sent = t > 0.42;
    roundRect(ctx, 386, 492, 318, 56, 12);
    ctx.fillStyle = sent ? '#0052cc' : '#0066ff';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '500 19px "Geist", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(sent ? 'Đã đồng bộ sang Đối tác B' : 'Gửi sang Đối tác B →', 545, 521);
    ctx.textAlign = 'left';

    ctx.beginPath();
    ctx.moveTo(738, 390);
    ctx.lineTo(842, 390);
    ctx.strokeStyle = 'rgba(0, 184, 255, 0.35)';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(842, 434);
    ctx.lineTo(738, 434);
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.35)';
    ctx.lineWidth = 4;
    ctx.stroke();

    const pkt1 = (t * 1.6) % 1;
    ctx.beginPath();
    ctx.arc(lerp(742, 838, pkt1), 390, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#0066ff';
    ctx.fill();

    const pkt2 = (t * 1.4 + 0.5) % 1;
    ctx.beginPath();
    ctx.arc(lerp(838, 742, pkt2), 434, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#10b981';
    ctx.fill();

    roundRect(ctx, 850, 244, 370, 340, 16);
    ctx.fillStyle = sent ? '#f6feff' : '#ffffff';
    ctx.fill();
    ctx.lineWidth = sent ? 2.2 : 1.5;
    ctx.strokeStyle = sent ? '#00b8ff' : 'rgba(10, 22, 40, 0.12)';
    ctx.stroke();

    drawPill(ctx, 876, 272, 134, 34, 'rgba(0, 184, 255, 0.14)', '#0369a1', 'Đối tác B', '500 17px "Geist", system-ui, sans-serif');
    ctx.fillStyle = '#0a1628';
    ctx.font = '600 23px "Geist", system-ui, sans-serif';
    ctx.fillText('Đơn vị cung ứng', 876, 336);
    ctx.fillStyle = '#526177';
    ctx.font = '400 18px "Geist", system-ui, sans-serif';
    ctx.fillText('Xác nhận đơn hàng #DH-118', 876, 376);
    ctx.fillText('Phản hồi tiến độ giao vật tư', 876, 408);
    ctx.fillText('Dữ liệu nội bộ A tách biệt 100%', 876, 440);

    drawPill(
      ctx,
      876,
      498,
      318,
      48,
      sent ? 'rgba(16, 185, 129, 0.16)' : 'rgba(0, 102, 255, 0.08)',
      sent ? '#047857' : '#0052cc',
      sent ? '✓ Đã tiếp nhận liên thông (12ms)' : 'Đang chờ xác nhận từ A',
      '500 18px "Geist", system-ui, sans-serif'
    );

    roundRect(ctx, 360, 616, 860, 132, 16);
    ctx.fillStyle = '#f5f8ff';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(0, 102, 255, 0.16)';
    ctx.stroke();
    ctx.fillStyle = '#0a1628';
    ctx.font = '500 20px "Geist", system-ui, sans-serif';
    ctx.fillText('Luồng giao dịch liên thông trực tiếp trên một nền tảng', 392, 662);
    ctx.fillStyle = '#526177';
    ctx.font = '400 18px "Geist", system-ui, sans-serif';
    ctx.fillText('Báo giá  →  Đơn đặt hàng  →  Hợp đồng  →  Nghiệm thu & Công nợ', 392, 704);

    const p1 = easeInOut(clamp(t / 0.38, 0, 1));
    const p2 = easeInOut(clamp((t - 0.50) / 0.35, 0, 1));
    const cx = t < 0.50 ? lerp(640, 545, p1) : lerp(545, 1030, p2);
    const cy = t < 0.50 ? lerp(320, 520, p1) : lerp(520, 522, p2);
    const click = t > 0.38 && t < 0.54 ? (t - 0.38) / 0.16 : 0;
    drawCursor(cx, cy, click);
  }

  function drawStep2Docs(t) {
    ctx.fillStyle = '#0a1628';
    ctx.font = '600 30px "Geist", system-ui, sans-serif';
    ctx.fillText('Xử lý văn bản & Email tên miền thương hiệu', 360, 166);
    ctx.fillStyle = '#526177';
    ctx.font = '400 20px "Geist", system-ui, sans-serif';
    ctx.fillText('Văn bản đến #CV-089/HT · Phê duyệt số và chuyển thẳng thành đầu việc', 360, 200);

    roundRect(ctx, 360, 240, 320, 512, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(10, 22, 40, 0.10)';
    ctx.stroke();

    const docs = [
      { code: '#CV-089/HT', title: 'Hợp đồng nguyên tắc Q2', tag: 'Chờ ký duyệt', active: true },
      { code: '#EM-412', title: 'Thư phản hồi Đối tác B', tag: 'Đã gắn việc', active: false },
      { code: '#CV-084/ND', title: 'Công văn điều phối kho', tag: 'Đã ban hành', active: false },
    ];
    docs.forEach((d, i) => {
      const dy = 264 + i * 144;
      roundRect(ctx, 380, dy, 280, 124, 12);
      ctx.fillStyle = d.active ? '#eef5ff' : '#f8fbff';
      ctx.fill();
      ctx.lineWidth = d.active ? 1.8 : 1;
      ctx.strokeStyle = d.active ? '#0066ff' : 'rgba(10, 22, 40, 0.08)';
      ctx.stroke();

      ctx.fillStyle = '#0052cc';
      ctx.font = '500 16px "Geist Mono", monospace';
      ctx.fillText(d.code, 400, dy + 34);
      ctx.fillStyle = '#0a1628';
      ctx.font = '500 19px "Geist", system-ui, sans-serif';
      ctx.fillText(d.title, 400, dy + 68);
      ctx.fillStyle = '#526177';
      ctx.font = '400 16px "Geist", system-ui, sans-serif';
      ctx.fillText(d.tag, 400, dy + 98);
    });

    roundRect(ctx, 704, 240, 516, 512, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(0, 102, 255, 0.22)';
    ctx.stroke();

    ctx.fillStyle = '#0a1628';
    ctx.font = '600 22px "Geist", system-ui, sans-serif';
    ctx.fillText('Hợp đồng nguyên tắc #HD-2026-089', 736, 288);
    ctx.fillStyle = '#526177';
    ctx.font = '400 17px "Geist", system-ui, sans-serif';
    ctx.fillText('Từ: giamdoc@doitac-b.vn  →  contact@congty.vn', 736, 322);

    [364, 396, 428, 460].forEach((ly, i) => {
      roundRect(ctx, 736, ly, i === 3 ? 290 : 450, 14, 7);
      ctx.fillStyle = '#e8f0fe';
      ctx.fill();
    });

    const signed = t > 0.48;
    const stampAlpha = clamp((t - 0.48) / 0.16, 0, 1);
    if (stampAlpha > 0.01) {
      ctx.save();
      ctx.globalAlpha = stampAlpha;
      const scale = lerp(1.18, 1, easeInOut(stampAlpha));
      ctx.translate(1060, 540);
      ctx.scale(scale, scale);
      ctx.rotate(-0.08);
      roundRect(ctx, -120, -34, 240, 68, 10);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.12)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#10b981';
      ctx.stroke();
      ctx.fillStyle = '#047857';
      ctx.font = '600 18px "Geist Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ĐÃ KÝ DUYỆT SỐ', 0, -2);
      ctx.font = '400 14px "Geist Mono", monospace';
      ctx.fillText('ACEO · ĐỒNG BỘ', 0, 20);
      ctx.restore();
      ctx.textAlign = 'left';
    }

    roundRect(ctx, 736, 658, 280, 56, 12);
    ctx.fillStyle = signed ? '#10b981' : '#0066ff';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '500 19px "Geist", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(signed ? '✓ Đã ký duyệt & Chuyển việc' : 'Ký duyệt & Chuyển việc', 876, 687);
    ctx.textAlign = 'left';

    const p1 = easeInOut(clamp(t / 0.42, 0, 1));
    const cx = lerp(960, 876, p1);
    const cy = lerp(410, 684, p1);
    const click = t > 0.42 && t < 0.58 ? (t - 0.42) / 0.16 : 0;
    drawCursor(cx, cy, click);
  }

  function drawStep3Cashflow(t) {
    ctx.fillStyle = '#0a1628';
    ctx.font = '600 30px "Geist", system-ui, sans-serif';
    ctx.fillText('Sổ thu chi & Quản lý tồn kho thời gian thực', 360, 166);
    ctx.fillStyle = '#526177';
    ctx.font = '400 20px "Geist", system-ui, sans-serif';
    ctx.fillText('Đối soát dòng tiền theo từng hợp đồng và tồn thực tế – khả dụng', 360, 200);

    const metrics = [
      { label: 'Thu trong kỳ', val: '+485.000.000 đ', color: '#047857', bg: 'rgba(16, 185, 129, 0.10)' },
      { label: 'Chi theo hợp đồng', val: '-162.400.000 đ', color: '#0052cc', bg: 'rgba(0, 102, 255, 0.08)' },
      { label: 'Tồn kho khả dụng', val: '1.420 đơn vị', color: '#0369a1', bg: 'rgba(0, 184, 255, 0.12)' },
    ];
    metrics.forEach((m, i) => {
      const mx = 360 + i * 294;
      roundRect(ctx, mx, 236, 272, 118, 14);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(10, 22, 40, 0.09)';
      ctx.stroke();

      drawPill(ctx, mx + 20, 254, 154, 28, m.bg, m.color, m.label, '500 15px "Geist", system-ui, sans-serif');
      ctx.fillStyle = '#0a1628';
      ctx.font = '600 26px "Geist", system-ui, sans-serif';
      ctx.fillText(m.val, mx + 20, 318);
    });

    roundRect(ctx, 360, 378, 860, 374, 16);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(10, 22, 40, 0.09)';
    ctx.stroke();

    ctx.fillStyle = '#0a1628';
    ctx.font = '500 20px "Geist", system-ui, sans-serif';
    ctx.fillText('Biểu đồ dòng tiền & Xuất nhập kho (T1 – T6)', 392, 420);

    const bars = [
      { label: 'T1', rev: 0.48, inv: 0.34 },
      { label: 'T2', rev: 0.62, inv: 0.45 },
      { label: 'T3', rev: 0.56, inv: 0.41 },
      { label: 'T4', rev: 0.86, inv: 0.68 },
      { label: 'T5', rev: 0.78, inv: 0.61 },
      { label: 'T6', rev: 0.94, inv: 0.74 },
    ];

    const grow = easeInOut(clamp(t / 0.35, 0.25, 1));
    const hoverBar = t > 0.38 ? 3 : -1;

    bars.forEach((b, i) => {
      const bx = 420 + i * 124;
      const baseY = 678;
      const maxH = 195;
      const h1 = b.rev * maxH * grow;
      const h2 = b.inv * maxH * grow;
      const isActive = i === hoverBar;

      roundRect(ctx, bx, baseY - h1, 32, h1, 6);
      ctx.fillStyle = isActive ? '#0052cc' : '#0066ff';
      ctx.fill();

      roundRect(ctx, bx + 40, baseY - h2, 32, h2, 6);
      ctx.fillStyle = isActive ? '#059669' : '#10b981';
      ctx.fill();

      ctx.fillStyle = isActive ? '#0a1628' : '#526177';
      ctx.font = isActive ? '600 18px "Geist Mono", monospace' : '400 17px "Geist Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(b.label, bx + 36, baseY + 32);
      ctx.textAlign = 'left';
    });

    if (t > 0.40) {
      const tipAlpha = clamp((t - 0.40) / 0.14, 0, 1);
      ctx.save();
      ctx.globalAlpha = tipAlpha;
      roundRect(ctx, 686, 438, 336, 68, 12);
      ctx.fillStyle = '#0a1628';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = '500 17px "Geist", system-ui, sans-serif';
      ctx.fillText('T4 · Đã đối soát #HD-089', 706, 466);
      ctx.fillStyle = '#6ee7b7';
      ctx.font = '500 15px "Geist Mono", monospace';
      ctx.fillText('+485M Thu  ·  1.420 Tồn khả dụng', 706, 491);
      ctx.restore();
    }

    const p1 = easeInOut(clamp(t / 0.38, 0, 1));
    const cx = lerp(520, 815, p1);
    const cy = lerp(580, 520, p1);
    const click = t > 0.38 && t < 0.54 ? (t - 0.38) / 0.16 : 0;
    drawCursor(cx, cy, click);
  }

  return function paint(stepIndex, stepProgress) {
    activeSideFloat = lerp(activeSideFloat, STEPS[stepIndex].sidebarIndex, 0.22);

    ctx.clearRect(0, 0, W, H);
    roundRect(ctx, 0, 0, W, H, 22);
    ctx.fillStyle = '#f8fbff';
    ctx.fill();

    roundRect(ctx, 0, 0, W, 86, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.fillRect(0, 64, W, 22);
    ctx.strokeStyle = 'rgba(10, 22, 40, 0.08)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 86);
    ctx.lineTo(W, 86);
    ctx.stroke();

    ctx.fillStyle = '#0066ff';
    ctx.beginPath(); ctx.arc(42, 36, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(58, 36, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(42, 52, 6, 0, Math.PI * 2); ctx.fill();
    roundRect(ctx, 52, 46, 12, 12, 3); ctx.fill();

    ctx.fillStyle = '#0a1628';
    ctx.font = '600 22px "Geist", system-ui, sans-serif';
    ctx.fillText('ACEO', 82, 51);
    ctx.fillStyle = '#526177';
    ctx.font = '400 19px "Geist", system-ui, sans-serif';
    ctx.fillText('·  Không gian điều hành trực tuyến', 152, 51);

    drawPill(ctx, 946, 23, 240, 40, 'rgba(16, 185, 129, 0.13)', '#047857', '● Đồng bộ 15 phân hệ', '500 17px "Geist", system-ui, sans-serif');

    ctx.beginPath();
    ctx.arc(1224, 43, 21, 0, Math.PI * 2);
    ctx.fillStyle = '#0066ff';
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 16px "Geist", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AD', 1224, 49);
    ctx.textAlign = 'left';

    ctx.fillStyle = '#eff5ff';
    ctx.fillRect(0, 87, 316, H - 87);
    ctx.strokeStyle = 'rgba(10, 22, 40, 0.08)';
    ctx.beginPath();
    ctx.moveTo(316, 87);
    ctx.lineTo(316, H);
    ctx.stroke();

    const highlightY = 124 + activeSideFloat * 102;
    roundRect(ctx, 20, highlightY, 276, 84, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(0, 102, 255, 0.25)';
    ctx.stroke();

    roundRect(ctx, 20, highlightY + 18, 5, 48, 3);
    ctx.fillStyle = STEPS[stepIndex].accent;
    ctx.fill();

    navItems.forEach((item, idx) => {
      const iy = 124 + idx * 102;
      const isCur = idx === STEPS[stepIndex].sidebarIndex;
      ctx.fillStyle = isCur ? '#0052cc' : '#0a1628';
      ctx.font = `${isCur ? '600' : '500'} 20px "Geist", system-ui, sans-serif`;
      ctx.fillText(item.name, 42, iy + 36);
      ctx.fillStyle = '#526177';
      ctx.font = '400 15px "Geist", system-ui, sans-serif';
      ctx.fillText(item.sub, 42, iy + 64);
    });

    roundRect(ctx, 24, 706, 268, 76, 14);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.fillStyle = '#0a1628';
    ctx.font = '500 16px "Geist", system-ui, sans-serif';
    ctx.fillText('Tủ tài liệu doanh nghiệp', 42, 736);
    ctx.fillStyle = '#0066ff';
    ctx.font = '500 15px "Geist Mono", monospace';
    ctx.fillText('10 GB / user · Đang hoạt động', 42, 764);

    if (stepIndex === 0) drawStep0Tasks(stepProgress);
    else if (stepIndex === 1) drawStep1B2B(stepProgress);
    else if (stepIndex === 2) drawStep2Docs(stepProgress);
    else drawStep3Cashflow(stepProgress);
  };
}

function createSatellitePainter(kind, canvas) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d');

  return function paint(pulsePhase, highlighted) {
    ctx.clearRect(0, 0, W, H);
    roundRect(ctx, 0, 0, W, H, 22);
    ctx.fillStyle = highlighted ? '#ffffff' : '#f8fbff';
    ctx.fill();
    ctx.lineWidth = highlighted ? 4 : 2;
    ctx.strokeStyle = kind === 'A' ? 'rgba(0, 102, 255, 0.38)' : 'rgba(16, 185, 129, 0.42)';
    ctx.stroke();

    const pillBg = kind === 'A' ? 'rgba(0, 102, 255, 0.12)' : 'rgba(16, 185, 129, 0.14)';
    const pillFg = kind === 'A' ? '#0052cc' : '#047857';
    const badge = kind === 'A' ? 'Doanh nghiệp A' : 'Đối tác B';
    drawPill(ctx, 28, 28, 196, 40, pillBg, pillFg, badge, '600 20px "Geist", system-ui, sans-serif');

    const r = 7 + Math.sin(pulsePhase * Math.PI * 2) * 2;
    ctx.beginPath();
    ctx.arc(462, 48, r, 0, Math.PI * 2);
    ctx.fillStyle = kind === 'A' ? '#0066ff' : '#10b981';
    ctx.fill();

    ctx.fillStyle = '#0a1628';
    ctx.font = '600 26px "Geist", system-ui, sans-serif';
    ctx.fillText(kind === 'A' ? 'Không gian điều hành A' : 'Cổng liên thông Đối tác B', 28, 114);

    ctx.fillStyle = '#526177';
    ctx.font = '400 19px "Geist", system-ui, sans-serif';
    if (kind === 'A') {
      ctx.fillText('• Giao việc & duyệt hồ sơ nội bộ', 28, 162);
      ctx.fillText('• Gửi báo giá #BG-409 sang B', 28, 198);
      ctx.fillText('• Dữ liệu nội bộ tách biệt 100%', 28, 234);
    } else {
      ctx.fillText('• Tiếp nhận đơn đặt hàng #DH-118', 28, 162);
      ctx.fillText('• Ký duyệt & phản hồi tiến độ', 28, 198);
      ctx.fillText('• Đối soát công nợ tự động', 28, 234);
    }

    roundRect(ctx, 28, 266, 456, 10, 5);
    ctx.fillStyle = '#e6f0ff';
    ctx.fill();
    const fillW = 240 + Math.sin(pulsePhase * Math.PI * 2) * 90 + 90;
    roundRect(ctx, 28, 266, clamp(fillW, 120, 456), 10, 5);
    ctx.fillStyle = kind === 'A' ? '#0066ff' : '#10b981';
    ctx.fill();
  };
}

function createTelemetryPainter(canvas) {
  const W = canvas.width;
  const H = canvas.height;
  const ctx = canvas.getContext('2d');

  return function paint(stepIdx, phase) {
    ctx.clearRect(0, 0, W, H);
    roundRect(ctx, 0, 0, W, H, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(0, 184, 255, 0.34)';
    ctx.stroke();

    ctx.fillStyle = '#0369a1';
    ctx.font = '500 18px "Geist Mono", monospace';
    ctx.fillText(`BƯỚC ${STEPS[stepIdx].code} / 04 · TRỰC TIẾP`, 24, 42);

    ctx.fillStyle = '#0a1628';
    ctx.font = '600 24px "Geist", system-ui, sans-serif';
    ctx.fillText(STEPS[stepIdx].label, 24, 80);

    for (let i = 0; i < 14; i++) {
      const h = 10 + Math.abs(Math.sin(phase * Math.PI * 2 + i * 0.55)) * 22;
      roundRect(ctx, 24 + i * 24, 124 - h, 14, h, 4);
      ctx.fillStyle = i % 3 === 0 ? '#10b981' : i % 2 === 0 ? '#00b8ff' : '#0066ff';
      ctx.fill();
    }
  };
}

function buildFloorGridGeometry(THREE, size, divisions) {
  const step = size / divisions;
  const half = size / 2;
  const verts = [];
  for (let i = 0; i <= divisions; i++) {
    const p = -half + i * step;
    verts.push(-half, 0, p, half, 0, p);
    verts.push(p, 0, -half, p, 0, half);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  return geo;
}

async function loadThree() {
  try {
    return await import(THREE_CDN);
  } catch {
    return await import(THREE_LOCAL);
  }
}

async function initHeroThree() {
  const stage = document.getElementById('hero-three-stage');
  const canvas = document.getElementById('hero-three-canvas');
  const fallbackEl = document.getElementById('hero-three-fallback');
  if (!stage || !canvas) return;

  const stepButtons = [...stage.querySelectorAll('.hero-step-btn[data-step]')];
  const pauseBtn = document.getElementById('hero-three-pause');
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const phoneQuery = window.matchMedia('(max-width: 639px)');

  let currentStep = 0;
  let stepElapsedMs = 900;
  let paused = reducedMotionQuery.matches;
  let inViewport = true;

  const mainScreenCanvas = document.createElement('canvas');
  mainScreenCanvas.width = 1280;
  mainScreenCanvas.height = 820;
  const paintMain = createMainDashboardPainter(mainScreenCanvas);

  function updatePauseButtonUI() {
    if (!pauseBtn) return;
    pauseBtn.innerHTML = paused ? ICON_PLAY : ICON_PAUSE;
    pauseBtn.classList.toggle('is-paused', paused);
    pauseBtn.setAttribute('aria-pressed', String(paused));
    const txt = paused ? 'Tiếp tục mô phỏng 3D' : 'Tạm dừng mô phỏng 3D';
    pauseBtn.setAttribute('aria-label', txt);
    pauseBtn.setAttribute('title', txt);
  }

  function updateStepButtonsUI(idx) {
    stepButtons.forEach((btn, i) => {
      const active = i === idx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
      btn.tabIndex = active ? 0 : -1;
    });
  }

  function renderFallbackSnap(stepIdx) {
    if (!fallbackEl) return;
    paintMain(stepIdx, 0.62);
    let img = fallbackEl.querySelector('.hero-fallback-snap');
    if (!img) {
      img = document.createElement('img');
      img.className = 'hero-fallback-snap';
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      fallbackEl.appendChild(img);
    }
    img.src = mainScreenCanvas.toDataURL('image/png');
    stage.classList.add('has-fallback-snap');
  }

  function enterFallback() {
    stage.classList.remove('is-webgl-ready');
    stage.classList.add('is-fallback');
    renderFallbackSnap(currentStep);

    stepButtons.forEach((btn) => {
      btn.onclick = () => {
        currentStep = clamp(Number(btn.dataset.step) || 0, 0, STEPS.length - 1);
        updateStepButtonsUI(currentStep);
        renderFallbackSnap(currentStep);
      };
    });

    if (pauseBtn) {
      pauseBtn.onclick = () => {
        paused = !paused;
        updatePauseButtonUI();
      };
    }

    window.ACEO_HERO_THREE = {
      setStep: (i) => {
        currentStep = clamp(Number(i) || 0, 0, STEPS.length - 1);
        updateStepButtonsUI(currentStep);
        renderFallbackSnap(currentStep);
      },
      setPaused: (v) => {
        paused = Boolean(v);
        updatePauseButtonUI();
      },
      getStep: () => currentStep,
      isWebGL: () => false,
    };
  }

  updatePauseButtonUI();
  updateStepButtonsUI(currentStep);

  // 1. Probe WebGL & Shader Compile BEFORE allocating Three.js renderer
  let gl = null;
  try {
    const ctxOpts = { antialias: true, alpha: true, powerPreference: 'high-performance' };
    gl = canvas.getContext('webgl2', ctxOpts) || canvas.getContext('webgl', ctxOpts);
  } catch {
    gl = null;
  }

  if (!gl || !canCompileWebGLShaders(gl)) {
    enterFallback();
    return;
  }

  // 2. Load Three.js ESM (CDN first -> automatic local fallback)
  let THREE;
  try {
    THREE = await loadThree();
  } catch {
    enterFallback();
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, phoneQuery.matches ? 1.5 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  } catch {
    enterFallback();
    return;
  }

  const makeTexMat = (tex, opacity = 1.0) =>
    new THREE.RawShaderMaterial({
      vertexShader: TEX_VS,
      fragmentShader: TEX_FS,
      uniforms: {
        uMap: { value: tex },
        uOpacity: { value: opacity },
      },
      transparent: true,
      depthWrite: true,
    });

  const makeAcrylicMat = (hexColor, hexRim, opacity = 0.94, shading = 1.0, doubleSide = false) =>
    new THREE.RawShaderMaterial({
      vertexShader: ACRYLIC_VS,
      fragmentShader: ACRYLIC_FS,
      uniforms: {
        uColor: { value: new THREE.Color(hexColor) },
        uRimColor: { value: new THREE.Color(hexRim) },
        uOpacity: { value: opacity },
        uShading: { value: shading },
      },
      transparent: opacity < 1,
      side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
    });

  const makeLineMat = (hexColor, opacity = 0.45) =>
    new THREE.RawShaderMaterial({
      vertexShader: LINE_VS,
      fragmentShader: LINE_FS,
      uniforms: {
        uColor: { value: new THREE.Color(hexColor) },
        uOpacity: { value: opacity },
      },
      transparent: true,
    });

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 60);

  const rig = new THREE.Group();
  rig.position.set(0, 0.22, 0);
  scene.add(rig);

  // 1. Light Architectural Floor Grid & Telemetry Disc
  const floorGroup = new THREE.Group();
  floorGroup.position.y = -1.62;
  rig.add(floorGroup);

  const floorGrid = new THREE.LineSegments(
    buildFloorGridGeometry(THREE, 7.2, 14),
    makeLineMat(0x93c5fd, 0.30)
  );
  floorGroup.add(floorGrid);

  const floorDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.15, 64),
    makeAcrylicMat(0xe6f0ff, 0xffffff, 0.54, 0.0, false)
  );
  floorDisc.rotation.x = -Math.PI / 2;
  floorDisc.position.y = 0.01;
  floorGroup.add(floorDisc);

  const floorRing = new THREE.Mesh(
    new THREE.RingGeometry(1.92, 1.95, 72),
    makeAcrylicMat(0x3b82f6, 0x93c5fd, 0.34, 0.0, true)
  );
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = 0.02;
  floorGroup.add(floorRing);

  // 2. Main Holographic ACEO Command Console (compact centered proportions)
  const mainGroup = new THREE.Group();
  mainGroup.position.set(0, 0.36, 0);
  rig.add(mainGroup);

  const chassisGeo = new THREE.BoxGeometry(3.12, 2.00, 0.06);
  mainGroup.add(new THREE.Mesh(chassisGeo, makeAcrylicMat(0xf4f8ff, 0x60a5fa, 0.96, 1.0)));
  mainGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(chassisGeo), makeLineMat(0x3b82f6, 0.52)));

  const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 4);

  const mainTexture = new THREE.CanvasTexture(mainScreenCanvas);
  mainTexture.colorSpace = THREE.SRGBColorSpace;
  mainTexture.anisotropy = maxAniso;
  mainTexture.minFilter = THREE.LinearFilter;
  mainTexture.magFilter = THREE.LinearFilter;

  const mainScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(2.98, 1.90),
    makeTexMat(mainTexture, 1.0)
  );
  mainScreen.position.z = 0.036;
  mainGroup.add(mainScreen);

  const baseGlowBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.85, 0.026, 0.03),
    makeAcrylicMat(0x0066ff, 0x00b8ff, 0.62, 0.0)
  );
  baseGlowBar.position.set(0, -1.07, 0.02);
  mainGroup.add(baseGlowBar);

  // 3. Foreground Satellite Nodes: Doanh nghiệp A (bottom-left) & Đối tác B (bottom-right)
  const satACanvas = document.createElement('canvas');
  satACanvas.width = 512;
  satACanvas.height = 320;
  const paintSatA = createSatellitePainter('A', satACanvas);
  const satATex = new THREE.CanvasTexture(satACanvas);
  satATex.colorSpace = THREE.SRGBColorSpace;
  satATex.anisotropy = maxAniso;

  const nodeA = new THREE.Group();
  nodeA.position.set(-1.06, -1.06, 0.56);
  nodeA.rotation.set(-0.06, 0.22, 0);
  rig.add(nodeA);

  const nodeABoxGeo = new THREE.BoxGeometry(1.24, 0.78, 0.04);
  nodeA.add(new THREE.Mesh(nodeABoxGeo, makeAcrylicMat(0xf8fbff, 0x60a5fa, 0.96, 1.0)));
  nodeA.add(new THREE.LineSegments(new THREE.EdgesGeometry(nodeABoxGeo), makeLineMat(0x0066ff, 0.48)));

  const nodeAScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.73), makeTexMat(satATex, 1.0));
  nodeAScreen.position.z = 0.024;
  nodeA.add(nodeAScreen);

  const satBCanvas = document.createElement('canvas');
  satBCanvas.width = 512;
  satBCanvas.height = 320;
  const paintSatB = createSatellitePainter('B', satBCanvas);
  const satBTex = new THREE.CanvasTexture(satBCanvas);
  satBTex.colorSpace = THREE.SRGBColorSpace;
  satBTex.anisotropy = maxAniso;

  const nodeB = new THREE.Group();
  nodeB.position.set(1.06, -1.06, 0.56);
  nodeB.rotation.set(-0.06, -0.22, 0);
  rig.add(nodeB);

  const nodeBBoxGeo = new THREE.BoxGeometry(1.24, 0.78, 0.04);
  nodeB.add(new THREE.Mesh(nodeBBoxGeo, makeAcrylicMat(0xf8fbff, 0x34d399, 0.96, 1.0)));
  nodeB.add(new THREE.LineSegments(new THREE.EdgesGeometry(nodeBBoxGeo), makeLineMat(0x10b981, 0.48)));

  const nodeBScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 0.73), makeTexMat(satBTex, 1.0));
  nodeBScreen.position.z = 0.024;
  nodeB.add(nodeBScreen);

  // Floating Telemetry Mini-Chip (top-right above dashboard)
  const chipCanvas = document.createElement('canvas');
  chipCanvas.width = 384;
  chipCanvas.height = 144;
  const paintChip = createTelemetryPainter(chipCanvas);
  const chipTex = new THREE.CanvasTexture(chipCanvas);
  chipTex.colorSpace = THREE.SRGBColorSpace;
  chipTex.anisotropy = maxAniso;

  const chipGroup = new THREE.Group();
  chipGroup.position.set(0.98, 1.62, 0.28);
  chipGroup.rotation.y = -0.14;
  rig.add(chipGroup);

  chipGroup.add(new THREE.Mesh(new THREE.PlaneGeometry(1.08, 0.40), makeTexMat(chipTex, 1.0)));

  // 4. Luminous Bezier Data Streams (Cleanly arching around lower console, never crossing dashboard text!)
  const streamFwdCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.06, -0.74, 0.56),
    new THREE.Vector3(-0.56, -0.66, 0.62),
    new THREE.Vector3(0.0, -0.72, 0.52),
    new THREE.Vector3(0.56, -0.66, 0.62),
    new THREE.Vector3(1.06, -0.74, 0.56),
  ]);
  rig.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(streamFwdCurve, 56, 0.015, 8, false),
      makeAcrylicMat(0x0066ff, 0x00b8ff, 0.55, 0.0)
    )
  );

  const streamRevCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.06, -1.24, 0.58),
    new THREE.Vector3(0.54, -1.46, 0.76),
    new THREE.Vector3(0.0, -1.52, 0.80),
    new THREE.Vector3(-0.54, -1.46, 0.76),
    new THREE.Vector3(-1.06, -1.24, 0.58),
  ]);
  rig.add(
    new THREE.Mesh(
      new THREE.TubeGeometry(streamRevCurve, 56, 0.014, 8, false),
      makeAcrylicMat(0x10b981, 0x34d399, 0.55, 0.0)
    )
  );

  const packetGeo = new THREE.SphereGeometry(0.044, 14, 14);
  const packetBlueMat = makeAcrylicMat(0x0066ff, 0x7dd3fc, 1.0, 0.4);
  const packetCyanMat = makeAcrylicMat(0x00b8ff, 0xffffff, 1.0, 0.4);
  const packetEmMat = makeAcrylicMat(0x10b981, 0xa7f3d0, 1.0, 0.4);

  const fwdPackets = Array.from({ length: 4 }, (_, i) => {
    const m = new THREE.Mesh(packetGeo, i % 2 === 0 ? packetBlueMat : packetCyanMat);
    rig.add(m);
    return { mesh: m, offset: i / 4 };
  });
  const revPackets = Array.from({ length: 4 }, (_, i) => {
    const m = new THREE.Mesh(packetGeo, packetEmMat);
    rig.add(m);
    return { mesh: m, offset: i / 4 };
  });

  // 5. Orbiting Precision Telemetry Rings (framed cleanly around holographic base plane)
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.12, 0.011, 10, 100),
    makeAcrylicMat(0x60a5fa, 0x93c5fd, 0.44, 0.0)
  );
  outerRing.rotation.set(1.48, 0.06, 0);
  outerRing.position.y = -1.48;
  rig.add(outerRing);

  const innerRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.72, 0.009, 10, 88),
    makeAcrylicMat(0x00b8ff, 0x7dd3fc, 0.48, 0.0)
  );
  innerRing.rotation.set(1.52, -0.06, 0);
  innerRing.position.y = -1.52;
  rig.add(innerRing);

  // 6. Soft Daylight Atmospheric Particles (analytic radial shader)
  const pCount = phoneQuery.matches ? 42 : 90;
  const pPos = new Float32Array(pCount * 3);
  const pColors = new Float32Array(pCount * 3);
  const cBlue = new THREE.Color(0x0066ff);
  const cCyan = new THREE.Color(0x00b8ff);
  const cEm = new THREE.Color(0x10b981);

  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 4.4;
    pPos[i * 3 + 1] = (Math.random() - 0.45) * 3.4;
    pPos[i * 3 + 2] = (Math.random() - 0.5) * 2.4;
    const col = i % 5 === 0 ? cEm : i % 2 === 0 ? cCyan : cBlue;
    pColors[i * 3] = col.r;
    pColors[i * 3 + 1] = col.g;
    pColors[i * 3 + 2] = col.b;
  }

  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute('aColor', new THREE.BufferAttribute(pColors, 3));
  const particles = new THREE.Points(
    pGeo,
    new THREE.RawShaderMaterial({
      vertexShader: PARTICLE_VS,
      fragmentShader: PARTICLE_FS,
      uniforms: {
        uPointSize: { value: phoneQuery.matches ? 7.0 : 8.5 },
        uOpacity: { value: 0.52 },
      },
      transparent: true,
      depthWrite: false,
    })
  );
  rig.add(particles);

  // Aspect-aware camera distance so full 3D workspace + A/B nodes NEVER crop
  let baseZ = 7.4;
  const stepOffsets = [
    { dx: 0.22, dy: 0.22, dz: -0.15, look: new THREE.Vector3(0.0, 0.08, 0.0) },
    { dx: -0.42, dy: 0.34, dz: 0.24, look: new THREE.Vector3(0.0, 0.02, 0.16) },
    { dx: 0.46, dy: 0.20, dz: -0.20, look: new THREE.Vector3(0.08, 0.10, 0.06) },
    { dx: -0.18, dy: 0.42, dz: 0.08, look: new THREE.Vector3(0.0, 0.04, 0.10) },
  ];

  const curCamPos = new THREE.Vector3(0.22, 0.22, baseZ);
  const curLookAt = new THREE.Vector3(0, 0.08, 0);

  let ptrX = 0;
  let ptrY = 0;
  let smoothPtrX = 0;
  let smoothPtrY = 0;
  let isDragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let dragYaw = 0;
  let dragPitch = 0;

  stage.addEventListener('pointermove', (e) => {
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    ptrX = clamp(((e.clientX - rect.left) / rect.width) * 2 - 1, -1, 1);
    ptrY = clamp(((e.clientY - rect.top) / rect.height) * 2 - 1, -1, 1);
    if (isDragging) {
      dragYaw = clamp((e.clientX - dragStartX) * 0.004, -0.45, 0.45);
      dragPitch = clamp((e.clientY - dragStartY) * 0.0028, -0.22, 0.22);
    }
  });

  stage.addEventListener('pointerleave', () => {
    ptrX = 0;
    ptrY = 0;
    isDragging = false;
  });

  canvas.addEventListener('pointerdown', (e) => {
    isDragging = true;
    dragStartX = e.clientX;
    dragStartY = e.clientY;
  });

  window.addEventListener('pointerup', () => {
    isDragging = false;
  });

  function syncSize() {
    const rect = stage.getBoundingClientRect();
    const w = Math.max(240, Math.round(rect.width));
    const h = Math.max(220, Math.round(rect.height));
    const aspect = w / h;
    const isNarrow = phoneQuery.matches;

    camera.aspect = aspect;
    camera.fov = 36;
    camera.updateProjectionMatrix();

    // Compute guaranteed unclipped Z distance for full bounding span (W=3.95, H=3.65 desktop / 4.25 mobile)
    const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5));
    const reqW = (4.15 * 0.5) / (tanHalf * aspect);
    const reqH = ((isNarrow ? 4.45 : 3.75) * 0.5) / tanHalf;
    baseZ = Math.max(reqW, reqH, 6.0);

    // Raise rig on mobile so the 3D scene sits cleanly above the 2x2 bottom HUD bar
    rig.position.y = isNarrow ? 0.52 : 0.26;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isNarrow ? 1.5 : 2));
    renderer.setSize(w, h, false);
  }
  syncSize();
  curCamPos.set(stepOffsets[0].dx, stepOffsets[0].dy, baseZ + stepOffsets[0].dz);
  const ro = new ResizeObserver(syncSize);
  ro.observe(stage);

  function drawAllTextures(stepIdx, progress, secTime) {
    paintMain(stepIdx, progress);
    mainTexture.needsUpdate = true;

    paintSatA((secTime * 0.45) % 1, stepIdx === 1);
    satATex.needsUpdate = true;

    paintSatB((secTime * 0.45 + 0.3) % 1, stepIdx === 1 || stepIdx === 3);
    satBTex.needsUpdate = true;

    paintChip(stepIdx, (secTime * 0.6) % 1);
    chipTex.needsUpdate = true;
  }

  function updateSpatialMotion(secTime, dtSec, stepIdx) {
    const target = stepOffsets[stepIdx];
    const damp = 1 - Math.exp(-3.4 * dtSec);

    smoothPtrX = lerp(smoothPtrX, ptrX, damp * 1.4);
    smoothPtrY = lerp(smoothPtrY, ptrY, damp * 1.4);
    if (!isDragging) {
      dragYaw = lerp(dragYaw, 0, damp);
      dragPitch = lerp(dragPitch, 0, damp);
    }

    const desiredPos = new THREE.Vector3(
      target.dx + smoothPtrX * 0.34,
      target.dy - smoothPtrY * 0.20,
      baseZ + target.dz
    );

    curCamPos.lerp(desiredPos, damp);
    curLookAt.lerp(target.look, damp);
    camera.position.copy(curCamPos);
    camera.lookAt(curLookAt);

    rig.rotation.y = lerp(rig.rotation.y, dragYaw + smoothPtrX * 0.05, damp * 1.5);
    rig.rotation.x = lerp(rig.rotation.x, dragPitch + smoothPtrY * 0.03, damp * 1.5);

    nodeA.position.y = -1.06 + Math.sin(secTime * 1.25) * 0.04;
    nodeB.position.y = -1.06 + Math.cos(secTime * 1.15) * 0.04;
    chipGroup.position.y = 1.62 + Math.sin(secTime * 1.5 + 1.0) * 0.035;

    outerRing.rotation.z = secTime * 0.14;
    innerRing.rotation.z = -secTime * 0.20;
    particles.rotation.y = secTime * 0.04;

    const speed = stepIdx === 1 ? 0.36 : 0.24;
    fwdPackets.forEach((p) => {
      const u = (secTime * speed + p.offset) % 1;
      streamFwdCurve.getPointAt(u, p.mesh.position);
    });
    revPackets.forEach((p) => {
      const u = (secTime * speed * 0.9 + p.offset) % 1;
      streamRevCurve.getPointAt(u, p.mesh.position);
    });
  }

  function jumpToStep(idx, userTriggered = false) {
    currentStep = clamp(Number(idx) || 0, 0, STEPS.length - 1);
    stepElapsedMs = userTriggered ? 850 : 0;
    updateStepButtonsUI(currentStep);
    if (paused) {
      const t = stepOffsets[currentStep];
      curCamPos.set(t.dx, t.dy, baseZ + t.dz);
      curLookAt.copy(t.look);
      camera.position.copy(curCamPos);
      camera.lookAt(curLookAt);
      drawAllTextures(currentStep, 0.65, performance.now() * 0.001);
      renderer.render(scene, camera);
    }
  }

  stepButtons.forEach((btn) => {
    btn.addEventListener('click', () => jumpToStep(Number(btn.dataset.step), true));
  });

  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      paused = !paused;
      updatePauseButtonUI();
    });
  }

  // Render Frame 1 and verify WebGL rendered without shader link errors
  drawAllTextures(currentStep, 0.56, 0.4);
  updateSpatialMotion(0.4, 0.016, currentStep);
  renderer.render(scene, camera);

  const programs = renderer.info?.programs || [];
  const anyBroken = programs.some((p) => p?.diagnostics && p.diagnostics.runnable === false);
  if (anyBroken) {
    ro.disconnect();
    enterFallback();
    return;
  }

  stage.classList.add('is-webgl-ready');

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => {
      drawAllTextures(currentStep, paused ? 0.65 : stepElapsedMs / STEP_DURATION_MS, performance.now() * 0.001);
      renderer.render(scene, camera);
    });
  }

  let rafId = 0;
  let lastMs = performance.now();
  let lastTexMs = 0;

  function frame(nowMs) {
    rafId = 0;
    if (!inViewport || document.visibilityState === 'hidden') return;

    const dtMs = Math.min(64, Math.max(4, nowMs - lastMs));
    lastMs = nowMs;

    if (!paused) {
      stepElapsedMs += dtMs;
      if (stepElapsedMs >= STEP_DURATION_MS) {
        stepElapsedMs = stepElapsedMs % STEP_DURATION_MS;
        currentStep = (currentStep + 1) % STEPS.length;
        updateStepButtonsUI(currentStep);
      }
      updateSpatialMotion(nowMs * 0.001, dtMs * 0.001, currentStep);

      if (nowMs - lastTexMs >= 32) {
        lastTexMs = nowMs;
        drawAllTextures(currentStep, stepElapsedMs / STEP_DURATION_MS, nowMs * 0.001);
      }
      renderer.render(scene, camera);
    } else if (isDragging || Math.abs(ptrX) > 0.01 || Math.abs(ptrY) > 0.01) {
      updateSpatialMotion(nowMs * 0.001, dtMs * 0.001, currentStep);
      renderer.render(scene, camera);
    }

    rafId = requestAnimationFrame(frame);
  }

  function startLoop() {
    if (!rafId && inViewport && document.visibilityState === 'visible') {
      lastMs = performance.now();
      rafId = requestAnimationFrame(frame);
    }
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  const io = new IntersectionObserver(
    (entries) => {
      inViewport = entries.some((e) => e.isIntersecting);
      if (inViewport) startLoop();
      else stopLoop();
    },
    { threshold: 0.05 }
  );
  io.observe(stage);

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') startLoop();
    else stopLoop();
  });

  reducedMotionQuery.addEventListener('change', (e) => {
    paused = e.matches;
    updatePauseButtonUI();
    if (paused) jumpToStep(currentStep, true);
  });

  window.ACEO_HERO_THREE = {
    setStep: (i) => jumpToStep(i, true),
    setPaused: (v) => {
      paused = Boolean(v);
      updatePauseButtonUI();
    },
    getStep: () => currentStep,
    isWebGL: () => true,
  };

  startLoop();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHeroThree, { once: true });
} else {
  initHeroThree();
}
