import { useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Stars } from '@react-three/drei';
import Dashboard from './components/Dashboard';
import GeneVisualizer from './components/GeneVisualizer';
import Hypothesis from './components/Hypothesis';
import BioinformaticsSection from './components/bioinformatics/BioinformaticsSection';

function App() {
  const [data, setData] = useState<Record<string, any>>({});
  const [activeGene, setActiveGene] = useState<string>('ADGRG6');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/genes_data.json')
      .then(res => res.json())
      .then(json => {
        setData(json);
        setLoading(false);
      })
      .catch(err => {
        console.error("Error loading gene data:", err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-biology-dark flex items-center justify-center text-biology-cyan">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-biology-cyan"></div>
      </div>
    );
  }

  return (
    <div className="w-screen min-h-screen bg-biology-dark relative overflow-x-hidden overflow-y-auto">
      <div className="fixed top-0 left-0 w-full p-8 z-50 pointer-events-none">
        <h1 className="text-4xl font-extrabold tracking-tight text-white drop-shadow-xl flex items-center gap-4 bg-[rgba(3,7,18,0.7)] p-4 rounded-2xl backdrop-blur-sm max-w-max">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-biology-cyan via-biology-blue to-biology-magenta">
            AIS
          </span>
          <span className="text-2xl text-gray-400 font-medium">Gene Analysis Visualization</span>
        </h1>
      </div>

      <div className="fixed inset-0 z-0 pointer-events-auto">
        <Canvas camera={{ position: [0, 0, 8], fov: 45 }}>
          <color attach="background" args={['#030712']} />
          <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
          <GeneVisualizer geneData={data} activeGene={activeGene} />
          <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} autoRotate={false} />
        </Canvas>
      </div>

      <div className="relative z-10 w-full pointer-events-auto pt-32 pb-16 flex flex-col items-center gap-16">
        <div className="w-full max-w-7xl px-8 flex justify-center">
          <Dashboard data={data} activeGene={activeGene} setActiveGene={setActiveGene} />
        </div>

        <BioinformaticsSection data={data} activeGene={activeGene} setActiveGene={setActiveGene} />

        <div className="w-full max-w-7xl px-8 flex justify-center">
          <Hypothesis activeGene={activeGene} />
        </div>
      </div>
    </div>
  );
}

export default App;
