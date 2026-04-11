// ═══════════════════════════════════════════
// ScholarSync — Knowledge Graph Page (D3.js)
// ═══════════════════════════════════════════

import { graphNodes, graphEdges, subjectColors } from '../mock-data.js';
import { getStrengthColor, getStrengthLabel, getSubjectTag, formatRelativeTime, createProgressRing, showToast } from '../utils/helpers.js';

let simulation = null;
let selectedNode = null;
let activeFilters = new Set(Object.keys(subjectColors));

export function render() {
  const subjects = Object.keys(subjectColors);
  const avgStrength = (graphNodes.reduce((s, n) => s + n.strength, 0) / graphNodes.length).toFixed(2);
  const weakCount = graphNodes.filter(n => n.strength < 0.4).length;

  return `
    <div class="page page-enter" id="graph-page">
      <div class="graph-layout">
        <!-- Graph Container -->
        <div class="graph-container" id="graph-container">
          <svg id="graph-svg"></svg>
          
          <!-- Stats overlay -->
          <div class="graph-stats">
            <div class="graph-stat">
              <span style="color:var(--accent-primary);font-weight:700">${graphNodes.length}</span> Nodes
            </div>
            <div class="graph-stat">
              <span style="color:var(--accent-secondary);font-weight:700">${avgStrength}</span> Avg Strength
            </div>
            <div class="graph-stat">
              <span style="color:var(--accent-danger);font-weight:700">${weakCount}</span> Weak
            </div>
          </div>

          <!-- Controls -->
          <div class="graph-controls">
            <button class="btn btn--secondary btn--icon" id="graph-zoom-in" title="Zoom In">+</button>
            <button class="btn btn--secondary btn--icon" id="graph-zoom-out" title="Zoom Out">−</button>
            <button class="btn btn--secondary btn--icon" id="graph-reset" title="Reset View">⟲</button>
          </div>
        </div>

        <!-- Sidebar -->
        <div class="graph-sidebar">
          <!-- Search -->
          <div class="search-box">
            <span class="search-box__icon">🔍</span>
            <input class="search-box__input" type="text" placeholder="Search concepts..." id="graph-search">
          </div>

          <!-- Filters -->
          <div class="card card--compact card--no-hover">
            <h4 style="font-size:var(--fs-sm);font-weight:var(--fw-semibold);margin-bottom:var(--sp-3)">Subject Filters</h4>
            <div class="graph-filters">
              ${subjects.map(s => `
                <button class="graph-filter active" data-subject="${s}" style="border-color:${subjectColors[s].node}40">
                  <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${subjectColors[s].node};margin-right:4px"></span>
                  ${s.split(' ').slice(-1)[0]}
                </button>
              `).join('')}
              <button class="graph-filter" id="show-weak-btn" style="border-color:var(--accent-danger)40">
                ⚠️ Weak Only
              </button>
            </div>
          </div>

          <!-- Node Detail -->
          <div id="node-detail-panel">
            <div class="card card--no-hover">
              <div class="empty-state" style="padding:var(--sp-8) var(--sp-4)">
                <div class="empty-state__icon">🧠</div>
                <div class="empty-state__title" style="font-size:var(--fs-sm)">Select a Node</div>
                <div class="empty-state__desc">Click on a concept in the graph to see details.</div>
              </div>
            </div>
          </div>

          <!-- Weak Concepts -->
          <div class="card card--compact card--no-hover">
            <h4 style="font-size:var(--fs-sm);font-weight:var(--fw-semibold);margin-bottom:var(--sp-3)">⚠️ Review Queue</h4>
            <div style="display:flex;flex-direction:column;gap:var(--sp-2)">
              ${graphNodes.filter(n => n.strength < 0.4).sort((a, b) => a.strength - b.strength).map(node => `
                <div class="weak-concept" data-node-id="${node.id}" style="cursor:pointer">
                  <div style="width:6px;height:6px;border-radius:50%;background:${getStrengthColor(node.strength)};flex-shrink:0"></div>
                  <div class="weak-concept__info">
                    <div class="weak-concept__name" style="font-size:var(--fs-xs)">${node.label}</div>
                  </div>
                  <span style="font-size:var(--fs-xs);font-family:var(--font-mono);color:${getStrengthColor(node.strength)}">${Math.round(node.strength * 100)}%</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function init() {
  // Wait for D3 to be available
  if (typeof d3 === 'undefined') {
    setTimeout(init, 100);
    return;
  }

  initGraph();
  initFilters();
  initSearch();
  
  // Weak concept clicks
  document.querySelectorAll('.weak-concept[data-node-id]').forEach(el => {
    el.addEventListener('click', () => {
      const node = graphNodes.find(n => n.id === el.dataset.nodeId);
      if (node) showNodeDetail(node);
    });
  });
}

function initGraph() {
  const container = document.getElementById('graph-container');
  const svg = d3.select('#graph-svg');
  const width = container.clientWidth;
  const height = container.clientHeight;

  svg.attr('width', width).attr('height', height);

  // Create zoom behavior
  const zoom = d3.zoom()
    .scaleExtent([0.3, 4])
    .on('zoom', (event) => {
      g.attr('transform', event.transform);
    });

  svg.call(zoom);

  const g = svg.append('g');

  // Define gradients for nodes
  const defs = svg.append('defs');
  Object.entries(subjectColors).forEach(([subject, colors]) => {
    const grad = defs.append('radialGradient')
      .attr('id', `node-grad-${subject.replace(/\s/g, '-')}`)
      .attr('cx', '30%').attr('cy', '30%');
    grad.append('stop').attr('offset', '0%').attr('stop-color', colors.node).attr('stop-opacity', 0.9);
    grad.append('stop').attr('offset', '100%').attr('stop-color', colors.node).attr('stop-opacity', 0.5);
  });

  // Glow filter
  const filter = defs.append('filter').attr('id', 'glow');
  filter.append('feGaussianBlur').attr('stdDeviation', '3').attr('result', 'coloredBlur');
  const feMerge = filter.append('feMerge');
  feMerge.append('feMergeNode').attr('in', 'coloredBlur');
  feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

  // Process data
  const nodes = graphNodes.map(n => ({ ...n }));
  const links = graphEdges.map(e => ({ ...e }));

  // Create simulation
  simulation = d3.forceSimulation(nodes)
    .force('link', d3.forceLink(links).id(d => d.id).distance(100))
    .force('charge', d3.forceManyBody().strength(-300))
    .force('center', d3.forceCenter(width / 2, height / 2))
    .force('collision', d3.forceCollide().radius(d => getNodeRadius(d) + 5))
    .force('x', d3.forceX(width / 2).strength(0.05))
    .force('y', d3.forceY(height / 2).strength(0.05));

  // Draw links
  const link = g.append('g')
    .selectAll('line')
    .data(links)
    .join('line')
    .attr('class', 'graph-link')
    .attr('stroke-width', 1.5);

  // Link labels
  const linkLabel = g.append('g')
    .selectAll('text')
    .data(links)
    .join('text')
    .attr('class', 'graph-link-label')
    .text(d => d.label)
    .attr('text-anchor', 'middle');

  // Draw nodes
  const node = g.append('g')
    .selectAll('g')
    .data(nodes)
    .join('g')
    .attr('class', 'graph-node')
    .call(d3.drag()
      .on('start', dragstarted)
      .on('drag', dragged)
      .on('end', dragended));

  // Node circles
  node.append('circle')
    .attr('r', d => getNodeRadius(d))
    .attr('fill', d => subjectColors[d.subject]?.node || '#666')
    .attr('stroke', d => getStrengthColor(d.strength))
    .attr('stroke-width', 2)
    .attr('filter', 'url(#glow)')
    .attr('opacity', 0.85);

  // Inner glow circle
  node.append('circle')
    .attr('r', d => getNodeRadius(d) * 0.6)
    .attr('fill', 'none')
    .attr('stroke', 'white')
    .attr('stroke-width', 0.5)
    .attr('opacity', 0.15);

  // Node labels
  node.append('text')
    .text(d => d.label.length > 14 ? d.label.substring(0, 12) + '…' : d.label)
    .attr('dy', d => getNodeRadius(d) + 16)
    .attr('font-size', '11px')
    .attr('fill', '#667085');

  // Strength indicator
  node.append('text')
    .text(d => Math.round(d.strength * 100) + '%')
    .attr('dy', 4)
    .attr('font-size', '10px')
    .attr('font-weight', '700')
    .attr('fill', 'white')
    .attr('text-anchor', 'middle');

  // Click handler
  node.on('click', (event, d) => {
    event.stopPropagation();
    showNodeDetail(d);
    
    // Highlight selected
    node.selectAll('circle').attr('opacity', n => n.id === d.id ? 1 : 0.4);
    link.attr('stroke-opacity', l => (l.source.id === d.id || l.target.id === d.id) ? 0.8 : 0.1);
    linkLabel.attr('opacity', l => (l.source.id === d.id || l.target.id === d.id) ? 1 : 0);
  });

  // Click on background to reset
  svg.on('click', () => {
    node.selectAll('circle').attr('opacity', 0.85);
    link.attr('stroke-opacity', 0.5);
    linkLabel.attr('opacity', 1);
  });

  // Hover effects
  node.on('mouseenter', (event, d) => {
    d3.select(event.currentTarget).select('circle').attr('opacity', 1);
  }).on('mouseleave', (event, d) => {
    if (selectedNode?.id !== d.id) {
      d3.select(event.currentTarget).select('circle').attr('opacity', 0.85);
    }
  });

  // Tick
  simulation.on('tick', () => {
    link
      .attr('x1', d => d.source.x)
      .attr('y1', d => d.source.y)
      .attr('x2', d => d.target.x)
      .attr('y2', d => d.target.y);

    linkLabel
      .attr('x', d => (d.source.x + d.target.x) / 2)
      .attr('y', d => (d.source.y + d.target.y) / 2);

    node.attr('transform', d => `translate(${d.x},${d.y})`);
  });

  // Zoom controls
  document.getElementById('graph-zoom-in')?.addEventListener('click', () => {
    svg.transition().call(zoom.scaleBy, 1.3);
  });
  document.getElementById('graph-zoom-out')?.addEventListener('click', () => {
    svg.transition().call(zoom.scaleBy, 0.7);
  });
  document.getElementById('graph-reset')?.addEventListener('click', () => {
    svg.transition().call(zoom.transform, d3.zoomIdentity);
  });

  function dragstarted(event, d) {
    if (!event.active) simulation.alphaTarget(0.3).restart();
    d.fx = d.x;
    d.fy = d.y;
  }

  function dragged(event, d) {
    d.fx = event.x;
    d.fy = event.y;
  }

  function dragended(event, d) {
    if (!event.active) simulation.alphaTarget(0);
    d.fx = null;
    d.fy = null;
  }
}

function getNodeRadius(node) {
  return 14 + node.strength * 20; // 14-34px based on strength
}

function showNodeDetail(node) {
  selectedNode = node;
  const relatedEdges = graphEdges.filter(e => e.source === node.id || e.target === node.id ||
    e.source?.id === node.id || e.target?.id === node.id);
  
  const relatedNodes = relatedEdges.map(e => {
    const otherId = (e.source === node.id || e.source?.id === node.id)
      ? (e.target?.id || e.target)
      : (e.source?.id || e.source);
    return { edge: e, node: graphNodes.find(n => n.id === otherId) };
  }).filter(r => r.node);

  document.getElementById('node-detail-panel').innerHTML = `
    <div class="card card--accent card--no-hover node-detail">
      <div style="display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:var(--sp-3)">
        <div>
          <h3 style="font-size:var(--fs-md);margin-bottom:var(--sp-2)">${node.label}</h3>
          ${getSubjectTag(node.subject)}
        </div>
        <div style="text-align:right">
          ${createProgressRing(56, 4, node.strength, getStrengthColor(node.strength))}
        </div>
      </div>

      <p style="font-size:var(--fs-sm);color:var(--text-secondary);line-height:var(--lh-relaxed);margin-bottom:var(--sp-4)">
        ${node.definition}
      </p>

      <div class="node-detail__strength">
        <div style="flex:1">
          <div style="display:flex;justify-content:space-between;margin-bottom:var(--sp-1)">
            <span style="font-size:var(--fs-xs);color:var(--text-tertiary)">Strength</span>
            <span style="font-size:var(--fs-xs);font-weight:600;color:${getStrengthColor(node.strength)}">${getStrengthLabel(node.strength)}</span>
          </div>
          <div class="progress-bar">
            <div class="progress-bar__fill" style="width:${node.strength * 100}%;background:${getStrengthColor(node.strength)}"></div>
          </div>
        </div>
      </div>

      <div style="font-size:var(--fs-xs);color:var(--text-tertiary);margin-bottom:var(--sp-4)">
        Last reviewed: ${formatRelativeTime(node.last_reviewed)}
      </div>

      <div class="node-detail__actions" style="margin-bottom:var(--sp-4)">
        <button class="btn btn--primary btn--sm" onclick="window.ScholarSync?.toast('Review Started', 'Reviewing ${node.label}...', 'info')">📖 Review Now</button>
        <button class="btn btn--secondary btn--sm">📝 Quiz Me</button>
      </div>

      ${relatedNodes.length > 0 ? `
        <div class="divider"></div>
        <h4 style="font-size:var(--fs-xs);color:var(--text-tertiary);text-transform:uppercase;letter-spacing:var(--ls-wider);margin-bottom:var(--sp-3)">Related Concepts (${relatedNodes.length})</h4>
        <div style="display:flex;flex-direction:column;gap:var(--sp-2)">
          ${relatedNodes.map(r => `
            <div style="display:flex;align-items:center;gap:var(--sp-2);font-size:var(--fs-xs)">
              <span style="width:6px;height:6px;border-radius:50%;background:${subjectColors[r.node.subject]?.node || '#666'};flex-shrink:0"></span>
              <span style="flex:1;color:var(--text-secondary)">${r.node.label}</span>
              <span style="color:var(--text-tertiary);font-style:italic">${r.edge.label}</span>
            </div>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `;
}

function initFilters() {
  document.querySelectorAll('.graph-filter[data-subject]').forEach(btn => {
    btn.addEventListener('click', () => {
      const subject = btn.dataset.subject;
      btn.classList.toggle('active');
      if (activeFilters.has(subject)) {
        activeFilters.delete(subject);
      } else {
        activeFilters.add(subject);
      }
      updateGraphVisibility();
    });
  });

  document.getElementById('show-weak-btn')?.addEventListener('click', function() {
    this.classList.toggle('active');
    updateGraphVisibility();
  });
}

function updateGraphVisibility() {
  const showWeakOnly = document.getElementById('show-weak-btn')?.classList.contains('active');
  
  d3.selectAll('.graph-node').attr('opacity', d => {
    const subjectVisible = activeFilters.has(d.subject);
    const strengthVisible = !showWeakOnly || d.strength < 0.4;
    return (subjectVisible && strengthVisible) ? 1 : 0.08;
  });

  d3.selectAll('.graph-link').attr('opacity', d => {
    const sourceNode = typeof d.source === 'object' ? d.source : graphNodes.find(n => n.id === d.source);
    const targetNode = typeof d.target === 'object' ? d.target : graphNodes.find(n => n.id === d.target);
    if (!sourceNode || !targetNode) return 0.1;
    const sVisible = activeFilters.has(sourceNode.subject) && (!showWeakOnly || sourceNode.strength < 0.4);
    const tVisible = activeFilters.has(targetNode.subject) && (!showWeakOnly || targetNode.strength < 0.4);
    return (sVisible && tVisible) ? 0.5 : 0.05;
  });
}

function initSearch() {
  const searchInput = document.getElementById('graph-search');
  searchInput?.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    if (!query) {
      d3.selectAll('.graph-node').attr('opacity', 1);
      d3.selectAll('.graph-link').attr('stroke-opacity', 0.5);
      return;
    }
    
    d3.selectAll('.graph-node').attr('opacity', d => 
      d.label.toLowerCase().includes(query) ? 1 : 0.1
    );
    d3.selectAll('.graph-link').attr('stroke-opacity', 0.1);
  });
}
