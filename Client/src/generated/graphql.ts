/* eslint-disable */
/** Internal type. DO NOT USE DIRECTLY. */
type Exact<T extends { [key: string]: unknown }> = { [K in keyof T]: T[K] };
/** Internal type. DO NOT USE DIRECTLY. */
export type Incremental<T> = T | { [P in keyof T]?: P extends ' $fragmentName' | '__typename' ? T[P] : never };
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';
/** Why a color swatch failed: a provider's filter refused it, or no provider could make it. */
export type ColorSwatchFailure =
  | 'REJECTED'
  | 'UNAVAILABLE';

/** A picture someone uploaded. `data` is its bytes in base64. */
export type ColorSwatchFile = {
  data: string;
};

export type ColorSwatchMode =
  | 'DORIAN'
  | 'LYDIAN'
  | 'MAJOR'
  | 'MINOR'
  | 'MIXOLYDIAN'
  | 'PHRYGIAN';

/**
 * Where a color swatch's color came from: a picture the visitor uploaded, or a color
 * they picked.
 */
export type ColorSwatchSource =
  | 'PICK'
  | 'UPLOAD';

/**
 * What a color swatch being made is busy with: naming the color and choosing its
 * scene, drawing the still, setting the still in motion, then encoding the film and
 * cleaning its sound.
 */
export type ColorSwatchStage =
  | 'ANIMATING'
  | 'DRAWING'
  | 'ENCODING'
  | 'NAMING';

export type ColorSwatchStatus =
  | 'FAILED'
  | 'MAKING'
  | 'READY';

/**
 * The sound the tone is played with: a warm synth pad, clear glassy tones, soft
 * struck bells, a low sustained hum, or breathy noise around a soft note.
 */
export type ColorSwatchTimbre =
  | 'AIR'
  | 'BELL'
  | 'DRONE'
  | 'GLASS'
  | 'PAD';

export type ColorSwatchFieldsFragment = { id: string, source: ColorSwatchSource, status: ColorSwatchStatus, stage: ColorSwatchStage | null, hex: string | null, name: string | null, still: string | null, video: string | null, audio: boolean, failure: ColorSwatchFailure | null, mine: boolean, createdAt: string, updatedAt: string, tone: { id: string, root: number, mode: ColorSwatchMode, timbre: ColorSwatchTimbre, brightness: number, movement: number, density: number } | null };

export type Kicl_ColorSwatchQueryVariables = Exact<{
  id: string | number;
}>;


export type Kicl_ColorSwatchQuery = { colorSwatch: { id: string, source: ColorSwatchSource, status: ColorSwatchStatus, stage: ColorSwatchStage | null, hex: string | null, name: string | null, still: string | null, video: string | null, audio: boolean, failure: ColorSwatchFailure | null, mine: boolean, createdAt: string, updatedAt: string, tone: { id: string, root: number, mode: ColorSwatchMode, timbre: ColorSwatchTimbre, brightness: number, movement: number, density: number } | null } | null };

export type Kicl_ColorSwatchListQueryVariables = Exact<{ [key: string]: never; }>;


export type Kicl_ColorSwatchListQuery = { colorSwatchList: Array<{ id: string, source: ColorSwatchSource, status: ColorSwatchStatus, stage: ColorSwatchStage | null, hex: string | null, name: string | null, still: string | null, video: string | null, audio: boolean, failure: ColorSwatchFailure | null, mine: boolean, createdAt: string, updatedAt: string, tone: { id: string, root: number, mode: ColorSwatchMode, timbre: ColorSwatchTimbre, brightness: number, movement: number, density: number } | null }> };

export type Kicl_ColorSwatchExamplesQueryVariables = Exact<{ [key: string]: never; }>;


export type Kicl_ColorSwatchExamplesQuery = { colorSwatchExamples: Array<{ id: string, source: ColorSwatchSource, status: ColorSwatchStatus, stage: ColorSwatchStage | null, hex: string | null, name: string | null, still: string | null, video: string | null, audio: boolean, failure: ColorSwatchFailure | null, mine: boolean, createdAt: string, updatedAt: string, tone: { id: string, root: number, mode: ColorSwatchMode, timbre: ColorSwatchTimbre, brightness: number, movement: number, density: number } | null }> };

