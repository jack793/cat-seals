/*************************************************************************
 * AVATAR GENERATOR — Usa foto reale se impostata in ROSTER, altrimenti SVG tattico
 *************************************************************************/
function renderAgentAvatar(agent, sizeClass = 'w-14 h-14') {
  const morgaAttr = agent.id === 'morga' ? ' data-morga-avatar="1"' : '';
  if (agent.img) {
    return `<img${morgaAttr} src="${agent.img}" alt="${agent.name}" class="${sizeClass} pixel-art rounded-xl object-cover border-2 ${agent.borderClass} bg-slate-900 shrink-0" onerror="this.style.display='none'" />`;
  }
  // Mini badge SVG tattico personalizzato per ogni gatto
  const color = agent.accentHex;
  const furColors = {
    gigio: '#6b7280',
    niko: '#cbd5e1',
    morga: '#c2410c',
    sami: '#92400e',
  };
  const fur = furColors[agent.id] || '#6b7280';
  return `
    <div class="${sizeClass} rounded-xl border-2 ${agent.borderClass} bg-slate-900 flex items-center justify-center relative overflow-hidden shrink-0">
      <svg viewBox="0 0 64 64" class="w-full h-full">
        <rect width="64" height="64" fill="#0f172a"/>
        <!-- Orecchie -->
        <polygon points="14,28 20,10 30,22" fill="${fur}" stroke="#1e293b" stroke-width="1.5"/>
        <polygon points="50,28 44,10 34,22" fill="${fur}" stroke="#1e293b" stroke-width="1.5"/>
        <!-- Testa -->
        <rect x="14" y="20" width="36" height="28" rx="9" fill="${fur}" stroke="#1e293b" stroke-width="1.5"/>
        <!-- Macchie distinctive -->
        ${agent.id === 'niko' ? '<rect x="24" y="24" width="16" height="24" rx="5" fill="#f8fafc"/>' : ''}
        ${agent.id === 'morga' ? '<rect x="14" y="20" width="18" height="20" rx="6" fill="#1e293b" opacity="0.85"/><rect x="26" y="34" width="24" height="14" rx="4" fill="#f8fafc"/>' : ''}
        ${agent.id === 'sami' ? '<rect x="16" y="26" width="32" height="3" fill="#451a03" opacity="0.65"/><rect x="18" y="32" width="28" height="3" fill="#451a03" opacity="0.65"/>' : ''}
        <!-- Visore/Cuffia tattica -->
        <rect x="10" y="24" width="44" height="5" rx="2" fill="${color}" opacity="0.9"/>
        <!-- Occhi -->
        <circle cx="24" cy="34" r="3.2" fill="#0f172a"/>
        <circle cx="40" cy="34" r="3.2" fill="#0f172a"/>
        <circle cx="25" cy="33" r="1" fill="#ecfdf5"/>
        <circle cx="41" cy="33" r="1" fill="#ecfdf5"/>
        <!-- Nasino -->
        <polygon points="29,39 35,39 32,43" fill="#fda4af"/>
        <!-- Giubbotto SWAT -->
        <rect x="10" y="48" width="44" height="16" rx="4" fill="#1e293b" stroke="${color}" stroke-width="2"/>
        <rect x="22" y="53" width="20" height="6" rx="2" fill="${color}" opacity="0.25"/>
      </svg>
    </div>
  `;
}

function renderStatBars(stats) {
  const rows = [
    { k: 'force', label: 'FOR', val: stats.force, color: '#f43f5e' },
    { k: 'speed', label: 'VEL', val: stats.speed, color: '#38bdf8' },
    { k: 'charisma', label: 'SOF', val: stats.charisma, color: '#c084fc' },
    { k: 'wisdom', label: 'SAG', val: stats.wisdom, color: '#34d399' },
  ];
  return `
    <div class="agent-stat-grid">
      ${rows.map(r => `
        <div class="agent-stat-row">
          <span class="agent-stat-label">${r.label}</span>
          <div class="agent-stat-track">
            <div class="agent-stat-fill" style="width:${r.val * 20}%; background:${r.color}"></div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}
