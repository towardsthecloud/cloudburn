import { dirname } from 'node:path';
import type { IaCResource, IaCSuppression, Rule, StaticDatasetKey, StaticEvaluationContext } from '@cloudburn/rules';
import { StaticResourceBag } from '@cloudburn/rules';
import { parseIaCWithDiagnostics } from '../../parsers/index.js';
import type { ScanDiagnostic } from '../../types.js';
import {
  type AwsStaticDatasetDefinition as DatasetDefinition,
  getAwsStaticDatasetDefinition,
  toStaticResourceId,
} from './static-registry.js';

/** Static evaluation context with non-fatal diagnostics produced during dataset loading. */
type AwsStaticResourceLoadResult = {
  diagnostics: ScanDiagnostic[];
  suppressionTargets: AwsStaticSuppressionTarget[];
  evaluationScopes: StaticEvaluationContext[];
};

/** Canonical static resource identity and its parsed inline directives. */
export type AwsStaticSuppressionTarget = {
  path: string;
  resourceId: string;
  suppressions: IaCSuppression[];
};

const sortUnique = <T extends string>(values: T[]): T[] =>
  [...new Set(values)].sort((left, right) => left.localeCompare(right));

const collectStaticDependencies = (rules: Rule[]): DatasetDefinition[] => {
  const definitions = new Map<StaticDatasetKey, DatasetDefinition>();

  for (const rule of rules) {
    if (!rule.supports.includes('iac') || !rule.evaluateStatic) {
      continue;
    }

    if (!rule.staticDependencies || rule.staticDependencies.length === 0) {
      throw new Error(`Static rule ${rule.id} is missing staticDependencies metadata.`);
    }

    for (const datasetKey of rule.staticDependencies) {
      if (definitions.has(datasetKey)) continue;
      const definition = getAwsStaticDatasetDefinition(datasetKey);

      if (!definition) {
        throw new Error(`Static rule ${rule.id} declares unknown static dependency '${datasetKey}'.`);
      }

      definitions.set(datasetKey, definition);
    }
  }

  return [...definitions.values()];
};

/**
 * Loads normalized static IaC datasets for active AWS rules.
 *
 * @param path - Terraform file, CloudFormation template, or directory to scan.
 * @param rules - Active rules that declare their static dataset requirements.
 * @returns Static evaluation context plus non-fatal parser diagnostics.
 */
export const loadAwsStaticResources = async (path: string, rules: Rule[]): Promise<AwsStaticResourceLoadResult> => {
  const datasetDefinitions = collectStaticDependencies(rules);

  if (datasetDefinitions.length === 0) {
    return {
      diagnostics: [],
      evaluationScopes: [],
      suppressionTargets: [],
    };
  }

  const definitionsByType = new Map<string, DatasetDefinition[]>();
  for (const definition of datasetDefinitions) {
    for (const type of definition.resourceTypes) {
      const definitions = definitionsByType.get(type) ?? [];
      definitions.push(definition);
      definitionsByType.set(type, definitions);
    }
  }
  const sourceKinds = sortUnique(datasetDefinitions.flatMap((definition) => definition.sourceKinds));
  const { diagnostics, resources: iacResources } = await parseIaCWithDiagnostics(path, { sourceKinds });
  const suppressionTargets: AwsStaticSuppressionTarget[] = [];
  // Terraform files share references only within their module directory;
  // CloudFormation logical IDs belong to one template, even in a shared folder.
  const resourcesByScope = new Map<string, Map<DatasetDefinition, IaCResource[]>>();
  for (const resource of iacResources) {
    const sourcePath = resource.location?.path;
    if (resource.location && resource.suppressions?.length) {
      suppressionTargets.push({
        path: resource.location.path,
        resourceId: toStaticResourceId(resource),
        suppressions: resource.suppressions,
      });
    }
    const scope = sourcePath
      ? resource.type.startsWith('AWS::')
        ? `cloudformation:${sourcePath}`
        : `terraform:${dirname(sourcePath)}`
      : '';
    const datasets = resourcesByScope.get(scope) ?? new Map<DatasetDefinition, IaCResource[]>();
    resourcesByScope.set(scope, datasets);
    for (const definition of definitionsByType.get(resource.type) ?? []) {
      const inputs = datasets.get(definition) ?? [];
      inputs.push(resource);
      datasets.set(definition, inputs);
    }
  }

  const evaluationScopes = Array.from(resourcesByScope.values(), (datasets) => ({
    resources: new StaticResourceBag(
      Object.fromEntries(
        Array.from(datasets, ([definition, inputs]) => [definition.datasetKey, definition.load(inputs)]),
      ),
    ),
  }));

  return {
    diagnostics,
    evaluationScopes,
    suppressionTargets,
  };
};
