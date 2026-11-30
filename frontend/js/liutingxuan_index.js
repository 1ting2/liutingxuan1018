/**
 * 姓名：刘庭轩 | 学号：24001011018 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页 canvas 背景动画（粒子漂浮 + 近邻连线 + 鼠标吸附）
 */
(function () {
  const liu_canvas = document.getElementById('liu_canvas');
  if (!liu_canvas) return;

  const liu_ctx = liu_canvas.getContext('2d');
  const liu_dpr = Math.min(window.devicePixelRatio || 1, 2);
  const liu_particles = [];
  const liu_pointer = { x: -9999, y: -9999 };
  const liu_max_link_distance = 130;
  const liu_pointer_distance = 170;

  let liu_width = 0;
  let liu_height = 0;
  let liu_animation_id = 0;

  function liu_resize() {
    liu_width = window.innerWidth;
    liu_height = window.innerHeight;
    liu_canvas.width = Math.floor(liu_width * liu_dpr);
    liu_canvas.height = Math.floor(liu_height * liu_dpr);
    liu_canvas.style.width = liu_width + 'px';
    liu_canvas.style.height = liu_height + 'px';
    liu_ctx.setTransform(liu_dpr, 0, 0, liu_dpr, 0, 0);
    liu_createParticles();
  }

  function liu_createParticles() {
    const liu_density = Math.floor((liu_width * liu_height) / 16000);
    const liu_count = Math.max(46, Math.min(liu_density, 120));

    liu_particles.length = 0;
    for (let liu_i = 0; liu_i < liu_count; liu_i++) {
      liu_particles.push({
        liu_x: Math.random() * liu_width,
        liu_y: Math.random() * liu_height,
        liu_vx: (Math.random() - 0.5) * 0.42,
        liu_vy: (Math.random() - 0.5) * 0.42,
        liu_radius: Math.random() * 1.8 + 0.7,
        liu_hue: Math.random() > 0.5 ? 195 : 255
      });
    }
  }

  function liu_drawParticle(liu_particle) {
    liu_ctx.beginPath();
    liu_ctx.arc(liu_particle.liu_x, liu_particle.liu_y, liu_particle.liu_radius, 0, Math.PI * 2);
    liu_ctx.fillStyle = 'hsla(' + liu_particle.liu_hue + ', 90%, 72%, 0.85)';
    liu_ctx.fill();
  }

  function liu_drawLinks() {
    for (let liu_i = 0; liu_i < liu_particles.length; liu_i++) {
      const liu_a = liu_particles[liu_i];

      for (let liu_j = liu_i + 1; liu_j < liu_particles.length; liu_j++) {
        const liu_b = liu_particles[liu_j];
        const liu_dx = liu_a.liu_x - liu_b.liu_x;
        const liu_dy = liu_a.liu_y - liu_b.liu_y;
        const liu_distance = Math.hypot(liu_dx, liu_dy);

        if (liu_distance < liu_max_link_distance) {
          const liu_alpha = (1 - liu_distance / liu_max_link_distance) * 0.32;
          liu_ctx.beginPath();
          liu_ctx.moveTo(liu_a.liu_x, liu_a.liu_y);
          liu_ctx.lineTo(liu_b.liu_x, liu_b.liu_y);
          liu_ctx.strokeStyle = 'rgba(120, 190, 255, ' + liu_alpha.toFixed(3) + ')';
          liu_ctx.lineWidth = 1;
          liu_ctx.stroke();
        }
      }

      const liu_pdx = liu_a.liu_x - liu_pointer.x;
      const liu_pdy = liu_a.liu_y - liu_pointer.y;
      const liu_pointer_distance_now = Math.hypot(liu_pdx, liu_pdy);

      if (liu_pointer_distance_now < liu_pointer_distance) {
        const liu_pointer_alpha = (1 - liu_pointer_distance_now / liu_pointer_distance) * 0.5;
        liu_ctx.beginPath();
        liu_ctx.moveTo(liu_a.liu_x, liu_a.liu_y);
        liu_ctx.lineTo(liu_pointer.x, liu_pointer.y);
        liu_ctx.strokeStyle = 'rgba(76, 201, 240, ' + liu_pointer_alpha.toFixed(3) + ')';
        liu_ctx.lineWidth = 1;
        liu_ctx.stroke();
      }
    }
  }

  function liu_updateParticles() {
    for (const liu_particle of liu_particles) {
      liu_particle.liu_x += liu_particle.liu_vx;
      liu_particle.liu_y += liu_particle.liu_vy;

      if (liu_particle.liu_x < 0 || liu_particle.liu_x > liu_width) {
        liu_particle.liu_vx *= -1;
        liu_particle.liu_x = Math.max(0, Math.min(liu_width, liu_particle.liu_x));
      }

      if (liu_particle.liu_y < 0 || liu_particle.liu_y > liu_height) {
        liu_particle.liu_vy *= -1;
        liu_particle.liu_y = Math.max(0, Math.min(liu_height, liu_particle.liu_y));
      }
    }
  }

  function liu_render() {
    liu_ctx.clearRect(0, 0, liu_width, liu_height);
    liu_updateParticles();
    liu_drawLinks();
    for (const liu_particle of liu_particles) {
      liu_drawParticle(liu_particle);
    }
    liu_animation_id = window.requestAnimationFrame(liu_render);
  }

  window.addEventListener('resize', liu_resize);

  window.addEventListener('pointermove', (liu_event) => {
    liu_pointer.x = liu_event.clientX;
    liu_pointer.y = liu_event.clientY;
  });

  window.addEventListener('pointerleave', () => {
    liu_pointer.x = -9999;
    liu_pointer.y = -9999;
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      window.cancelAnimationFrame(liu_animation_id);
    } else {
      liu_animation_id = window.requestAnimationFrame(liu_render);
    }
  });

  liu_resize();
  liu_render();
})();