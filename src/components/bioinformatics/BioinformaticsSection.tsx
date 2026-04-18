import { useState, useEffect, useRef } from 'react';
import MicroarrayHeatmap from './MicroarrayHeatmap';
import GeneNetwork from './GeneNetwork';

interface BioinformaticsSectionProps {
  data: any;
  activeGene: string;
  setActiveGene: (gene: string) => void;
}

export default function BioinformaticsSection({ data, activeGene, setActiveGene }: BioinformaticsSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [internalSelectedGene, setInternalSelectedGene] = useState<string | null>(activeGene);

  // Sync internal state with external activeGene if it changes from outside
  useEffect(() => {
    setInternalSelectedGene(activeGene);
  }, [activeGene]);

  const handleSelectGene = (gene: string) => {
    setInternalSelectedGene(gene);
    setActiveGene(gene);
    
    // Slight pulse or scroll logic could be added here if needed to jump elsewhere
  };

  return (
    <section 
      ref={sectionRef}
      className="w-full relative z-20 py-16 px-8 mt-12 bg-[#050914] border-y border-[rgba(0,229,255,0.15)] shadow-[0_0_30px_rgba(0,0,0,0.8)]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-extrabold text-white tracking-tight drop-shadow-md">
            Bioinformatics <span className="bg-clip-text text-transparent bg-gradient-to-r from-biology-cyan to-biology-magenta">Deep Dive</span>
          </h2>
          <p className="mt-4 text-gray-400 text-lg max-w-2xl mx-auto">
            Simulated microarray expression profiles and inferred gene regulatory interactions in AIS.
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-stretch h-auto min-h-[600px]">
          {/* Left panel: Heatmap (40-45%) */}
          <div className="w-full lg:w-[45%] flex">
            {data?.microarray && (
              <MicroarrayHeatmap 
                data={data.microarray} 
                selectedGene={internalSelectedGene} 
                onSelectGene={handleSelectGene} 
              />
            )}
          </div>

          {/* Right panel: Gene Network (55-60%) */}
          <div className="w-full lg:w-[55%] flex">
            <GeneNetwork 
              data={data.microarray} 
              selectedGene={internalSelectedGene} 
              onSelectGene={handleSelectGene} 
            />
          </div>
        </div>
      </div>
    </section>
  );
}
