document.addEventListener('DOMContentLoaded', () => {
  const viewport = document.getElementById('viewport');
  const track = document.getElementById('readingTrack');
  const cursor = document.getElementById('touchCursor');
  const scrollPill = document.getElementById('scrollIndicator');
  const butterflyPlate = document.getElementById('butterflyPlate');

  // -------------------------------------------------------------
  // 1. TACTILE HAPTIC FEEDBACK
  // -------------------------------------------------------------
  const triggerHaptic = (pattern = 8) => {
    if ('vibrate' in navigator) {
      try { navigator.vibrate(pattern); } catch (e) {}
    }
  };

  // -------------------------------------------------------------
  // 2. TOKENIZE PARAGRAPHS INTO SEQUENTIAL 1D CHAINS
  // -------------------------------------------------------------
  const textContainers = Array.from(document.querySelectorAll('[data-particle-text]'));
  const chains = [];

  textContainers.forEach((container) => {
    const raw = container.textContent.trim();
    const tokens = raw.split(/\s+/);
    container.innerHTML = '';

    const beads = [];
    tokens.forEach((word, idx) => {
      const span = document.createElement('span');
      span.className = 'word-bead';
      span.textContent = word;
      span.style.display = 'inline-block';
      span.style.willChange = 'transform';
      container.appendChild(span);

      if (idx < tokens.length - 1) {
        container.appendChild(document.createTextNode(' '));
      }

      beads.push({
        el: span,
        width: 0,
        homeX: 0,
        homeY: 0,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0
      });
    });

    chains.push({
      container,
      beads,
      leftBound: 0,
      rightBound: 330,
      topBound: 0,
      spaceWidth: 4.2
    });
  });

  // -------------------------------------------------------------
  // 3. CACHE RESTING EDITORIAL COORDINATES
  // -------------------------------------------------------------
  const getScale = () => {
    const rect = viewport.getBoundingClientRect();
    return rect.height / 852;
  };

  function measureChains() {
    const scale = getScale();
    const trackRect = track.getBoundingClientRect();

    chains.forEach((chain) => {
      const cRect = chain.container.getBoundingClientRect();
      chain.leftBound = (cRect.left - trackRect.left) / scale;
      chain.rightBound = (cRect.right - trackRect.left) / scale;
      chain.topBound = (cRect.top - trackRect.top + track.scrollTop) / scale;

      chain.beads.forEach((b) => {
        b.el.style.transform = 'translate3d(0px, 0px, 0px)';
        const r = b.el.getBoundingClientRect();
        b.width = r.width / scale;
        b.homeX = (r.left - trackRect.left) / scale;
        b.homeY = (r.top - trackRect.top + track.scrollTop) / scale;
      });

      if (chain.beads.length >= 2 && Math.abs(chain.beads[1].homeY - chain.beads[0].homeY) < 4) {
        chain.spaceWidth = Math.max(
          3,
          chain.beads[1].homeX - (chain.beads[0].homeX + chain.beads[0].width)
        );
      }
    });
  }

  document.fonts.ready.then(() => setTimeout(measureChains, 60));
  window.addEventListener('resize', measureChains);

  // -------------------------------------------------------------
  // 4. POINTER & TOUCH TRACKING
  // -------------------------------------------------------------
  const pointer = {
    active: false,
    x: 0,
    y: 0,
    startX: 0,
    startY: 0,
    lastWrapCount: 0
  };

  function updatePointer(e) {
    const scale = getScale();
    const vpRect = viewport.getBoundingClientRect();
    const trackRect = track.getBoundingClientRect();

    if (cursor) {
      cursor.style.left = `${(e.clientX - vpRect.left) / scale}px`;
      cursor.style.top = `${(e.clientY - vpRect.top) / scale}px`;
    }

    pointer.x = (e.clientX - trackRect.left) / scale;
    pointer.y = (e.clientY - trackRect.top + track.scrollTop) / scale;
  }

  viewport.addEventListener('pointerenter', () => cursor?.classList.add('active'));
  viewport.addEventListener('pointerleave', () => {
    cursor?.classList.remove('active');
    releasePointer();
  });

  viewport.addEventListener('pointerdown', (e) => {
    pointer.active = true;
    updatePointer(e);
    pointer.startX = pointer.x;
    pointer.startY = pointer.y;
    pointer.lastWrapCount = 0;

    cursor?.classList.add('active');
    triggerHaptic(10);
  });

  window.addEventListener('pointermove', updatePointer);

  function releasePointer() {
    if (pointer.active) triggerHaptic(6);
    pointer.active = false;
  }

  window.addEventListener('pointerup', releasePointer);
  window.addEventListener('pointercancel', releasePointer);

  // Whisper-Light Scroll Indicator
  let scrollTimer;
  track.addEventListener('scroll', () => {
    if (!scrollPill) return;
    const maxScroll = track.scrollHeight - track.clientHeight;
    if (maxScroll <= 0) return;

    const available = 852 - 108 - 70 - 28;
    const progress = track.scrollTop / maxScroll;
    scrollPill.style.transform = `translateY(${(progress * available).toFixed(1)}px)`;
    scrollPill.classList.add('active');

    clearTimeout(scrollTimer);
    scrollTimer = setTimeout(() => scrollPill.classList.remove('active'), 400);
  });

  // -------------------------------------------------------------
  // 5. NEGATIVE SPACE SOLVER (EXCLUSION POCKET + C-CURVE REFLOW)
  // -------------------------------------------------------------
  const LINE_HEIGHT = 22;
  const POCKET_SPAN_Y = 78;     // Vertical influence of the negative-space pocket
  const STIFFNESS = 0.16;       // Critically damped spring stiffness
  const DAMPING = 0.78;         // Smooth decay, zero jitter

  let bX = 0, bY = 0, bVX = 0, bVY = 0;

  function tick() {
    const swipeDX = pointer.active ? pointer.x - pointer.startX : 0;
    const swipeDY = pointer.active ? pointer.y - pointer.startY : 0;
    const isHorizontalSwipe =
      pointer.active && Math.abs(swipeDX) > Math.abs(swipeDY) * 0.9 && Math.abs(swipeDX) > 10;

    let wrapCount = 0;

    for (let c = 0; c < chains.length; c++) {
      const chain = chains[c];
      const leftEdge = chain.leftBound;
      const rightEdge = chain.rightBound;

      let cursorX = leftEdge;
      let cursorY = chain.topBound;

      for (let i = 0; i < chain.beads.length; i++) {
        const b = chain.beads[i];
        let targetX = b.homeX;
        let targetY = b.homeY;

        if (pointer.active) {
          const lineCenterY = cursorY + LINE_HEIGHT * 0.5;
          const absDistY = Math.abs(lineCenterY - pointer.y);

          if (absDistY < POCKET_SPAN_Y) {
            const norm = absDistY / POCKET_SPAN_Y;
            const curve = Math.cos(norm * (Math.PI / 2));
            const smooth = curve * curve;

            if (isHorizontalSwipe) {
              // Mode A: Single C-curve pocket pushed from left or right
              const depth = Math.min(165, Math.abs(swipeDX) * 1.1) * smooth;

              if (swipeDX > 0) {
                const pocketWall = leftEdge + depth;
                if (cursorX < pocketWall) cursorX = pocketWall;
              } else {
                const pocketWall = rightEdge - depth;
                if (cursorX + b.width > pocketWall && cursorX > leftEdge + 10) {
                  cursorX = leftEdge;
                  cursorY += LINE_HEIGHT;
                  wrapCount++;
                }
              }
            } else {
              // Mode B: Clean vertical exclusion pocket directly under finger
              const radius = 36 * smooth;
              const gapLeft = pointer.x - radius;
              const gapRight = pointer.x + radius;

              if (cursorX + b.width > gapLeft && cursorX < gapRight) {
                cursorX = gapRight;
              }
            }
          }

          // Wrap cleanly at the 330px right margin (no overlapping, no spilling)
          if (cursorX + b.width > rightEdge + 1 && cursorX > leftEdge + 4) {
            cursorX = leftEdge;
            cursorY += LINE_HEIGHT;
            wrapCount++;
          }

          targetX = cursorX;
          targetY = cursorY;
          cursorX += b.width + chain.spaceWidth;
        }

        const goalX = targetX - b.homeX;
        const goalY = targetY - b.homeY;

        b.vx = (b.vx + (goalX - b.x) * STIFFNESS) * DAMPING;
        b.vy = (b.vy + (goalY - b.y) * STIFFNESS) * DAMPING;
        b.x += b.vx;
        b.y += b.vy;

        if (
          !pointer.active &&
          Math.abs(b.x) < 0.04 &&
          Math.abs(b.y) < 0.04 &&
          Math.abs(b.vx) < 0.04 &&
          Math.abs(b.vy) < 0.04
        ) {
          b.x = 0;
          b.y = 0;
          b.vx = 0;
          b.vy = 0;
        }

        b.el.style.transform = `translate3d(${b.x.toFixed(2)}px, ${b.y.toFixed(2)}px, 0)`;
      }
    }

    if (pointer.active && wrapCount !== pointer.lastWrapCount) {
      triggerHaptic(5);
      pointer.lastWrapCount = wrapCount;
    }

    // Butterfly plate subtle mass yield
    if (butterflyPlate) {
      const scale = getScale();
      const trackRect = track.getBoundingClientRect();
      const r = butterflyPlate.getBoundingClientRect();
      const cx = (r.left - trackRect.left + r.width / 2) / scale - bX;
      const cy = (r.top - trackRect.top + r.height / 2 + track.scrollTop) / scale - bY;
      const dx = cx - pointer.x;
      const dy = cy - pointer.y;
      const dist = Math.hypot(dx, dy);

      let tx = 0, ty = 0;
      if (pointer.active && dist < 115) {
        const push = (1 - dist / 115) * 10;
        const ang = Math.atan2(dy, dx);
        tx = Math.cos(ang) * push;
        ty = Math.sin(ang) * push;
      }

      bVX = (bVX + (tx - bX) * 0.14) * 0.78;
      bVY = (bVY + (ty - bY) * 0.14) * 0.78;
      bX += bVX;
      bY += bVY;

      const pressed = pointer.active && dist < 95;
      butterflyPlate.style.transform = `translate3d(${bX.toFixed(2)}px, ${bY.toFixed(2)}px, 0) scale(${pressed ? 0.98 : 1})`;
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
});