/* eslint-disable */
import * as types from './graphql';
import { TypedDocumentNode as DocumentNode } from '@graphql-typed-document-node/core';

/**
 * Map of all GraphQL operations in the project.
 *
 * This map has several performance disadvantages:
 * 1. It is not tree-shakeable, so it will include all operations in the project.
 * 2. It is not minifiable, so the string of a GraphQL query will be multiple times inside the bundle.
 * 3. It does not support dead code elimination, so it will add unused operations.
 *
 * Therefore it is highly recommended to use the babel or swc plugin for production.
 * Learn more about it here: https://the-guild.dev/graphql/codegen/plugins/presets/preset-client#reducing-bundle-size
 */
type Documents = {
    "fragment ColorSwatchFields on ColorSwatch {\n  id\n  source\n  status\n  stage\n  hex\n  name\n  tone {\n    id\n    root\n    mode\n    timbre\n    brightness\n    movement\n    density\n  }\n  still\n  video\n  audio\n  failure\n  mine\n  createdAt\n  updatedAt\n}\n\nquery kicl_colorSwatch($id: ID!) {\n  colorSwatch(id: $id) {\n    ...ColorSwatchFields\n  }\n}\n\nquery kicl_colorSwatchList {\n  colorSwatchList {\n    ...ColorSwatchFields\n  }\n}\n\nquery kicl_colorSwatchExamples {\n  colorSwatchExamples {\n    ...ColorSwatchFields\n  }\n}\n\nquery kicl_colorSwatchAllowance {\n  colorSwatchAllowance {\n    id\n    remaining\n    limit\n    nextAllowedAt\n    busy\n  }\n}\n\nmutation kicl_colorSwatchUpload($file: ColorSwatchFile!) {\n  colorSwatchUpload(file: $file) {\n    ...ColorSwatchFields\n  }\n}\n\nmutation kicl_colorSwatchPick($hex: String!) {\n  colorSwatchPick(hex: $hex) {\n    ...ColorSwatchFields\n  }\n}\n\nsubscription kicl_colorSwatchUpdated($id: ID!) {\n  colorSwatchUpdated(id: $id) {\n    ...ColorSwatchFields\n  }\n}": typeof types.ColorSwatchFieldsFragmentDoc,
};
const documents: Documents = {
    "fragment ColorSwatchFields on ColorSwatch {\n  id\n  source\n  status\n  stage\n  hex\n  name\n  tone {\n    id\n    root\n    mode\n    timbre\n    brightness\n    movement\n    density\n  }\n  still\n  video\n  audio\n  failure\n  mine\n  createdAt\n  updatedAt\n}\n\nquery kicl_colorSwatch($id: ID!) {\n  colorSwatch(id: $id) {\n    ...ColorSwatchFields\n  }\n}\n\nquery kicl_colorSwatchList {\n  colorSwatchList {\n    ...ColorSwatchFields\n  }\n}\n\nquery kicl_colorSwatchExamples {\n  colorSwatchExamples {\n    ...ColorSwatchFields\n  }\n}\n\nquery kicl_colorSwatchAllowance {\n  colorSwatchAllowance {\n    id\n    remaining\n    limit\n    nextAllowedAt\n    busy\n  }\n}\n\nmutation kicl_colorSwatchUpload($file: ColorSwatchFile!) {\n  colorSwatchUpload(file: $file) {\n    ...ColorSwatchFields\n  }\n}\n\nmutation kicl_colorSwatchPick($hex: String!) {\n  colorSwatchPick(hex: $hex) {\n    ...ColorSwatchFields\n  }\n}\n\nsubscription kicl_colorSwatchUpdated($id: ID!) {\n  colorSwatchUpdated(id: $id) {\n    ...ColorSwatchFields\n  }\n}": types.ColorSwatchFieldsFragmentDoc,
};

/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 *
 *
 * @example
 * ```ts
 * const query = gql(`query GetUser($id: ID!) { user(id: $id) { name } }`);
 * ```
 *
 * The query argument is unknown!
 * Please regenerate the types.
 */
export function gql(source: string): unknown;

/**
 * The gql function is used to parse GraphQL queries into a document that can be used by GraphQL clients.
 */
export function gql(source: "fragment ColorSwatchFields on ColorSwatch {\n  id\n  source\n  status\n  stage\n  hex\n  name\n  tone {\n    id\n    root\n    mode\n    timbre\n    brightness\n    movement\n    density\n  }\n  still\n  video\n  audio\n  failure\n  mine\n  createdAt\n  updatedAt\n}\n\nquery kicl_colorSwatch($id: ID!) {\n  colorSwatch(id: $id) {\n    ...ColorSwatchFields\n  }\n}\n\nquery kicl_colorSwatchList {\n  colorSwatchList {\n    ...ColorSwatchFields\n  }\n}\n\nquery kicl_colorSwatchExamples {\n  colorSwatchExamples {\n    ...ColorSwatchFields\n  }\n}\n\nquery kicl_colorSwatchAllowance {\n  colorSwatchAllowance {\n    id\n    remaining\n    limit\n    nextAllowedAt\n    busy\n  }\n}\n\nmutation kicl_colorSwatchUpload($file: ColorSwatchFile!) {\n  colorSwatchUpload(file: $file) {\n    ...ColorSwatchFields\n  }\n}\n\nmutation kicl_colorSwatchPick($hex: String!) {\n  colorSwatchPick(hex: $hex) {\n    ...ColorSwatchFields\n  }\n}\n\nsubscription kicl_colorSwatchUpdated($id: ID!) {\n  colorSwatchUpdated(id: $id) {\n    ...ColorSwatchFields\n  }\n}"): (typeof documents)["fragment ColorSwatchFields on ColorSwatch {\n  id\n  source\n  status\n  stage\n  hex\n  name\n  tone {\n    id\n    root\n    mode\n    timbre\n    brightness\n    movement\n    density\n  }\n  still\n  video\n  audio\n  failure\n  mine\n  createdAt\n  updatedAt\n}\n\nquery kicl_colorSwatch($id: ID!) {\n  colorSwatch(id: $id) {\n    ...ColorSwatchFields\n  }\n}\n\nquery kicl_colorSwatchList {\n  colorSwatchList {\n    ...ColorSwatchFields\n  }\n}\n\nquery kicl_colorSwatchExamples {\n  colorSwatchExamples {\n    ...ColorSwatchFields\n  }\n}\n\nquery kicl_colorSwatchAllowance {\n  colorSwatchAllowance {\n    id\n    remaining\n    limit\n    nextAllowedAt\n    busy\n  }\n}\n\nmutation kicl_colorSwatchUpload($file: ColorSwatchFile!) {\n  colorSwatchUpload(file: $file) {\n    ...ColorSwatchFields\n  }\n}\n\nmutation kicl_colorSwatchPick($hex: String!) {\n  colorSwatchPick(hex: $hex) {\n    ...ColorSwatchFields\n  }\n}\n\nsubscription kicl_colorSwatchUpdated($id: ID!) {\n  colorSwatchUpdated(id: $id) {\n    ...ColorSwatchFields\n  }\n}"];

export function gql(source: string) {
  return (documents as any)[source] ?? {};
}

export type DocumentType<TDocumentNode extends DocumentNode<any, any>> = TDocumentNode extends DocumentNode<  infer TType,  any>  ? TType  : never;