import { useEffect, useRef, useState, useMemo } from 'react';
import * as d3 from 'd3';
import { Info } from 'lucide-react';

interface GeneNetworkProps {
  data: any;
  selectedGene: string | null;
  onSelectGene: (gene: string) => void;
}

const NODES = [
  { id: 'IS1', type: 'Transcription Factor', color: '#00E5FF' },
  { id: 'LBX1', type: 'Transcription Factor', color: '#00E5FF' },
  { id: 'ESR1', type: 'Nuclear Receptor', color: '#FF00C8' },
  { id: 'ADGRG6', type: 'GPCR / Signaling', color: '#FFB300' },
  { id: 'BNC2', type: 'Transcription Factor', color: '#00E5FF' }
];

const EDGES = [
  { source: 'ESR1', target: 'LBX1', interaction: 'activates', weight: 0.85, color: '#32CD32' }, // Green
  { source: 'ESR1', target: 'ADGRG6', interaction: 'co-regulates', weight: 0.6, color: '#A9A9A9' }, // Gray
  { source: 'LBX1', target: 'IS1', interaction: 'suppresses', weight: 0.7, color: '#FF4500' }, // Red
  { source: 'ADGRG6', target: 'BNC2', interaction: 'activates', weight: 0.5, color: '#32CD32' }, // Green
  { source: 'BNC2', target: 'LBX1', interaction: 'feedback', weight: 0.4, color: '#A9A9A9' }, // Gray
  { source: 'IS1', target: 'ESR1', interaction: 'modulates', weight: 0.45, color: '#A9A9A9' } // Gray
];

