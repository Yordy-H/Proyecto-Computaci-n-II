const armorData = {
  head: {
    title: "HEAD PARTS (CASCO)",
    desc: "PERMITE DESTRUIR BLOQUES DE ROCA CON UN CABEZAZO AL SALTAR.",
    media: "Imagenes/Casco.jpg"
  },
  arm: {
    title: "ARM PARTS (X-BUSTER)",
    desc: "AUMENTA EL PODER DE CARGA DEL DISPARO Y PERMITE CARGAR ARMAS ESPECIALES.",
    media: "Imagenes/X buster.webp"
  },
  body: {
    title: "BODY PARTS (ARMADURA)",
    desc: "REDUCE EL DAÑO RECIBIDO POR LOS ENEMIGOS EN UN 50%.",
    media: "Imagenes/X1_xarmor.webp"
  },
  leg: {
    title: "FOOT PARTS (BOTAS)",
    desc: "HABILITA EL IMPULSO RÁPIDO (DASH) EN TIERRA, ÚTIL PARA REALIZAR SALTOS MÁS LARGOS.",
    media: "Imagenes/Dashing_X.webp"
  }
};

function selectPart(partKey, btnElement) {
  // 1. Marcar el botón seleccionado
  document.querySelectorAll('.part-btn').forEach(btn => btn.classList.remove('active'));
  btnElement.classList.add('active');

  // 2. Resaltar la línea correspondiente
  document.querySelectorAll('.pointer-lines polyline').forEach(line => {
    line.style.stroke = '#facc15';
    line.style.strokeWidth = '0.7';
  });
  const activeLine = document.getElementById(`line-${partKey}`);
  if (activeLine) {
    activeLine.style.stroke = '#ffffff';
    activeLine.style.strokeWidth = '1.1';
  }

  // 3. Actualizar título y descripción en el recuadro superior derecho
  const data = armorData[partKey];
  document.getElementById('part-title').textContent = data.title;
  document.getElementById('part-desc').textContent = data.desc;

  // 4. Actualizar imagen o GIF en el recuadro inferior derecho
  const mediaImg = document.getElementById('part-media');
  
  mediaImg.onerror = function() {
    this.onerror = null;
    this.src = `data:image/svg+xml;utf8,<svg xmlns="http://w3.org" width="300" height="300"><rect width="100%" height="100%" fill="%230e3021"/><text x="50%" y="45%" fill="%23fde047" font-family="monospace" font-size="14" text-anchor="middle">NO SE ENCONTRÓ:</text><text x="50%" y="58%" fill="%2386efac" font-family="monospace" font-size="14" font-weight="bold" text-anchor="middle">${data.media}</text></svg>`;
  };

  mediaImg.src = data.media;
}

// Cargar el casco al iniciar
window.onload = () => {
  selectPart('head', document.querySelector('.btn-head'));
};
