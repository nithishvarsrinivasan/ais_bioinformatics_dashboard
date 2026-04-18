import { motion } from 'framer-motion';

export default function Hypothesis({ activeGene }: { activeGene: string }) {
    const getHypothesis = () => {
        switch (activeGene) {
            case 'LBX1':
                return "LBX1 is known to regulate somatosensory pathways and muscle development. Its dysregulation may contribute to paraspinal muscle asymmetry, causing the spine to buckle under mechanical stress during adolescent growth.";
            case 'ESR1':
                return "Estrogen Receptor 1 (ESR1) plays a pivotal role in bone metabolism and osteogenesis. Variations might lead to reduced bone mineral density, making the spinal column structurally vulnerable around the onset of puberty.";
            case 'ADGRG6':
                return "ADGRG6 regulates cartilage and intervertebral disc development. Dysfunction here could disrupt the structural integrity of the spinal column components, fostering scoliotic deformity through mechanical failure.";
            case 'BNC2':
                return "BNC2 variation is linked to adolescent idiopathic scoliosis potentially through its role in connective tissue homeostasis. Interactions with inflammatory pathways might exacerbate structural deformities.";
            case 'IS1':
                return "IS1 is directly implicated in AIS pathogenesis, potentially acting as a major node linking immune responses and chronic inflammation to bone and muscle abnormalities. Epigenetic regulation (e.g., DNA methylation) could dictate its expression profile.";
            default:
                return "Select a gene to view specific hypotheses.";
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="glass-panel p-6 w-full max-w-md ml-auto mt-auto flex flex-col gap-4 text-gray-300 z-10"
        >
            <h3 className="text-xl font-bold text-white mb-2">AIS Pathogenesis Hypothesis</h3>

            <p className="text-sm leading-relaxed bg-biology-dark/50 p-4 rounded-xl border border-gray-700/30">
                <span className="font-semibold text-biology-magenta">{activeGene}:</span> {getHypothesis()}
            </p>

            <div className="mt-4 pt-4 border-t border-gray-800 text-xs text-gray-400 leading-relaxed">
                <strong>Literature Summary:</strong> AIS is a multifactorial and polygenic disorder. Key drivers include bone metabolism impaired osteogenesis, and paraspinal muscle asymmetry. Chronic inflammation links immune responses with these structural abnormalities. Biomarkers like miRNAs and exosome proteins show potential for early personalized treatment.
            </div>
        </motion.div>
    );
}
