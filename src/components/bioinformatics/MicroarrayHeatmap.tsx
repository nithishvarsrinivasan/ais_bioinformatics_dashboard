import React, { useState, useMemo } from 'react';
import * as d3 from 'd3';
import { motion } from 'framer-motion';
import { Info } from 'lucide-react';

interface MicroarrayHeatmapProps {
  data: any;
  selectedGene: string | null;
  onSelectGene: (gene: string) => void;
}

export default function MicroarrayHeatmap({ data, selectedGene, onSelectGene }: MicroarrayHeatmapProps) {
  const [scaleMode, setScaleMode] = useState<'log2FC' | 'Z-score'>('log2FC');

  const samples = data?.samples || [];
  const expression = data?.expression || {};
  const genes = Object.keys(expression);

  // Derive Min/Max values based on scale mode
  const { normalizedData, colorScale } = useMemo(() => {
    let result: Record<string, number[]> = {};
    let scale;

    if (scaleMode === 'log2FC') {
      result = expression;
      scale = d3.scaleLinear<string>()
        .domain([-3.5, 0, 3.5])
        .range(["#00008B", "#FFFFFF", "#8B0000"]) // Deep blue to White to Deep red
        .clamp(true);
    } else {
      // Calculate Z-scores
      for (const gene of genes) {
        const values = expression[gene];
        const mean = d3.mean(values) ?? 0;
        const stdDev = d3.deviation(values) ?? 1;
        result[gene] = values.map((v: number) => (v - mean) / (stdDev || 1));
      }
      scale = d3.scaleLinear<string>()
        .domain([-2, 0, 2])
        .range(["#00008B", "#FFFFFF", "#8B0000"]) // Using same color ramp but tighter domain
        .clamp(true);
    }

    return { normalizedData: result, colorScale: scale };
  }, [expression, scaleMode, genes]);

  const [hoveredCell, setHoveredCell] = useState<{ gene: string, sample: string, value: number, index: number } | null>(null);

  if (!genes.length) return null;

  return (
    <div className="flex flex-col h-full w-full bg-[#030712] rounded-xl border border-[rgba(0,229,255,0.15)] p-4 shadow-[0_0_15px_rgba(0,229,255,0.05)] hover:shadow-[0_0_20px_rgba(0,229,255,0.1)] transition-shadow">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-biology-cyan to-biology-blue">
          Expression Heatmap
        </h3>
        <button
          onClick={() => setScaleMode(prev => prev === 'log2FC' ? 'Z-score' : 'log2FC')}
          className="px-3 py-1 text-sm border border-biology-cyan text-biology-cyan rounded-md hover:bg-[rgba(0,229,255,0.1)] transition-colors"
        >
          Show {scaleMode === 'log2FC' ? 'Z-scores' : 'log2FC'}
        </button>
      </div>

      <div className="relative flex-grow overflow-x-auto scroller-styling flex justify-center items-center">
        <div style={{ paddingBottom: '90px', paddingRight: '40px' }} className="mt-8">
          <div className="grid" style={{ gridTemplateColumns: `auto repeat(${samples.length}, minmax(40px, 1fr))` }}>
            {/* Header row (dummy top-left cell) */}
            <div className="h-24 w-16"></div>
            
            {/* Column headers */}
            {samples.map((sample: string) => (
              <div key={sample} className="h-24 w-10 relative">
                <span 
                  className="absolute bottom-2 left-1/2 -translate-x-1/2 origin-bottom-left -rotate-45 text-xs text-gray-400 whitespace-nowrap block"
                >
                  {sample.replace('_', ' ')}
                </span>
              </div>
            ))}

            {/* Gene rows */}
            {genes.map((gene, rowIdx) => (
              <React.Fragment key={gene}>
                <div 
                  className={`flex items-center justify-end pr-3 cursor-pointer text-sm font-semibold transition-colors ${selectedGene === gene ? 'text-biology-cyan drop-shadow-[0_0_5px_rgba(0,229,255,0.8)]' : 'text-gray-300 hover:text-white'}`}
                  onClick={() => onSelectGene(gene)}
                >
                  {gene}
                </div>
                {samples.map((sample: string, colIdx: number) => {
                  const val = normalizedData[gene][colIdx];
                  const rawVal = expression[gene][colIdx];
                  const color = colorScale(val);
                  
                  return (
                    <motion.div
                      key={`${gene}-${sample}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.5, delay: (rowIdx * samples.length + colIdx) * 0.01 }}
                      className={`w-10 h-10 border border-[#0d0d1a] relative cursor-crosshair ${selectedGene === gene ? 'ring-1 ring-biology-cyan z-10' : ''}`}
                      style={{ backgroundColor: color }}
                      onMouseEnter={() => setHoveredCell({ gene, sample, value: rawVal, index: rowIdx * samples.length + colIdx })}
                      onMouseLeave={() => setHoveredCell(null)}
                      onClick={() => onSelectGene(gene)}
                    />
                  );
                })}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Tooltip */}
      {hoveredCell && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 pointer-events-none bg-[rgba(10,10,25,0.95)] border border-[rgba(0,229,255,0.3)] text-gray-200 text-xs px-3 py-2 rounded-md shadow-xl z-20 whitespace-nowrap">
          <div className="font-bold text-biology-cyan">{hoveredCell.gene} &mdash; {hoveredCell.sample.replace('_', ' ')}</div>
          <div>Expression <strong>{hoveredCell.value.toFixed(2)}</strong> {scaleMode}</div>
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center justify-center gap-2 mt-4 text-xs text-gray-400">
        <span>{scaleMode === 'log2FC' ? '-3.5' : '-2'}</span>
        <div className="w-48 h-3 rounded-full" style={{ background: 'linear-gradient(to right, #00008B, #FFFFFF, #8B0000)' }}></div>
        <span>{scaleMode === 'log2FC' ? '+3.5' : '+2'}</span>
      </div>

      {/* About Box */}
      <div className="mt-6 border-t border-[rgba(0,229,255,0.1)] pt-4">
        <details className="group">
          <summary className="flex items-center gap-2 text-sm text-gray-400 cursor-pointer hover:text-biology-cyan">
            <Info size={16} /> About this analysis
          </summary>
          <p className="mt-2 text-xs text-gray-500 leading-relaxed pl-6">
            Values represent simulated {scaleMode} referencing published literature (e.g., Gorman et al. for ESR1). 
            Data reflects differential expression across normal spine vs varying severity AIS phenotypes, plus key tissue reservoirs like growth plate.
          </p>
        </details>
      </div>
    </div>
  );
}
