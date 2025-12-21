// Pricing Utilities for AI Cost Calculation
// Stores user-editable pricing in localStorage

const PRICING_KEY = 'lang_app_ai_pricing';

// Default pricing per 1M tokens (in USD)
const DEFAULT_PRICING: Record<string, { input: number; output: number }> = {
    'gemini-1.5-flash': { input: 0.075, output: 0.30 },
    'gemini-1.5-flash-8b': { input: 0.0375, output: 0.15 },
    'gemini-1.5-pro': { input: 1.25, output: 5.00 },
    'gemini-2.0-flash': { input: 0.10, output: 0.40 },
    'gemini-2.0-flash-lite': { input: 0.075, output: 0.30 },
    'gemini-2.5-flash-preview-tts': { input: 0.15, output: 0.60 },
    // Fallback for unknown models
    'default': { input: 0.10, output: 0.40 }
};

export interface ModelPricing {
    model: string;
    inputPer1M: number;
    outputPer1M: number;
}

/**
 * Get all pricing entries (merged with defaults)
 */
export const getPricing = (): ModelPricing[] => {
    try {
        const stored = localStorage.getItem(PRICING_KEY);
        const customPricing: Record<string, { input: number; output: number }> = stored ? JSON.parse(stored) : {};

        // Merge with defaults (custom takes priority)
        const merged = { ...DEFAULT_PRICING, ...customPricing };

        return Object.entries(merged).map(([model, prices]) => ({
            model,
            inputPer1M: prices.input,
            outputPer1M: prices.output
        }));
    } catch (e) {
        console.error("Failed to load pricing", e);
        return Object.entries(DEFAULT_PRICING).map(([model, prices]) => ({
            model,
            inputPer1M: prices.input,
            outputPer1M: prices.output
        }));
    }
};

/**
 * Update pricing for a specific model
 */
export const updatePricing = (model: string, inputPer1M: number, outputPer1M: number): void => {
    try {
        const stored = localStorage.getItem(PRICING_KEY);
        const customPricing: Record<string, { input: number; output: number }> = stored ? JSON.parse(stored) : {};

        customPricing[model] = { input: inputPer1M, output: outputPer1M };
        localStorage.setItem(PRICING_KEY, JSON.stringify(customPricing));
    } catch (e) {
        console.error("Failed to update pricing", e);
    }
};

/**
 * Reset pricing to defaults
 */
export const resetPricing = (): void => {
    try {
        localStorage.removeItem(PRICING_KEY);
    } catch (e) {
        console.error("Failed to reset pricing", e);
    }
};

/**
 * Calculate cost for a given model and token usage
 * @param model - Full model name (e.g., "models/gemini-1.5-pro")
 * @param promptTokens - Number of input tokens
 * @param candidatesTokens - Number of output tokens
 * @returns Estimated cost in USD
 */
export const calculateCost = (model: string, promptTokens: number, candidatesTokens: number): number => {
    const pricingList = getPricing();

    // Normalize model name (strip "models/" prefix if present)
    const normalizedModel = model.replace('models/', '');

    // Find matching pricing (partial match)
    let matchedPricing = pricingList.find(p => normalizedModel.includes(p.model) || p.model.includes(normalizedModel));

    // Fallback to default
    if (!matchedPricing) {
        matchedPricing = pricingList.find(p => p.model === 'default') || {
            model: 'default',
            inputPer1M: 0.10,
            outputPer1M: 0.40
        };
    }

    const inputCost = (promptTokens / 1_000_000) * matchedPricing.inputPer1M;
    const outputCost = (candidatesTokens / 1_000_000) * matchedPricing.outputPer1M;

    return inputCost + outputCost;
};
