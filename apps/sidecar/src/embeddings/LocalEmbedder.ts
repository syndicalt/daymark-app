import { pipeline } from "@huggingface/transformers";
import type { Embedder } from "./Embedder";

interface FeatureExtractionOutput {
  data: Float32Array | number[];
}

type FeatureExtractor = (
  text: string,
  options: { pooling: "mean"; normalize: true },
) => Promise<FeatureExtractionOutput>;

export class LocalEmbedder implements Embedder {
  private model: Promise<FeatureExtractor> | null = null;

  async embed(text: string): Promise<number[]> {
    const extractor = await this.getModel();
    const output = await extractor(text, { pooling: "mean", normalize: true });
    return Array.from(output.data as Float32Array);
  }

  private getModel(): Promise<FeatureExtractor> {
    this.model ??= pipeline("feature-extraction", "Xenova/all-MiniLM-L6-v2").then(
      (extractor) => extractor as unknown as FeatureExtractor,
    );
    return this.model;
  }
}
