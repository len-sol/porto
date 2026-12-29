(function () {
  const canvas = document.getElementById('cozy-canvas');
  const ctx = canvas.getContext('2d');
  const tooltip = document.getElementById('cozy-tooltip');
  const statusText = document.getElementById('cozy-status-text');
  const statusDot = document.getElementById('cozy-dot');
  const toggleBtn = document.getElementById('cozy-toggle-btn');
  const canvasWrap = document.getElementById('cozy-canvas-wrap');
  if (!canvas || !canvas.getContext) return;

  const widget = document.getElementById('cozy-room-widget');
  const nextBtn = document.getElementById('cozy-next-btn');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  ctx.imageSmoothingEnabled = false;

  // Locations: 3 idle spots
  const SPOTS = {
    desk: {
      label: 'Coding on laptop',
      dot: '#a78bfa',
      x: 34, y: 58,
      hit: { x: 14, y: 40, w: 36, h: 32 },
      tip: 'Laptop Desk'
    },
    sofa: {
      label: 'Reading a book',
      dot: '#fbbf24',
      x: 84, y: 54,
      hit: { x: 68, y: 34, w: 36, h: 34 },
      tip: 'Sofa & Lamp'
    },
    bed: {
      label: 'Sleeping...',
      dot: '#60a5fa',
      x: 56, y: 74,
      hit: { x: 40, y: 62, w: 38, h: 28 },
      tip: 'Cozy Bed'
    }
  };

  const spotOrder = ['desk', 'sofa', 'bed'];
  let state = 'desk';
  let charX = SPOTS.desk.x;
  let charY = SPOTS.desk.y;
  let targetX = SPOTS.desk.x;
  let targetY = SPOTS.desk.y;
  let hopping = false;
  let hopProgress = 0;
  let startX = charX, startY = charY;
  let tick = 0;

  function setSpot(next) {
    if (!SPOTS[next] || next === state) return;
    state = next;
    startX = charX;
    startY = charY;
    targetX = SPOTS[next].x;
    targetY = SPOTS[next].y;
    hopping = true;
    hopProgress = 0;
    statusText.textContent = SPOTS[next].label;
    statusDot.style.background = SPOTS[next].dot;
    statusDot.style.boxShadow = `0 0 6px ${SPOTS[next].dot}`;

    if (reducedMotion) {
      hopping = false;
      charX = targetX;
      charY = targetY;
      render();
    }
  }

  function nextSpot() {
    setSpot(spotOrder[(spotOrder.indexOf(state) + 1) % spotOrder.length]);
  }

  nextBtn.addEventListener('click', nextSpot);

  // Click interaction
  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);

    for (const key of spotOrder) {
      const h = SPOTS[key].hit;
      if (mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h) {
        setSpot(key);
        return;
      }
    }
    // Fallback: clicking anywhere cycles to the next spot
    nextSpot();
  });

  // Hover tooltip
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = (e.clientX - rect.left) * (canvas.width / rect.width);
    const my = (e.clientY - rect.top) * (canvas.height / rect.height);
    let found = null;
    for (const key of spotOrder) {
      const h = SPOTS[key].hit;
      if (mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h) {
        found = SPOTS[key];
        break;
      }
    }
    if (found) {
      tooltip.textContent = found.tip;
      tooltip.style.display = 'block';
      tooltip.style.left = Math.min(rect.width - 90, Math.max(4, e.clientX - rect.left - 28)) + 'px';
      tooltip.style.top = Math.max(4, e.clientY - rect.top - 22) + 'px';
    } else {
      tooltip.style.display = 'none';
    }
  });

  canvas.addEventListener('mouseleave', () => {
    tooltip.style.display = 'none';
  });

  function setCollapsed(collapsed) {
    canvasWrap.classList.toggle('collapsed', collapsed);
    toggleBtn.textContent = collapsed ? '+' : '−';
    toggleBtn.setAttribute('aria-expanded', String(!collapsed));
    toggleBtn.setAttribute('aria-label', collapsed ? 'Show cozy room' : 'Hide cozy room');
  }

  toggleBtn.addEventListener('click', () => {
    setCollapsed(!canvasWrap.classList.contains('collapsed'));
  });

  // Start minimized where the room would cover page content
  setCollapsed(window.matchMedia('(max-width: 1199px)').matches);

  // Step aside at the footer so the "Top" link stays clickable
  const footer = document.querySelector('.site-footer');
  if (footer && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      widget.classList.toggle('at-footer', entry.isIntersecting);
    }).observe(footer);
  }

  function px(x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function drawRoom() {
    // Dark background matching ignatius.dev
    px(0, 0, 120, 100, '#10101a');

    // Isometric Floor (diamond base)
    ctx.fillStyle = '#25263a';
    ctx.beginPath();
    ctx.moveTo(60, 44);
    ctx.lineTo(112, 68);
    ctx.lineTo(60, 92);
    ctx.lineTo(8, 68);
    ctx.closePath();
    ctx.fill();

    // Floor border highlight
    ctx.strokeStyle = '#383a59';
    ctx.lineWidth = 1;
    ctx.stroke();

    // Left Back Wall
    ctx.fillStyle = '#1b1c2d';
    ctx.beginPath();
    ctx.moveTo(8, 68);
    ctx.lineTo(60, 44);
    ctx.lineTo(60, 10);
    ctx.lineTo(8, 34);
    ctx.closePath();
    ctx.fill();

    // Right Back Wall
    ctx.fillStyle = '#161726';
    ctx.beginPath();
    ctx.moveTo(60, 44);
    ctx.lineTo(112, 68);
    ctx.lineTo(112, 34);
    ctx.lineTo(60, 10);
    ctx.closePath();
    ctx.fill();

    // Window on Left Wall (night sky glow)
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(18, 48);
    ctx.lineTo(42, 37);
    ctx.lineTo(42, 20);
    ctx.lineTo(18, 31);
    ctx.closePath();
    ctx.fill();
    // Stars / city glow in window
    px(24, 34, 1, 1, '#c4b5fd');
    px(31, 28, 1, 1, '#e2e8f0');
    px(37, 31, 1, 1, '#93c5fd');
    px(20, 43, 2, 2, '#f59e0b');
    px(28, 39, 1, 2, '#a78bfa');

    // Wall shelf / frame on Right Wall
    px(72, 25, 10, 12, '#312e4f');
    px(73, 26, 8, 10, '#1e293b');
    px(75, 29, 4, 4, '#4ade80'); // mini plant art

    // Floor Lamp near Sofa
    px(97, 31, 6, 5, '#fbbf24'); // warm shade
    px(98, 32, 4, 3, '#fde68a');
    px(99, 36, 2, 16, '#94a3b8'); // pole
    px(96, 51, 8, 2, '#64748b'); // base
    // Soft lamp glow
    ctx.fillStyle = 'rgba(251, 191, 36, 0.12)';
    ctx.beginPath();
    ctx.arc(100, 36, 16, 0, Math.PI * 2);
    ctx.fill();

    // Rug in center
    ctx.fillStyle = '#2e2b4b';
    ctx.beginPath();
    ctx.moveTo(60, 56);
    ctx.lineTo(84, 67);
    ctx.lineTo(60, 78);
    ctx.lineTo(36, 67);
    ctx.closePath();
    ctx.fill();

    // --- FURNITURE ---
    // 1. Laptop Desk (Left)
    px(16, 54, 24, 5, '#8b6c5c'); // tabletop
    px(16, 59, 3, 10, '#5c4338'); // left leg
    px(37, 59, 3, 10, '#5c4338'); // right leg
    // Laptop
    px(22, 50, 10, 6, '#334155');
    px(23, 51, 8, 4, (tick % 40 < 20) ? '#a78bfa' : '#818cf8'); // glowing screen
    px(20, 56, 13, 2, '#64748b'); // keyboard

    // 2. Sofa (Right)
    px(74, 48, 24, 10, '#d6d3d1'); // backrest
    px(72, 54, 28, 7, '#a8a29e'); // seat
    px(72, 51, 4, 10, '#78716c'); // left arm
    px(96, 51, 4, 10, '#78716c'); // right arm
    // Cushion
    px(78, 52, 6, 4, '#a78bfa');

    // 3. Bed (Front Center-Right)
    px(44, 69, 30, 12, '#6b4f3f'); // frame
    px(46, 67, 26, 10, '#cbd5e1'); // mattress
    px(46, 67, 8, 6, '#e2e8f0'); // pillow
    px(54, 67, 18, 10, '#4f46e5'); // blanket
    px(54, 67, 18, 2, '#818cf8'); // blanket fold
  }

  function drawChibi(x, y) {
    const bob = (!reducedMotion && !hopping && tick % 36 < 18) ? -1 : 0;
    const hopOffset = hopping ? -Math.sin(hopProgress * Math.PI) * 10 : 0;
    const cx = Math.round(x);
    const cy = Math.round(y + bob + hopOffset);

    if (state === 'bed' && !hopping) {
      // Sleeping chibi head on pillow
      px(cx - 8, cy - 6, 10, 9, '#f8d5b8'); // face
      px(cx - 9, cy - 8, 12, 4, '#1e1b4b'); // dark hair
      px(cx - 9, cy - 5, 2, 5, '#1e1b4b');
      // Closed eyes
      px(cx - 6, cy - 2, 2, 1, '#1e1b4b');
      px(cx - 2, cy - 2, 2, 1, '#1e1b4b');
      // Floating Zzz
      const zShift = Math.floor((tick % 60) / 15);
      ctx.fillStyle = '#93c5fd';
      ctx.font = '7px monospace';
      ctx.fillText('z', cx + 2, cy - 8 - zShift);
      if (zShift > 1) ctx.fillText('Z', cx + 7, cy - 13 - zShift);
      return;
    }

    // Shadow
    px(cx - 5, cy + 5, 10, 3, 'rgba(0,0,0,0.3)');

    // Male Chibi Body (dark hoodie/cardigan matching ignatius.dev)
    px(cx - 4, cy - 1, 8, 6, '#334155'); // torso
    px(cx - 2, cy - 1, 4, 5, '#a78bfa'); // inner shirt accent
    // Legs
    px(cx - 3, cy + 5, 2, 2, '#1e293b');
    px(cx + 1, cy + 5, 2, 2, '#1e293b');

    // Head
    px(cx - 5, cy - 10, 10, 9, '#f8d5b8'); // face
    // Hair (short messy male chibi hair)
    px(cx - 6, cy - 12, 12, 4, '#1f1c2e');
    px(cx - 6, cy - 10, 2, 5, '#1f1c2e');
    px(cx + 4, cy - 10, 2, 5, '#1f1c2e');
    px(cx - 2, cy - 13, 3, 2, '#1f1c2e'); // cowlick

    // Eyes (blink occasionally)
    const blink = !reducedMotion && tick % 120 < 6;
    if (!blink) {
      px(cx - 3, cy - 6, 2, 2, '#1e1b4b');
      px(cx + 1, cy - 6, 2, 2, '#1e1b4b');
    } else {
      px(cx - 3, cy - 5, 2, 1, '#1e1b4b');
      px(cx + 1, cy - 5, 2, 1, '#1e1b4b');
    }

    // Activity props
    if (state === 'desk' && !hopping) {
      // Typing arms animation
      const armY = (tick % 16 < 8) ? -1 : 0;
      px(cx - 6, cy + armY, 2, 3, '#f8d5b8');
      px(cx + 4, cy - armY, 2, 3, '#f8d5b8');
    } else if (state === 'sofa' && !hopping) {
      // Holding open book
      px(cx - 5, cy - 1, 10, 5, '#e2e8f0');
      px(cx - 4, cy, 3, 3, '#fbbf24');
      px(cx + 1, cy, 3, 3, '#fde68a');
    }
  }

  function render() {
    drawRoom();
    drawChibi(charX, charY);
  }

  function update() {
    tick++;
    if (!hopping) return;
    hopProgress += 0.06;
    if (hopProgress >= 1) {
      hopProgress = 1;
      hopping = false;
      charX = targetX;
      charY = targetY;
    } else {
      charX = startX + (targetX - startX) * hopProgress;
      charY = startY + (targetY - startY) * hopProgress;
    }
  }

  // Fixed 60 steps per second, so 120Hz screens don't run twice as fast
  const STEP = 1000 / 60;
  let last = 0;

  function loop(now) {
    if (now - last >= STEP - 1) {
      last = now;
      update();
      render();
    }
    requestAnimationFrame(loop);
  }

  render();
  if (!reducedMotion) requestAnimationFrame(loop);
})();
  