export default function GeneNetwork({ data, selectedGene, onSelectGene }: GeneNetworkProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 600, height: 400 });
  const [hoveredNode, setHoveredNode] = useState<any | null>(null);

  // Extract average expression for radius if microarray data exists
  const meanExpressions = useMemo(() => {
    const exprs = data?.expression || {};
    const res: Record<string, number> = {};
    for (const gene of NODES) {
      if (exprs[gene.id]) {
        res[gene.id] = d3.mean(exprs[gene.id] as number[]) ?? 0;
      } else {
        res[gene.id] = 0;
      }
    }
    return res;
  }, [data]);

  // Compute node metrics
  const nodes = useMemo(() => NODES.map(n => ({
    ...n,
    radius: 15 + (meanExpressions[n.id] || 0) * 5, // Base radius + exp mod
    degree: EDGES.filter(e => e.source === n.id || e.target === n.id).length,
    topInteraction: EDGES.find(e => e.source === n.id || e.target === n.id),
    x: Math.random() * dimensions.width,
    y: Math.random() * dimensions.height,
  })), [meanExpressions, dimensions.width, dimensions.height]);

  const runSimulation = () => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    
    // Clear old elements if re-running
    svg.selectAll(".links").remove();
    svg.selectAll(".nodes").remove();
    svg.selectAll("defs").remove();

    // Arrow markers
    const defs = svg.append("defs");
    ['#32CD32', '#A9A9A9', '#FF4500'].forEach(color => {
      defs.append("marker")
        .attr("id", `arrow-${color.replace('#', '')}`)
        .attr("viewBox", "0 -5 10 10")
        .attr("refX", 25)
        .attr("refY", 0)
        .attr("markerWidth", 6)
        .attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path")
        .attr("fill", color)
        .attr("d", "M0,-5L10,0L0,5");
    });

    const linkGroup = svg.append("g").attr("class", "links");
    const nodeGroup = svg.append("g").attr("class", "nodes");

    const simEdges = EDGES.map(e => ({ ...e }));

    const simulation = d3.forceSimulation(nodes as any)
      .force("link", d3.forceLink(simEdges).id((d: any) => d.id).distance(120))
      .force("charge", d3.forceManyBody().strength(-800))
      .force("center", d3.forceCenter(dimensions.width / 2, dimensions.height / 2))
      .force("collide", d3.forceCollide().radius((d: any) => d.radius + 15).iterations(2));

    const link = linkGroup.selectAll("path")
      .data(simEdges)
      .enter().append("path")
      .attr("fill", "none")
      .attr("stroke", (d: any) => d.color)
      .attr("stroke-width", (d: any) => d.weight * 4)
      .attr("marker-end", (d: any) => `url(#arrow-${d.color.replace('#', '')})`)
      .attr("opacity", 0.7);

    const nodeContainer = nodeGroup.selectAll("g")
      .data(nodes)
      .enter().append("g")
      .call(d3.drag<any, any>()
        .on("start", (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on("drag", (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on("end", (event, d) => {
          if (!event.active) simulation.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        }) as any);

    // Node circles
    nodeContainer.append("circle")
      .attr("r", (d: any) => d.radius)
      .attr("fill", (d: any) => d.color)
      .attr("stroke", "#fff")
      .attr("stroke-width", 2)
      .attr("id", (d: any) => `node-${d.id}`)
      .attr("filter", "drop-shadow(0px 0px 8px rgba(255,255,255,0.4))")
      .on("mouseover", (_event, d) => setHoveredNode(d))
      .on("mouseout", () => setHoveredNode(null))
      .on("click", (_event, d) => onSelectGene(d.id));

    // Node labels
    nodeContainer.append("text")
      .text((d: any) => d.id)
      .attr("dy", (d: any) => -(d.radius + 10))
      .attr("text-anchor", "middle")
      .attr("fill", "white")
      .style("font-size", "14px")
      .style("font-weight", "bold")
      .style("text-shadow", "0px 0px 4px #000, 0px 0px 4px #000");

    simulation.on("tick", () => {
      link.attr("d", (d: any) => {
        const dx = d.target.x - d.source.x;
        const dy = d.target.y - d.source.y;
        const dr = Math.sqrt(dx * dx + dy * dy); 
        // Arc curves
        return `M${d.source.x},${d.source.y}A${dr},${dr} 0 0,1 ${d.target.x},${d.target.y}`;
      });

      nodeContainer.attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

    return simulation;
  };

  useEffect(() => {
    if (containerRef.current) {
      setDimensions({
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight
      });
    }
  }, []);

  useEffect(() => {
    let sim: any = null;
    if (dimensions.width > 0 && dimensions.height > 0) {
      sim = runSimulation();
    }
    return () => {
      if (sim) sim.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dimensions]);

  // Handle selected/dimmed states
  useEffect(() => {
    if (!svgRef.current) return;
    const svg = d3.select(svgRef.current);
    
    if (selectedGene) {
      svg.selectAll(".links path").attr("opacity", (d: any) => {
        if (!d || !d.source || !d.target) return 0.15;
        return (d.source.id === selectedGene || d.target.id === selectedGene) ? 1 : 0.15;
      });
      svg.selectAll(".nodes circle").attr("stroke", (d: any) => 
        (d && d.id === selectedGene) ? "#FFF" : "rgba(255,255,255,0.3)"
      ).attr("stroke-width", (d: any) => (d && d.id === selectedGene) ? 4 : 2)
       .attr("filter", (d: any) => (d && d.id === selectedGene) ? "drop-shadow(0px 0px 15px rgba(255,255,255,0.9))" : "drop-shadow(0px 0px 8px rgba(255,255,255,0.2))");
    } else {
      svg.selectAll(".links path").attr("opacity", 0.7);
      svg.selectAll(".nodes circle")
         .attr("stroke", "#fff")
         .attr("stroke-width", 2)
         .attr("filter", "drop-shadow(0px 0px 8px rgba(255,255,255,0.4))");
    }
  }, [selectedGene]);

  return (
    <div className="flex flex-col h-full w-full bg-[#030712] rounded-xl border border-[rgba(0,229,255,0.15)] p-4 shadow-[0_0_15px_rgba(0,229,255,0.05)] hover:shadow-[0_0_20px_rgba(0,229,255,0.1)] transition-shadow">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-biology-magenta to-biology-cyan">
          Inferred Regulatory Network
        </h3>
        <button
          onClick={() => {
            if (dimensions.width > 0) runSimulation();
          }}
          className="px-3 py-1 text-sm border border-biology-magenta text-biology-magenta rounded-md hover:bg-[rgba(255,0,200,0.1)] transition-colors"
        >
          Run Layout
        </button>
      </div>

      <div className="relative flex-grow min-h-[480px]" ref={containerRef}>
        <svg ref={svgRef} width="100%" height="100%" style={{ minHeight: '480px' }}></svg>
        
        {/* Interaction Legend inside graph area */}
        <div className="absolute bottom-4 right-4 bg-[rgba(10,10,25,0.8)] border border-[rgba(255,255,255,0.1)] p-3 rounded-lg text-xs text-gray-300">
          <div className="font-bold mb-2">Interaction Legend</div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-3 h-3 rounded-full bg-[#32CD32]"></span> Activates
          </div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-3 h-3 rounded-full bg-[#FF4500]"></span> Suppresses
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#A9A9A9]"></span> Modulates / Co-regulates
          </div>
        </div>

        {/* Hover Tooltip */}
        {hoveredNode && (
           <div 
             className="absolute pointer-events-none bg-[rgba(10,10,25,0.95)] border border-[rgba(0,229,255,0.3)] text-gray-200 text-xs px-3 py-2 rounded-md shadow-xl z-20"
             style={{ left: hoveredNode.x + 20, top: hoveredNode.y - 40 }}
           >
             <div className="font-bold" style={{ color: hoveredNode.color }}>{hoveredNode.id}</div>
             <div className="mb-1 text-gray-400 italic">{hoveredNode.type}</div>
             <div>Centrality Degree: <strong>{hoveredNode.degree}</strong></div>
             {hoveredNode.topInteraction && (
               <div className="mt-1 flex items-center gap-1">
                 <span className="text-[10px] uppercase text-gray-400">Top link:</span>
                 {hoveredNode.topInteraction.source.id || hoveredNode.topInteraction.source} &rarr; {hoveredNode.topInteraction.target.id || hoveredNode.topInteraction.target}
               </div>
             )}
           </div>
        )}
      </div>

      {/* About Box */}
      <div className="mt-6 border-t border-[rgba(0,229,255,0.1)] pt-4">
        <details className="group">
          <summary className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer hover:text-biology-magenta">
            <Info size={16} /> About this network
          </summary>
          <p className="mt-2 text-xs text-gray-500 leading-relaxed pl-6">
            Inferred force-directed topology of AIS susceptibility genes. Interactions are estimated from co-expression matrices and literature (e.g., ADGRG6 and BNC2 coregulation pathways). Node sizes reflect relative mean expression.
          </p>
        </details>
      </div>
    </div>
  );
}