export type Kicl_ColorSwatchAllowanceQueryVariables = Exact<{ [key: string]: never; }>;


export type Kicl_ColorSwatchAllowanceQuery = { colorSwatchAllowance: { id: string, remaining: number, limit: number, nextAllowedAt: string | null, busy: boolean } };

export type Kicl_ColorSwatchUploadMutationVariables = Exact<{
  file: ColorSwatchFile;
}>;


export type Kicl_ColorSwatchUploadMutation = { colorSwatchUpload: { id: string, source: ColorSwatchSource, status: ColorSwatchStatus, stage: ColorSwatchStage | null, hex: string | null, name: string | null, still: string | null, video: string | null, audio: boolean, failure: ColorSwatchFailure | null, mine: boolean, createdAt: string, updatedAt: string, tone: { id: string, root: number, mode: ColorSwatchMode, timbre: ColorSwatchTimbre, brightness: number, movement: number, density: number } | null } };

export type Kicl_ColorSwatchPickMutationVariables = Exact<{
  hex: string;
}>;


export type Kicl_ColorSwatchPickMutation = { colorSwatchPick: { id: string, source: ColorSwatchSource, status: ColorSwatchStatus, stage: ColorSwatchStage | null, hex: string | null, name: string | null, still: string | null, video: string | null, audio: boolean, failure: ColorSwatchFailure | null, mine: boolean, createdAt: string, updatedAt: string, tone: { id: string, root: number, mode: ColorSwatchMode, timbre: ColorSwatchTimbre, brightness: number, movement: number, density: number } | null } };

export type Kicl_ColorSwatchUpdatedSubscriptionVariables = Exact<{
  id: string | number;
}>;


export type Kicl_ColorSwatchUpdatedSubscription = { colorSwatchUpdated: { id: string, source: ColorSwatchSource, status: ColorSwatchStatus, stage: ColorSwatchStage | null, hex: string | null, name: string | null, still: string | null, video: string | null, audio: boolean, failure: ColorSwatchFailure | null, mine: boolean, createdAt: string, updatedAt: string, tone: { id: string, root: number, mode: ColorSwatchMode, timbre: ColorSwatchTimbre, brightness: number, movement: number, density: number } | null } };

