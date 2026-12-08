/**
 * `source` with each `<!-- chrome: name -->` marker line replaced by the fragment `name`, indented
 * as the marker is, each `{{key}}` in it filled from `values`. A malformed source is a
 * `SyntaxError`: a marker with no fragment, a key with no value, a pair's line less indented than its
 * marker, or a pair around a fragment with no `<!-- slot -->` line.
 */
export declare const assemblePage: (
  source: string,
  fragments: Readonly<Record<string, string>>,
  values?: Readonly<Record<string, string>>
) => string;
