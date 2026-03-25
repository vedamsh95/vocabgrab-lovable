import { supabase } from './auth';
import type {
  SupersetBlueprintsRequest,
  SupersetBlueprintsResponse,
  SupersetCheatCodesRequest,
  SupersetCheatCodesResponse,
  SupersetStageRequest,
  SupersetVocabRequest,
  SupersetVocabResponse,
  SupersetReadingRequest,
  SupersetReadingResponse,
} from '../types/superset';

async function callGenerateSuperset<TResponse>(payload: SupersetStageRequest): Promise<TResponse> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error('Unauthorized');
  }

  const response = await fetch(
    `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-superset`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(payload),
    },
  );

  const text = await response.text();

  let parsed: any = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new Error('Superset generation returned invalid JSON.');
    }
  }

  if (!response.ok) {
    throw new Error(parsed?.error || 'Superset generation failed');
  }

  return parsed as TResponse;
}

export const supersetService = {
  generateVocab: async (params: Omit<SupersetVocabRequest, 'stage'>) => {
    return callGenerateSuperset<SupersetVocabResponse>({
      stage: 'vocab',
      ...params,
    });
  },

  generateCheatCodes: async (params: Omit<SupersetCheatCodesRequest, 'stage'>) => {
    return callGenerateSuperset<SupersetCheatCodesResponse>({
      stage: 'cheat_codes',
      ...params,
    });
  },

  generateReading: async (params: Omit<SupersetReadingRequest, 'stage'>) => {
    return callGenerateSuperset<SupersetReadingResponse>({
      stage: 'reading',
      ...params,
    });
  },

  generateBlueprints: async (params: Omit<SupersetBlueprintsRequest, 'stage'>) => {
    return callGenerateSuperset<SupersetBlueprintsResponse>({
      stage: 'blueprints',
      ...params,
    });
  },
};

export type SupersetService = typeof supersetService;
