import { motion } from 'framer-motion';
import { Activity, Dna, FileDigit, Weight } from 'lucide-react';

export default function Dashboard({ data, activeGene, setActiveGene }: any) {
    const genesList = Object.keys(data);
    const activeStats = data[activeGene];

    return (
        <div className="flex flex-col gap-6 w-full max-w-md h-full z-10 glass-panel p-6">
            <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-biology-cyan to-biology-magenta">
                Gene Selection
            </h2>

            <div className="flex flex-wrap gap-3">
                {genesList.map((gene) => (
                    <button
                        key={gene}
                        onClick={() => setActiveGene(gene)}
                        className={`px-4 py-2 rounded-lg font-semibold transition-all duration-300 ${activeGene === gene
                                ? 'bg-gradient-to-br from-biology-cyan to-biology-blue text-white shadow-lg shadow-biology-cyan/20 scale-105'
                                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                            }`}
                    >
                        {gene}
                    </button>
                ))}
            </div>

            <div className="flex-1 mt-6">
                {activeStats?.gene ? (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        key={activeGene}
                        className="space-y-4"
                    >
                        <h3 className="text-xl font-semibold text-white border-b border-gray-700 pb-2">
                            {activeGene} Profile
                        </h3>

                        <div className="grid grid-cols-2 gap-4">
                            <StatCard
                                icon={<Dna size={18} className="text-biology-cyan" />}
                                label="Gene Length"
                                value={`${(activeStats.gene.length / 1000).toFixed(1)} kb`}
                            />
                            <StatCard
                                icon={<Activity size={18} className="text-biology-magenta" />}
                                label="GC Content"
                                value={`${activeStats.gene.gc_content}%`}
                            />
                            <StatCard
                                icon={<FileDigit size={18} className="text-green-400" />}
                                label="RNA Length"
                                value={activeStats.rna ? `${(activeStats.rna.length / 1000).toFixed(1)} kb` : 'N/A'}
                            />
                            <StatCard
                                icon={<Weight size={18} className="text-yellow-400" />}
                                label="Protein Mass"
                                value={activeStats.protein ? `${(activeStats.protein.estimated_molecular_weight_da / 1000).toFixed(1)} kDa` : 'N/A'}
                            />
                        </div>

                        {activeStats.protein && (
                            <div className="mt-4 p-4 bg-gray-800/50 rounded-lg text-sm text-gray-300">
                                <span className="block font-semibold mb-1 text-gray-100">Protein Transcript:</span>
                                Generates a protein of {activeStats.protein.length} amino acids.
                            </div>
                        )}
                    </motion.div>
                ) : (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-center justify-center h-48 text-gray-500 italic text-center"
                    >
                        No sequence data processed for {activeGene}. Reference literature for indirect correlations.
                    </motion.div>
                )}
            </div>
        </div>
    );
}

function StatCard({ icon, label, value }: { icon: any; label: string; value: string }) {
    return (
        <div className="bg-gray-800/40 p-4 rounded-xl border border-gray-700/50 hover:bg-gray-800/80 transition-colors">
            <div className="flex items-center gap-2 mb-2">
                {icon}
                <span className="text-xs text-gray-400 font-medium uppercase tracking-wider">{label}</span>
            </div>
            <div className="text-lg font-bold text-gray-100">{value}</div>
        </div>
    );
}