export const ColorSwatchFieldsFragmentDoc = {"kind":"Document","definitions":[{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ColorSwatchFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ColorSwatch"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"source"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"stage"}},{"kind":"Field","name":{"kind":"Name","value":"hex"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"tone"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"root"}},{"kind":"Field","name":{"kind":"Name","value":"mode"}},{"kind":"Field","name":{"kind":"Name","value":"timbre"}},{"kind":"Field","name":{"kind":"Name","value":"brightness"}},{"kind":"Field","name":{"kind":"Name","value":"movement"}},{"kind":"Field","name":{"kind":"Name","value":"density"}}]}},{"kind":"Field","name":{"kind":"Name","value":"still"}},{"kind":"Field","name":{"kind":"Name","value":"video"}},{"kind":"Field","name":{"kind":"Name","value":"audio"}},{"kind":"Field","name":{"kind":"Name","value":"failure"}},{"kind":"Field","name":{"kind":"Name","value":"mine"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<ColorSwatchFieldsFragment, unknown>;
export const Kicl_ColorSwatchDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"kicl_colorSwatch"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"colorSwatch"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ColorSwatchFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ColorSwatchFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ColorSwatch"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"source"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"stage"}},{"kind":"Field","name":{"kind":"Name","value":"hex"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"tone"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"root"}},{"kind":"Field","name":{"kind":"Name","value":"mode"}},{"kind":"Field","name":{"kind":"Name","value":"timbre"}},{"kind":"Field","name":{"kind":"Name","value":"brightness"}},{"kind":"Field","name":{"kind":"Name","value":"movement"}},{"kind":"Field","name":{"kind":"Name","value":"density"}}]}},{"kind":"Field","name":{"kind":"Name","value":"still"}},{"kind":"Field","name":{"kind":"Name","value":"video"}},{"kind":"Field","name":{"kind":"Name","value":"audio"}},{"kind":"Field","name":{"kind":"Name","value":"failure"}},{"kind":"Field","name":{"kind":"Name","value":"mine"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<Kicl_ColorSwatchQuery, Kicl_ColorSwatchQueryVariables>;
export const Kicl_ColorSwatchListDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"kicl_colorSwatchList"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"colorSwatchList"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ColorSwatchFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ColorSwatchFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ColorSwatch"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"source"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"stage"}},{"kind":"Field","name":{"kind":"Name","value":"hex"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"tone"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"root"}},{"kind":"Field","name":{"kind":"Name","value":"mode"}},{"kind":"Field","name":{"kind":"Name","value":"timbre"}},{"kind":"Field","name":{"kind":"Name","value":"brightness"}},{"kind":"Field","name":{"kind":"Name","value":"movement"}},{"kind":"Field","name":{"kind":"Name","value":"density"}}]}},{"kind":"Field","name":{"kind":"Name","value":"still"}},{"kind":"Field","name":{"kind":"Name","value":"video"}},{"kind":"Field","name":{"kind":"Name","value":"audio"}},{"kind":"Field","name":{"kind":"Name","value":"failure"}},{"kind":"Field","name":{"kind":"Name","value":"mine"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<Kicl_ColorSwatchListQuery, Kicl_ColorSwatchListQueryVariables>;
export const Kicl_ColorSwatchExamplesDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"kicl_colorSwatchExamples"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"colorSwatchExamples"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ColorSwatchFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ColorSwatchFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ColorSwatch"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"source"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"stage"}},{"kind":"Field","name":{"kind":"Name","value":"hex"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"tone"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"root"}},{"kind":"Field","name":{"kind":"Name","value":"mode"}},{"kind":"Field","name":{"kind":"Name","value":"timbre"}},{"kind":"Field","name":{"kind":"Name","value":"brightness"}},{"kind":"Field","name":{"kind":"Name","value":"movement"}},{"kind":"Field","name":{"kind":"Name","value":"density"}}]}},{"kind":"Field","name":{"kind":"Name","value":"still"}},{"kind":"Field","name":{"kind":"Name","value":"video"}},{"kind":"Field","name":{"kind":"Name","value":"audio"}},{"kind":"Field","name":{"kind":"Name","value":"failure"}},{"kind":"Field","name":{"kind":"Name","value":"mine"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<Kicl_ColorSwatchExamplesQuery, Kicl_ColorSwatchExamplesQueryVariables>;
export const Kicl_ColorSwatchAllowanceDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"query","name":{"kind":"Name","value":"kicl_colorSwatchAllowance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"colorSwatchAllowance"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"remaining"}},{"kind":"Field","name":{"kind":"Name","value":"limit"}},{"kind":"Field","name":{"kind":"Name","value":"nextAllowedAt"}},{"kind":"Field","name":{"kind":"Name","value":"busy"}}]}}]}}]} as unknown as DocumentNode<Kicl_ColorSwatchAllowanceQuery, Kicl_ColorSwatchAllowanceQueryVariables>;
export const Kicl_ColorSwatchUploadDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"kicl_colorSwatchUpload"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"file"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ColorSwatchFile"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"colorSwatchUpload"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"file"},"value":{"kind":"Variable","name":{"kind":"Name","value":"file"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ColorSwatchFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ColorSwatchFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ColorSwatch"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"source"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"stage"}},{"kind":"Field","name":{"kind":"Name","value":"hex"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"tone"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"root"}},{"kind":"Field","name":{"kind":"Name","value":"mode"}},{"kind":"Field","name":{"kind":"Name","value":"timbre"}},{"kind":"Field","name":{"kind":"Name","value":"brightness"}},{"kind":"Field","name":{"kind":"Name","value":"movement"}},{"kind":"Field","name":{"kind":"Name","value":"density"}}]}},{"kind":"Field","name":{"kind":"Name","value":"still"}},{"kind":"Field","name":{"kind":"Name","value":"video"}},{"kind":"Field","name":{"kind":"Name","value":"audio"}},{"kind":"Field","name":{"kind":"Name","value":"failure"}},{"kind":"Field","name":{"kind":"Name","value":"mine"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<Kicl_ColorSwatchUploadMutation, Kicl_ColorSwatchUploadMutationVariables>;
export const Kicl_ColorSwatchPickDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"mutation","name":{"kind":"Name","value":"kicl_colorSwatchPick"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"hex"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"String"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"colorSwatchPick"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"hex"},"value":{"kind":"Variable","name":{"kind":"Name","value":"hex"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ColorSwatchFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ColorSwatchFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ColorSwatch"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"source"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"stage"}},{"kind":"Field","name":{"kind":"Name","value":"hex"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"tone"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"root"}},{"kind":"Field","name":{"kind":"Name","value":"mode"}},{"kind":"Field","name":{"kind":"Name","value":"timbre"}},{"kind":"Field","name":{"kind":"Name","value":"brightness"}},{"kind":"Field","name":{"kind":"Name","value":"movement"}},{"kind":"Field","name":{"kind":"Name","value":"density"}}]}},{"kind":"Field","name":{"kind":"Name","value":"still"}},{"kind":"Field","name":{"kind":"Name","value":"video"}},{"kind":"Field","name":{"kind":"Name","value":"audio"}},{"kind":"Field","name":{"kind":"Name","value":"failure"}},{"kind":"Field","name":{"kind":"Name","value":"mine"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<Kicl_ColorSwatchPickMutation, Kicl_ColorSwatchPickMutationVariables>;
export const Kicl_ColorSwatchUpdatedDocument = {"kind":"Document","definitions":[{"kind":"OperationDefinition","operation":"subscription","name":{"kind":"Name","value":"kicl_colorSwatchUpdated"},"variableDefinitions":[{"kind":"VariableDefinition","variable":{"kind":"Variable","name":{"kind":"Name","value":"id"}},"type":{"kind":"NonNullType","type":{"kind":"NamedType","name":{"kind":"Name","value":"ID"}}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"colorSwatchUpdated"},"arguments":[{"kind":"Argument","name":{"kind":"Name","value":"id"},"value":{"kind":"Variable","name":{"kind":"Name","value":"id"}}}],"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"FragmentSpread","name":{"kind":"Name","value":"ColorSwatchFields"}}]}}]}},{"kind":"FragmentDefinition","name":{"kind":"Name","value":"ColorSwatchFields"},"typeCondition":{"kind":"NamedType","name":{"kind":"Name","value":"ColorSwatch"}},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"source"}},{"kind":"Field","name":{"kind":"Name","value":"status"}},{"kind":"Field","name":{"kind":"Name","value":"stage"}},{"kind":"Field","name":{"kind":"Name","value":"hex"}},{"kind":"Field","name":{"kind":"Name","value":"name"}},{"kind":"Field","name":{"kind":"Name","value":"tone"},"selectionSet":{"kind":"SelectionSet","selections":[{"kind":"Field","name":{"kind":"Name","value":"id"}},{"kind":"Field","name":{"kind":"Name","value":"root"}},{"kind":"Field","name":{"kind":"Name","value":"mode"}},{"kind":"Field","name":{"kind":"Name","value":"timbre"}},{"kind":"Field","name":{"kind":"Name","value":"brightness"}},{"kind":"Field","name":{"kind":"Name","value":"movement"}},{"kind":"Field","name":{"kind":"Name","value":"density"}}]}},{"kind":"Field","name":{"kind":"Name","value":"still"}},{"kind":"Field","name":{"kind":"Name","value":"video"}},{"kind":"Field","name":{"kind":"Name","value":"audio"}},{"kind":"Field","name":{"kind":"Name","value":"failure"}},{"kind":"Field","name":{"kind":"Name","value":"mine"}},{"kind":"Field","name":{"kind":"Name","value":"createdAt"}},{"kind":"Field","name":{"kind":"Name","value":"updatedAt"}}]}}]} as unknown as DocumentNode<Kicl_ColorSwatchUpdatedSubscription, Kicl_ColorSwatchUpdatedSubscriptionVariables>;