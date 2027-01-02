import type { AwsStaticS3BucketAnalysis, IaCResource, Rule, StaticDatasetKey } from '@cloudburn/rules';
import { StaticResourceBag } from '@cloudburn/rules';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parseIaCWithDiagnostics } from '../../src/parsers/index.js';
import { loadAwsStaticResources } from '../../src/providers/aws/static.js';
import { getAwsStaticDatasetDefinition } from '../../src/providers/aws/static-registry.js';

vi.mock('../../src/parsers/index.js', async () => {
  const actual = await vi.importActual<typeof import('../../src/parsers/index.js')>('../../src/parsers/index.js');

  return {
    ...actual,
    parseIaCWithDiagnostics: vi.fn(),
  };
});

const mockedParseIaC = vi.mocked(parseIaCWithDiagnostics);

const mockParsedResources = (resources: IaCResource[]): void => {
  mockedParseIaC.mockResolvedValue({ diagnostics: [], resources });
};

const createRule = (overrides: Partial<Rule> = {}): Rule => ({
  description: 'test rule',
  evaluateStatic: () => null,
  id: 'CLDBRN-AWS-TEST-1',
  message: 'test rule',
  name: 'test rule',
  provider: 'aws',
  service: 'ec2',
  severity: 'low',
  supports: ['iac'],
  ...overrides,
});

const createIaCResource = (overrides: Partial<IaCResource> = {}): IaCResource => ({
  provider: 'aws',
  type: 'aws_instance',
  name: 'example',
  attributes: {},
  ...overrides,
});

describe('loadAwsStaticResources', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('loads unique static datasets once and builds a StaticResourceBag', async () => {
    mockedParseIaC.mockResolvedValue({
      diagnostics: [],
      resources: [
        createIaCResource({
          type: 'aws_ebs_volume',
          name: 'logs',
          attributeLocations: {
            type: {
              path: 'main.tf',
              line: 4,
              column: 3,
            },
          },
          attributes: {
            type: 'gp2',
          },
        }),
        createIaCResource({
          type: 'AWS::EC2::Instance',
          name: 'AppServer',
          attributeLocations: {
            'Properties.InstanceType': {
              path: 'template.yaml',
              line: 8,
              column: 7,
            },
          },
          attributes: {
            Properties: {
              InstanceType: 'c6i.large',
            },
          },
        }),
      ],
    });

    const result = await loadAwsStaticResources('/tmp/iac', [
      createRule({
        staticDependencies: ['aws-ebs-volumes'],
      }),
      createRule({
        id: 'CLDBRN-AWS-TEST-2',
        staticDependencies: ['aws-ec2-instances', 'aws-ebs-volumes'],
      }),
    ]);

    expect(mockedParseIaC).toHaveBeenCalledWith('/tmp/iac', {
      sourceKinds: ['cloudformation', 'terraform'],
    });
    expect(result.diagnostics).toEqual([]);
    expect(result.evaluationScopes[0]?.resources).toBeInstanceOf(StaticResourceBag);
    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-ebs-volumes'))).toEqual([
      {
        iops: null,
        location: {
          path: 'main.tf',
          line: 4,
          column: 3,
        },
        resourceId: 'aws_ebs_volume.logs',
        sizeGiB: null,
        throughputMiBps: null,
        volumeType: 'gp2',
      },
    ]);
    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-ec2-instances'))).toEqual([
      {
        detailedMonitoringEnabled: false,
        instanceType: 'c6i.large',
        location: {
          path: 'template.yaml',
          line: 8,
          column: 7,
        },
        resourceId: 'AppServer',
      },
    ]);
  });

  it('loads EBS volume size and IOPS for Terraform and CloudFormation resources', async () => {
    mockParsedResources([
      createIaCResource({
        type: 'aws_ebs_volume',
        name: 'logs',
        attributeLocations: {
          size: {
            path: 'main.tf',
            line: 5,
            column: 3,
          },
          iops: {
            path: 'main.tf',
            line: 6,
            column: 3,
          },
          type: {
            path: 'main.tf',
            line: 4,
            column: 3,
          },
        },
        attributes: {
          type: 'io2',
          size: 200,
          iops: 40000,
        },
      }),
      createIaCResource({
        type: 'AWS::EC2::Volume',
        name: 'DataVolume',
        attributeLocations: {
          'Properties.VolumeType': {
            path: 'template.yaml',
            line: 10,
            column: 7,
          },
          'Properties.Size': {
            path: 'template.yaml',
            line: 11,
            column: 7,
          },
          'Properties.Iops': {
            path: 'template.yaml',
            line: 12,
            column: 7,
          },
        },
        attributes: {
          Properties: {
            VolumeType: 'io1',
            Size: 500,
            Iops: 16000,
          },
        },
      }),
    ]);

    const result = await loadAwsStaticResources('/tmp/iac', [
      createRule({
        staticDependencies: ['aws-ebs-volumes'],
      }),
    ]);

    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-ebs-volumes'))).toEqual([
      {
        iops: 40000,
        location: {
          path: 'main.tf',
          line: 4,
          column: 3,
        },
        resourceId: 'aws_ebs_volume.logs',
        sizeGiB: 200,
        throughputMiBps: null,
        volumeType: 'io2',
      },
      {
        iops: 16000,
        location: {
          path: 'template.yaml',
          line: 10,
          column: 7,
        },
        resourceId: 'DataVolume',
        sizeGiB: 500,
        throughputMiBps: null,
        volumeType: 'io1',
      },
    ]);
  });

  it('loads RDS engine metadata for Terraform and CloudFormation resources', async () => {
    mockParsedResources([
      createIaCResource({
        type: 'aws_db_instance',
        name: 'legacy',
        attributeLocations: {
          instance_class: {
            path: 'main.tf',
            line: 5,
            column: 3,
          },
          engine: {
            path: 'main.tf',
            line: 6,
            column: 3,
          },
          engine_version: {
            path: 'main.tf',
            line: 7,
            column: 3,
          },
        },
        attributes: {
          instance_class: 'db.m6i.large',
          engine: 'mysql',
          engine_version: '5.7.44',
        },
      }),
      createIaCResource({
        type: 'AWS::RDS::DBInstance',
        name: 'Database',
        attributeLocations: {
          'Properties.DBInstanceClass': {
            path: 'template.yaml',
            line: 9,
            column: 7,
          },
          'Properties.Engine': {
            path: 'template.yaml',
            line: 10,
            column: 7,
          },
          'Properties.EngineVersion': {
            path: 'template.yaml',
            line: 11,
            column: 7,
          },
        },
        attributes: {
          Properties: {
            DBInstanceClass: 'db.r7g.large',
            Engine: 'postgres',
            EngineVersion: '11.22',
          },
        },
      }),
    ]);

    const result = await loadAwsStaticResources('/tmp/iac', [
      createRule({
        staticDependencies: ['aws-rds-instances'],
      }),
    ]);

    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-rds-instances'))).toEqual([
      {
        engine: 'mysql',
        engineVersion: '5.7.44',
        instanceClass: 'db.m6i.large',
        location: {
          path: 'main.tf',
          line: 5,
          column: 3,
        },
        performanceInsightsEnabled: false,
        performanceInsightsRetentionPeriod: undefined,
        resourceId: 'aws_db_instance.legacy',
        storageType: null,
      },
      {
        engine: 'postgres',
        engineVersion: '11.22',
        instanceClass: 'db.r7g.large',
        location: {
          path: 'template.yaml',
          line: 9,
          column: 7,
        },
        performanceInsightsEnabled: false,
        performanceInsightsRetentionPeriod: undefined,
        resourceId: 'Database',
        storageType: null,
      },
    ]);
  });

  it('loads CloudFront distributions and applies the default price class when omitted', async () => {
    mockParsedResources([
      createIaCResource({
        type: 'aws_cloudfront_distribution',
        name: 'cdn',
        location: {
          path: 'main.tf',
          line: 1,
          column: 1,
        },
        attributes: {
          enabled: true,
        },
      }),
      createIaCResource({
        type: 'AWS::CloudFront::Distribution',
        name: 'NarrowDistribution',
        attributeLocations: {
          'Properties.DistributionConfig.PriceClass': {
            path: 'template.yaml',
            line: 8,
            column: 9,
          },
        },
        attributes: {
          Properties: {
            DistributionConfig: {
              PriceClass: 'PriceClass_100',
            },
          },
        },
      }),
    ]);

    const result = await loadAwsStaticResources('/tmp/iac', [
      createRule({
        staticDependencies: ['aws-cloudfront-distributions'],
      }),
    ]);

    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-cloudfront-distributions'))).toEqual([
      {
        location: {
          path: 'main.tf',
          line: 1,
          column: 1,
        },
        priceClass: 'PriceClass_All',
        resourceId: 'aws_cloudfront_distribution.cdn',
      },
      {
        location: {
          path: 'template.yaml',
          line: 8,
          column: 9,
        },
        priceClass: 'PriceClass_100',
        resourceId: 'NarrowDistribution',
      },
    ]);
  });

  it('loads CloudWatch log groups and preserves unresolved retention values as null', async () => {
    mockParsedResources([
      createIaCResource({
        type: 'aws_cloudwatch_log_group',
        name: 'app',
        attributeLocations: {
          retention_in_days: {
            path: 'main.tf',
            line: 4,
            column: 3,
          },
          log_group_class: {
            path: 'main.tf',
            line: 5,
            column: 3,
          },
        },
        attributes: {
          name: '/aws/lambda/app',
          retention_in_days: 30,
          log_group_class: 'DELIVERY',
        },
      }),
      createIaCResource({
        type: 'AWS::Logs::LogGroup',
        name: 'MissingRetentionGroup',
        location: {
          path: 'template.yaml',
          line: 3,
          column: 3,
        },
        attributes: {
          Properties: {},
        },
      }),
      createIaCResource({
        type: 'AWS::Logs::LogGroup',
        name: 'RefRetentionGroup',
        location: { path: 'template.yaml', line: 8, column: 1 },
        attributeLocations: {
          'Properties.RetentionInDays': {
            path: 'template.yaml',
            line: 10,
            column: 7,
          },
        },
        attributes: {
          Properties: {
            RetentionInDays: {
              Ref: 'RetentionDays',
            },
          },
        },
      }),
    ]);

    const result = await loadAwsStaticResources('/tmp/iac', [
      createRule({
        staticDependencies: ['aws-cloudwatch-log-groups'],
      }),
    ]);

    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-cloudwatch-log-groups'))).toEqual([
      {
        location: {
          path: 'main.tf',
          line: 4,
          column: 3,
        },
        logGroupClass: 'DELIVERY',
        resourceId: 'aws_cloudwatch_log_group.app',
        retentionInDays: 30,
      },
      {
        location: {
          path: 'template.yaml',
          line: 3,
          column: 3,
        },
        logGroupClass: undefined,
        resourceId: 'MissingRetentionGroup',
        retentionInDays: undefined,
      },
      {
        location: {
          path: 'template.yaml',
          line: 10,
          column: 7,
        },
        logGroupClass: undefined,
        resourceId: 'RefRetentionGroup',
        retentionInDays: null,
      },
    ]);
  });

  it('loads DynamoDB tables and table-level autoscaling state', async () => {
    mockParsedResources([
      createIaCResource({
        type: 'aws_dynamodb_table',
        name: 'orders',
        attributeLocations: {
          name: {
            path: 'main.tf',
            line: 2,
            column: 3,
          },
        },
        attributes: {
          name: 'orders',
        },
      }),
      createIaCResource({
        type: 'aws_appautoscaling_target',
        name: 'orders_read',
        attributes: {
          resource_id: 'table/orders',
          scalable_dimension: 'dynamodb:table:ReadCapacityUnits',
        },
      }),
      createIaCResource({
        type: 'aws_appautoscaling_target',
        name: 'orders_write',
        attributes: {
          resource_id: 'table/orders',
          scalable_dimension: 'dynamodb:table:WriteCapacityUnits',
        },
      }),
      createIaCResource({
        type: 'AWS::DynamoDB::Table',
        name: 'ProvisionedTable',
        location: {
          path: 'template.yaml',
          line: 3,
          column: 3,
        },
        attributes: {
          Properties: {},
        },
      }),
    ]);

    const result = await loadAwsStaticResources('/tmp/iac', [
      createRule({
        staticDependencies: ['aws-dynamodb-tables', 'aws-dynamodb-autoscaling'],
      }),
    ]);

    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-dynamodb-tables'))).toEqual([
      {
        billingMode: 'PROVISIONED',
        location: {
          path: 'main.tf',
          line: 2,
          column: 3,
        },
        resourceId: 'aws_dynamodb_table.orders',
        tableName: 'orders',
      },
      {
        billingMode: 'PROVISIONED',
        location: {
          path: 'template.yaml',
          line: 3,
          column: 3,
        },
        resourceId: 'ProvisionedTable',
        tableName: 'ProvisionedTable',
      },
    ]);
    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-dynamodb-autoscaling'))).toEqual([
      {
        hasReadTarget: true,
        hasWriteTarget: true,
        readMaxCapacity: null,
        readMinCapacity: null,
        tableName: 'orders',
        writeMaxCapacity: null,
        writeMinCapacity: null,
      },
    ]);
  });

  it('loads Elastic IP association state from inline and separate resources', async () => {
    mockParsedResources([
      createIaCResource({
        type: 'aws_eip',
        name: 'inline',
        attributeLocations: {
          instance: {
            path: 'main.tf',
            line: 4,
            column: 3,
          },
        },
        attributes: {
          instance: 'i-1234567890',
        },
      }),
      createIaCResource({
        type: 'aws_eip',
        name: 'detached',
        location: {
          path: 'main.tf',
          line: 7,
          column: 1,
        },
        attributes: {},
      }),
      createIaCResource({
        type: 'aws_eip_association',
        location: { path: 'main.tf', line: 20, column: 1 },
        name: 'detached_assoc',
        attributes: {
          allocation_id: 'aws_eip.detached.id',
          instance_id: 'i-abcdef1234',
        },
      }),
      createIaCResource({
        type: 'AWS::EC2::EIP',
        name: 'PublicAddress',
        location: {
          path: 'template.yaml',
          line: 3,
          column: 3,
        },
        attributes: {
          Properties: {},
        },
      }),
    ]);

    const result = await loadAwsStaticResources('/tmp/iac', [
      createRule({
        staticDependencies: ['aws-ec2-elastic-ips'],
      }),
    ]);

    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-ec2-elastic-ips'))).toEqual([
      {
        isAssociated: true,
        location: {
          path: 'main.tf',
          line: 4,
          column: 3,
        },
        resourceId: 'aws_eip.inline',
      },
      {
        isAssociated: true,
        location: {
          path: 'main.tf',
          line: 7,
          column: 1,
        },
        resourceId: 'aws_eip.detached',
      },
      {
        isAssociated: false,
        location: {
          path: 'template.yaml',
          line: 3,
          column: 3,
        },
        resourceId: 'PublicAddress',
      },
    ]);
  });

  it('loads EKS node groups and preserves unresolved instance types as empty', async () => {
    mockParsedResources([
      createIaCResource({
        type: 'aws_eks_node_group',
        name: 'workers',
        attributeLocations: {
          ami_type: {
            path: 'main.tf',
            line: 5,
            column: 3,
          },
          instance_types: {
            path: 'main.tf',
            line: 6,
            column: 3,
          },
        },
        attributes: {
          ami_type: 'AL2023_x86_64_STANDARD',
          instance_types: ['m7i.large'],
        },
      }),
      createIaCResource({
        type: 'AWS::EKS::Nodegroup',
        name: 'ArmWorkers',
        attributeLocations: {
          'Properties.AmiType': {
            path: 'template.yaml',
            line: 6,
            column: 7,
          },
          'Properties.InstanceTypes': {
            path: 'template.yaml',
            line: 7,
            column: 7,
          },
        },
        attributes: {
          Properties: {
            AmiType: 'AL2023_ARM_64_STANDARD',
            InstanceTypes: { Ref: 'NodegroupInstanceTypes' },
          },
        },
      }),
    ]);

    const result = await loadAwsStaticResources('/tmp/iac', [
      createRule({
        staticDependencies: ['aws-eks-nodegroups'],
      }),
    ]);

    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-eks-nodegroups'))).toEqual([
      {
        amiType: 'AL2023_x86_64_STANDARD',
        instanceTypes: ['m7i.large'],
        location: {
          path: 'main.tf',
          line: 5,
          column: 3,
        },
        resourceId: 'aws_eks_node_group.workers',
      },
      {
        amiType: 'AL2023_ARM_64_STANDARD',
        instanceTypes: [],
        location: {
          path: 'template.yaml',
          line: 6,
          column: 7,
        },
        resourceId: 'ArmWorkers',
      },
    ]);
  });

  it('loads EMR clusters from inline instance-group definitions only', async () => {
    mockParsedResources([
      createIaCResource({
        type: 'aws_emr_cluster',
        name: 'analytics',
        attributeLocations: {
          master_instance_group: {
            path: 'main.tf',
            line: 5,
            column: 3,
          },
          core_instance_group: {
            path: 'main.tf',
            line: 9,
            column: 3,
          },
        },
        attributes: {
          master_instance_group: [{ instance_type: 'm6i.xlarge' }],
          core_instance_group: [{ instance_type: 'm8g.xlarge' }],
          master_instance_fleet: [{ instance_type_configs: [{ instance_type: '$' + '{var.master_type}' }] }],
        },
      }),
      createIaCResource({
        type: 'AWS::EMR::Cluster',
        name: 'LegacyAnalytics',
        attributeLocations: {
          'Properties.JobFlowInstancesConfig.MasterInstanceGroup.InstanceType': {
            path: 'template.yaml',
            line: 6,
            column: 11,
          },
          'Properties.JobFlowInstancesConfig.CoreInstanceGroup.InstanceType': {
            path: 'template.yaml',
            line: 8,
            column: 11,
          },
        },
        attributes: {
          Properties: {
            JobFlowInstancesConfig: {
              MasterInstanceGroup: {
                InstanceType: 'm6i.xlarge',
              },
              CoreInstanceGroup: {
                InstanceType: 'm8g.xlarge',
              },
              TaskInstanceFleets: [
                {
                  InstanceTypeConfigs: [
                    {
                      InstanceType: { Ref: 'TaskType' },
                    },
                  ],
                },
              ],
            },
          },
        },
      }),
    ]);

    const result = await loadAwsStaticResources('/tmp/iac', [
      createRule({
        staticDependencies: ['aws-emr-clusters'],
      }),
    ]);

    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-emr-clusters'))).toEqual([
      {
        instanceTypes: ['m6i.xlarge', 'm8g.xlarge'],
        location: {
          path: 'main.tf',
          line: 5,
          column: 3,
        },
        resourceId: 'aws_emr_cluster.analytics',
      },
      {
        instanceTypes: ['m6i.xlarge', 'm8g.xlarge'],
        location: {
          path: 'template.yaml',
          line: 6,
          column: 11,
        },
        resourceId: 'LegacyAnalytics',
      },
    ]);
  });

  it('loads Route 53 records and health checks from Terraform and CloudFormation resources', async () => {
    mockParsedResources([
      createIaCResource({
        type: 'aws_route53_health_check',
        name: 'api',
        location: {
          path: 'main.tf',
          line: 1,
          column: 1,
        },
        attributes: {
          fqdn: 'api.example.com.',
          type: 'HTTPS',
        },
      }),
      createIaCResource({
        type: 'aws_route53_record',
        name: 'api',
        attributeLocations: {
          ttl: {
            path: 'main.tf',
            line: 11,
            column: 3,
          },
          health_check_id: {
            path: 'main.tf',
            line: 12,
            column: 3,
          },
        },
        attributes: {
          name: 'api.example.com.',
          type: 'A',
          ttl: 300,
          health_check_id: 'aws_route53_health_check.api.id',
        },
      }),
      createIaCResource({
        type: 'AWS::Route53::HealthCheck',
        name: 'CheckedHealthCheck',
        location: {
          path: 'template.yaml',
          line: 3,
          column: 3,
        },
        attributes: {
          Properties: {
            HealthCheckConfig: {
              Type: 'HTTPS',
            },
          },
        },
      }),
      createIaCResource({
        type: 'AWS::Route53::RecordSetGroup',
        name: 'RecordsGroup',
        attributeLocations: {
          'Properties.RecordSets': {
            path: 'template.yaml',
            line: 8,
            column: 7,
          },
        },
        attributes: {
          Properties: {
            RecordSets: [
              {
                Name: 'checked.example.com.',
                Type: 'A',
                TTL: '60',
                HealthCheckId: { Ref: 'CheckedHealthCheck' },
              },
              {
                Name: 'alias.example.com.',
                Type: 'A',
                AliasTarget: {
                  DNSName: 'dualstack.alb.amazonaws.com',
                  HostedZoneId: 'ZALIAS',
                },
              },
            ],
          },
        },
      }),
    ]);

    const result = await loadAwsStaticResources('/tmp/iac', [
      createRule({
        staticDependencies: ['aws-route53-records', 'aws-route53-health-checks'],
      }),
    ]);

    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-route53-records'))).toEqual([
      {
        isAlias: false,
        location: {
          path: 'main.tf',
          line: 11,
          column: 3,
        },
        referencedHealthCheckResourceId: 'aws_route53_health_check.api',
        resourceId: 'aws_route53_record.api',
        ttl: 300,
      },
      {
        isAlias: false,
        location: {
          path: 'template.yaml',
          line: 8,
          column: 7,
        },
        referencedHealthCheckResourceId: 'CheckedHealthCheck',
        resourceId: 'RecordsGroup#1',
        ttl: 60,
      },
      {
        isAlias: true,
        location: {
          path: 'template.yaml',
          line: 8,
          column: 7,
        },
        referencedHealthCheckResourceId: null,
        resourceId: 'RecordsGroup#2',
        ttl: undefined,
      },
    ]);
    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-route53-health-checks'))).toEqual([
      {
        location: {
          path: 'main.tf',
          line: 1,
          column: 1,
        },
        resourceId: 'aws_route53_health_check.api',
      },
      {
        location: {
          path: 'template.yaml',
          line: 3,
          column: 3,
        },
        resourceId: 'CheckedHealthCheck',
      },
    ]);
  });

  it('loads ECR repository datasets for Terraform lifecycle resources and CloudFormation inline policies', async () => {
    mockParsedResources([
      createIaCResource({
        type: 'aws_ecr_repository',
        name: 'app',
        location: {
          path: 'main.tf',
          line: 1,
          column: 1,
        },
        attributes: {
          name: 'app',
        },
      }),
      createIaCResource({
        type: 'aws_ecr_lifecycle_policy',
        location: { path: 'main.tf', line: 20, column: 1 },
        name: 'app',
        attributes: {
          repository: 'aws_ecr_repository.app.name',
        },
      }),
      createIaCResource({
        type: 'AWS::ECR::Repository',
        name: 'LogsRepository',
        location: {
          path: 'template.yaml',
          line: 10,
          column: 5,
        },
        attributes: {
          Properties: {
            LifecyclePolicy: {
              LifecyclePolicyText: '{"rules":[]}',
            },
            RepositoryName: 'logs',
          },
        },
      }),
      createIaCResource({
        type: 'AWS::ECR::Repository',
        name: 'MissingLifecycleRepository',
        location: {
          path: 'template.yaml',
          line: 18,
          column: 5,
        },
        attributes: {
          Properties: {
            RepositoryName: 'missing',
          },
        },
      }),
    ]);

    const result = await loadAwsStaticResources('/tmp/iac', [
      createRule({
        staticDependencies: ['aws-ecr-repositories'],
      }),
    ]);

    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-ecr-repositories'))).toEqual([
      {
        hasLifecyclePolicy: true,
        hasTaggedImageRetentionCap: null,
        hasUntaggedImageExpiry: null,
        location: {
          path: 'main.tf',
          line: 1,
          column: 1,
        },
        resourceId: 'aws_ecr_repository.app',
      },
      {
        hasLifecyclePolicy: true,
        hasTaggedImageRetentionCap: false,
        hasUntaggedImageExpiry: false,
        location: {
          path: 'template.yaml',
          line: 10,
          column: 5,
        },
        resourceId: 'LogsRepository',
      },
      {
        hasLifecyclePolicy: false,
        hasTaggedImageRetentionCap: null,
        hasUntaggedImageExpiry: null,
        location: {
          path: 'template.yaml',
          line: 18,
          column: 5,
        },
        resourceId: 'MissingLifecycleRepository',
      },
    ]);
  });

  it('matches Terraform ECR lifecycle policies that reference repository ids', async () => {
    mockParsedResources([
      createIaCResource({
        type: 'aws_ecr_repository',
        name: 'app',
        location: {
          path: 'main.tf',
          line: 1,
          column: 1,
        },
        attributes: {
          name: 'app',
        },
      }),
      createIaCResource({
        type: 'aws_ecr_lifecycle_policy',
        location: { path: 'main.tf', line: 20, column: 1 },
        name: 'app',
        attributes: {
          repository: 'aws_ecr_repository.app.id',
        },
      }),
    ]);

    const result = await loadAwsStaticResources('/tmp/iac', [
      createRule({
        staticDependencies: ['aws-ecr-repositories'],
      }),
    ]);

    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-ecr-repositories'))).toEqual([
      {
        hasLifecyclePolicy: true,
        hasTaggedImageRetentionCap: null,
        hasUntaggedImageExpiry: null,
        location: {
          path: 'main.tf',
          line: 1,
          column: 1,
        },
        resourceId: 'aws_ecr_repository.app',
      },
    ]);
  });

  it('recognizes age-based Terraform ECR lifecycle policies as tagged image retention caps', async () => {
    mockParsedResources([
      createIaCResource({
        type: 'aws_ecr_repository',
        name: 'app',
        location: { path: 'main.tf', line: 1, column: 1 },
        attributes: { name: 'app' },
      }),
      createIaCResource({
        type: 'aws_ecr_lifecycle_policy',
        location: { path: 'main.tf', line: 20, column: 1 },
        name: 'app',
        attributes: {
          repository: 'aws_ecr_repository.app.name',
          policy: JSON.stringify({
            rules: [
              {
                rulePriority: 1,
                selection: {
                  tagStatus: 'tagged',
                  tagPrefixList: ['release'],
                  storageClass: 'standard',
                  countType: 'sinceImagePulled',
                  countUnit: 'days',
                  countNumber: 90,
                },
                action: { type: 'expire' },
              },
            ],
          }),
        },
      }),
    ]);

    const result = await loadAwsStaticResources('/tmp/iac', [
      createRule({ staticDependencies: ['aws-ecr-repositories'] }),
    ]);

    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-ecr-repositories'))).toEqual([
      {
        hasLifecyclePolicy: true,
        hasTaggedImageRetentionCap: true,
        hasUntaggedImageExpiry: false,
        location: { path: 'main.tf', line: 1, column: 1 },
        resourceId: 'aws_ecr_repository.app',
      },
    ]);
  });

  it('matches Terraform ECR lifecycle policies that share unresolved repository expressions', async () => {
    mockParsedResources([
      createIaCResource({
        type: 'aws_ecr_repository',
        name: 'app',
        location: {
          path: 'main.tf',
          line: 1,
          column: 1,
        },
        attributes: {
          name: '$' + '{var.repo_name}',
        },
      }),
      createIaCResource({
        type: 'aws_ecr_lifecycle_policy',
        location: { path: 'main.tf', line: 20, column: 1 },
        name: 'app',
        attributes: {
          repository: '$' + '{var.repo_name}',
        },
      }),
    ]);

    const result = await loadAwsStaticResources('/tmp/iac', [
      createRule({
        staticDependencies: ['aws-ecr-repositories'],
      }),
    ]);

    expect(result.evaluationScopes.flatMap(({ resources }) => resources.get('aws-ecr-repositories'))).toEqual([
      {
        hasLifecyclePolicy: true,
        hasTaggedImageRetentionCap: null,
        hasUntaggedImageExpiry: null,
        location: {
          path: 'main.tf',
          line: 1,
          column: 1,
        },
        resourceId: 'aws_ecr_repository.app',
      },
    ]);
  });

  it('returns no scopes without parsing when no static rules require datasets', async () => {
    const result = await loadAwsStaticResources('/tmp/iac', [
      createRule({
        evaluateStatic: undefined,
      }),
    ]);

    expect(mockedParseIaC).not.toHaveBeenCalled();
    expect(result.evaluationScopes).toEqual([]);
  });

  it('fails fast when a static rule has an evaluator but no staticDependencies metadata', async () => {
    await expect(
      loadAwsStaticResources('/tmp/iac', [
        createRule({
          staticDependencies: undefined,
        }),
      ]),
    ).rejects.toThrow('Static rule CLDBRN-AWS-TEST-1 is missing staticDependencies metadata.');

    expect(mockedParseIaC).not.toHaveBeenCalled();
  });

  it('fails fast when a static rule declares an unknown static dependency', async () => {
    await expect(
      loadAwsStaticResources('/tmp/iac', [
        createRule({
          staticDependencies: ['aws-missing-dataset' as StaticDatasetKey],
        }),
      ]),
    ).rejects.toThrow("Static rule CLDBRN-AWS-TEST-1 declares unknown static dependency 'aws-missing-dataset'.");

    expect(mockedParseIaC).not.toHaveBeenCalled();
  });

  it('treats prototype keys as unknown static dependencies', async () => {
    await expect(
      loadAwsStaticResources('/tmp/iac', [
        createRule({
          staticDependencies: ['__proto__' as StaticDatasetKey],
        }),
      ]),
    ).rejects.toThrow("Static rule CLDBRN-AWS-TEST-1 declares unknown static dependency '__proto__'.");

    expect(mockedParseIaC).not.toHaveBeenCalled();
  });
});

describe('aws static dataset registry', () => {
  it('normalizes EC2 instances and preserves null for unresolved static types', () => {
    const definition = getAwsStaticDatasetDefinition('aws-ec2-instances');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_instance',
          name: 'legacy',
          attributeLocations: {
            instance_type: {
              path: 'main.tf',
              line: 3,
              column: 3,
            },
          },
          attributes: {
            instance_type: '${' + 'var.instance_type}',
          },
        }),
      ]),
    ).toEqual([
      {
        detailedMonitoringEnabled: false,
        instanceType: null,
        location: {
          path: 'main.tf',
          line: 3,
          column: 3,
        },
        resourceId: 'aws_instance.legacy',
      },
    ]);
  });

  it('normalizes Lambda architectures and applies the AWS default for missing values', () => {
    const definition = getAwsStaticDatasetDefinition('aws-lambda-functions');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_lambda_function',
          name: 'worker',
          attributeLocations: {
            architectures: {
              path: 'main.tf',
              line: 6,
              column: 3,
            },
          },
          attributes: {},
        }),
        createIaCResource({
          type: 'AWS::Lambda::Function',
          name: 'Fn',
          attributeLocations: {
            'Properties.Architectures': {
              path: 'template.yaml',
              line: 12,
              column: 7,
            },
          },
          attributes: {
            Properties: {
              Architectures: [{ Ref: 'Arch' }],
            },
          },
        }),
        createIaCResource({
          type: 'aws_lambda_function',
          name: 'Null',
          attributes: {
            architectures: null,
          },
        }),
        createIaCResource({
          type: 'aws_lambda_function',
          name: 'Unresolved',
          attributes: {
            architectures: ['$' + '{var.arch}'],
          },
        }),
      ]),
    ).toEqual([
      {
        architectures: ['x86_64'],
        location: {
          path: 'main.tf',
          line: 6,
          column: 3,
        },
        resourceId: 'aws_lambda_function.worker',
      },
      {
        architectures: null,
        location: {
          path: 'template.yaml',
          line: 12,
          column: 7,
        },
        resourceId: 'Fn',
      },
      {
        architectures: ['x86_64'],
        location: undefined,
        resourceId: 'aws_lambda_function.Null',
      },
      {
        architectures: null,
        location: undefined,
        resourceId: 'aws_lambda_function.Unresolved',
      },
    ]);
  });

  it('preserves unknown DynamoDB billing modes and applies the default only when absent', () => {
    const definition = getAwsStaticDatasetDefinition('aws-dynamodb-tables');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_dynamodb_table',
          name: 'terraform-unknown',
          attributes: {
            billing_mode: '$' + '{var.billing_mode}',
            name: 'terraform-unknown',
          },
        }),
        createIaCResource({
          type: 'aws_dynamodb_table',
          name: 'terraform-absent',
          attributes: {
            name: 'terraform-absent',
          },
        }),
        createIaCResource({
          type: 'AWS::DynamoDB::Table',
          name: 'CloudFormationUnknown',
          attributes: {
            Properties: {
              BillingMode: { 'Fn::If': ['IsOnDemand', 'PAY_PER_REQUEST', 'PROVISIONED'] },
              TableName: 'cloudformation-unknown',
            },
          },
        }),
        createIaCResource({
          type: 'AWS::DynamoDB::Table',
          name: 'CloudFormationAbsent',
          attributes: {
            Properties: {
              TableName: 'cloudformation-absent',
            },
          },
        }),
      ]),
    ).toEqual([
      {
        billingMode: null,
        location: undefined,
        resourceId: 'aws_dynamodb_table.terraform-unknown',
        tableName: 'terraform-unknown',
      },
      {
        billingMode: 'PROVISIONED',
        location: undefined,
        resourceId: 'aws_dynamodb_table.terraform-absent',
        tableName: 'terraform-absent',
      },
      {
        billingMode: null,
        location: undefined,
        resourceId: 'CloudFormationUnknown',
        tableName: 'cloudformation-unknown',
      },
      {
        billingMode: 'PROVISIONED',
        location: undefined,
        resourceId: 'CloudFormationAbsent',
        tableName: 'cloudformation-absent',
      },
    ]);
  });

  it('preserves unknown ECS scheduling strategies and applies the default only when absent', () => {
    const definition = getAwsStaticDatasetDefinition('aws-ecs-services');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_ecs_service',
          name: 'terraform-unknown',
          attributes: {
            cluster: 'cluster',
            name: 'terraform-unknown',
            scheduling_strategy: '$' + '{var.strategy}',
          },
        }),
        createIaCResource({
          type: 'AWS::ECS::Service',
          name: 'CloudFormationUnknown',
          attributes: {
            Properties: {
              Cluster: 'cluster',
              SchedulingStrategy: { Ref: 'Strategy' },
              ServiceName: 'cloudformation-unknown',
            },
          },
        }),
        createIaCResource({
          type: 'aws_ecs_service',
          name: 'terraform-absent',
          attributes: {
            cluster: 'cluster',
            name: 'terraform-absent',
          },
        }),
        createIaCResource({
          type: 'AWS::ECS::Service',
          name: 'CloudFormationAbsent',
          attributes: {
            Properties: {
              Cluster: 'cluster',
              ServiceName: 'cloudformation-absent',
            },
          },
        }),
      ]),
    ).toEqual([
      {
        clusterName: 'cluster',
        location: undefined,
        resourceId: 'aws_ecs_service.terraform-unknown',
        schedulingStrategy: null,
        serviceName: 'terraform-unknown',
      },
      {
        clusterName: 'cluster',
        location: undefined,
        resourceId: 'CloudFormationUnknown',
        schedulingStrategy: null,
        serviceName: 'cloudformation-unknown',
      },
      {
        clusterName: 'cluster',
        location: undefined,
        resourceId: 'aws_ecs_service.terraform-absent',
        schedulingStrategy: 'REPLICA',
        serviceName: 'terraform-absent',
      },
      {
        clusterName: 'cluster',
        location: undefined,
        resourceId: 'CloudFormationAbsent',
        schedulingStrategy: 'REPLICA',
        serviceName: 'cloudformation-absent',
      },
    ]);
  });

  it('normalizes RDS instances and preserves null for unresolved instance classes', () => {
    const definition = getAwsStaticDatasetDefinition('aws-rds-instances');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_db_instance',
          name: 'legacy',
          attributeLocations: {
            instance_class: {
              path: 'main.tf',
              line: 4,
              column: 3,
            },
          },
          attributes: {
            instance_class: 'db.m6i.large',
          },
        }),
        createIaCResource({
          type: 'AWS::RDS::DBInstance',
          name: 'Database',
          attributeLocations: {
            'Properties.DBInstanceClass': {
              path: 'template.yaml',
              line: 11,
              column: 7,
            },
          },
          attributes: {
            Properties: {
              DBInstanceClass: {
                Ref: 'InstanceClass',
              },
            },
          },
        }),
      ]),
    ).toEqual([
      {
        engine: null,
        engineVersion: null,
        instanceClass: 'db.m6i.large',
        location: {
          path: 'main.tf',
          line: 4,
          column: 3,
        },
        performanceInsightsEnabled: false,
        performanceInsightsRetentionPeriod: undefined,
        resourceId: 'aws_db_instance.legacy',
        storageType: null,
      },
      {
        engine: null,
        engineVersion: null,
        instanceClass: null,
        location: {
          path: 'template.yaml',
          line: 11,
          column: 7,
        },
        performanceInsightsEnabled: false,
        performanceInsightsRetentionPeriod: undefined,
        resourceId: 'Database',
        storageType: null,
      },
    ]);
  });

  it('normalizes VPC endpoints with preselected source locations', () => {
    const definition = getAwsStaticDatasetDefinition('aws-ec2-vpc-endpoints');

    expect(
      definition?.load([
        createIaCResource({
          type: 'AWS::EC2::VPCEndpoint',
          name: 'S3Endpoint',
          attributeLocations: {
            'Properties.ServiceName': {
              path: 'template.yaml',
              line: 7,
              column: 7,
            },
            'Properties.VpcEndpointType': {
              path: 'template.yaml',
              line: 8,
              column: 7,
            },
          },
          attributes: {
            Properties: {
              ServiceName: 'com.amazonaws.us-east-1.s3',
              VpcEndpointType: 'Interface',
            },
          },
        }),
      ]),
    ).toEqual([
      {
        location: {
          path: 'template.yaml',
          line: 8,
          column: 7,
        },
        resourceId: 'S3Endpoint',
        serviceName: 'com.amazonaws.us-east-1.s3',
        vpcEndpointType: 'interface',
      },
    ]);
  });

  it('correlates S3 lifecycle policies with linear reference reads for a large module', () => {
    const size = 500;
    let referenceReads = 0;
    const resources = Array.from({ length: size }, (_, index) => [
      createIaCResource({ type: 'aws_s3_bucket', name: `bucket${index}` }),
      createIaCResource({
        type: 'aws_s3_bucket_lifecycle_configuration',
        name: `policy${index}`,
        attributes: {
          get bucket() {
            referenceReads += 1;
            return `\${aws_s3_bucket.bucket${index}.id}`;
          },
          rule: [{ status: 'Enabled', expiration: [{ days: 30 }] }],
        },
      }),
    ]).flat();
    const analyses = getAwsStaticDatasetDefinition('aws-s3-bucket-analyses')?.load(resources) as
      | AwsStaticS3BucketAnalysis[]
      | undefined;
    expect(analyses).toHaveLength(size);
    expect(analyses?.every((analysis) => analysis.hasLifecycleSignal)).toBe(true);
    expect(referenceReads).toBeLessThanOrEqual(size * 3);
  });

  it('builds S3 bucket analyses from correlated Terraform lifecycle resources', () => {
    const definition = getAwsStaticDatasetDefinition('aws-s3-bucket-analyses');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_s3_bucket',
          name: 'logs',
          location: {
            path: 'main.tf',
            line: 1,
            column: 1,
          },
          attributes: {
            bucket: 'example-logs',
          },
        }),
        createIaCResource({
          type: 'aws_s3_bucket_lifecycle_configuration',
          name: 'logs',
          attributes: {
            bucket: '${' + 'aws_s3_bucket.logs.id}',
            rule: [
              {
                id: 'transition',
                status: 'Enabled',
                transition: [
                  {
                    days: 30,
                    storage_class: 'INTELLIGENT_TIERING',
                  },
                ],
              },
            ],
          },
        }),
      ]),
    ).toEqual([
      {
        hasAbortIncompleteMultipartUploadAfter7Days: false,
        hasAlternativeStorageClassTransition: false,
        hasCostFocusedLifecycle: true,
        hasIntelligentTieringConfiguration: false,
        hasIntelligentTieringTransition: true,
        hasLifecycleSignal: true,
        hasNoncurrentVersionCleanup: false,
        hasUnclassifiedTransition: false,
        location: {
          path: 'main.tf',
          line: 1,
          column: 1,
        },
        resourceId: 'aws_s3_bucket.logs',
        versioningEnabled: false,
      },
    ]);
  });

  it('treats Terraform computed lifecycle storage classes as unclassified transitions', () => {
    const definition = getAwsStaticDatasetDefinition('aws-s3-bucket-analyses');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_s3_bucket',
          name: 'logs',
          location: {
            path: 'main.tf',
            line: 1,
            column: 1,
          },
          attributes: {
            bucket: 'example-logs',
          },
        }),
        createIaCResource({
          type: 'aws_s3_bucket_lifecycle_configuration',
          name: 'logs',
          attributes: {
            bucket: '${' + 'aws_s3_bucket.logs.id}',
            rule: [
              {
                id: 'transition',
                status: 'Enabled',
                transition: [
                  {
                    days: 30,
                    storage_class: '${' + 'var.storage_class}',
                  },
                ],
              },
            ],
          },
        }),
      ]),
    ).toEqual([
      {
        hasAbortIncompleteMultipartUploadAfter7Days: false,
        hasAlternativeStorageClassTransition: false,
        hasCostFocusedLifecycle: true,
        hasIntelligentTieringConfiguration: false,
        hasIntelligentTieringTransition: false,
        hasLifecycleSignal: true,
        hasNoncurrentVersionCleanup: false,
        hasUnclassifiedTransition: true,
        location: {
          path: 'main.tf',
          line: 1,
          column: 1,
        },
        resourceId: 'aws_s3_bucket.logs',
        versioningEnabled: false,
      },
    ]);
  });

  it('treats CloudFormation intrinsic storage classes as unclassified transitions', () => {
    const definition = getAwsStaticDatasetDefinition('aws-s3-bucket-analyses');

    expect(
      definition?.load([
        createIaCResource({
          type: 'AWS::S3::Bucket',
          name: 'LogsBucket',
          location: {
            path: 'template.yaml',
            line: 3,
            column: 3,
          },
          attributes: {
            Properties: {
              LifecycleConfiguration: {
                Rules: [
                  {
                    Status: 'Enabled',
                    Transitions: [
                      {
                        StorageClass: {
                          Ref: 'ArchiveClass',
                        },
                      },
                    ],
                  },
                ],
              },
            },
          },
        }),
      ]),
    ).toEqual([
      {
        hasAbortIncompleteMultipartUploadAfter7Days: false,
        hasAlternativeStorageClassTransition: false,
        hasCostFocusedLifecycle: true,
        hasIntelligentTieringConfiguration: false,
        hasIntelligentTieringTransition: false,
        hasLifecycleSignal: true,
        hasNoncurrentVersionCleanup: false,
        hasUnclassifiedTransition: true,
        location: {
          path: 'template.yaml',
          line: 3,
          column: 3,
        },
        resourceId: 'LogsBucket',
        versioningEnabled: false,
      },
    ]);
  });

  it('builds S3 bucket analyses with abort-incomplete-multipart rules from Terraform lifecycle resources', () => {
    const definition = getAwsStaticDatasetDefinition('aws-s3-bucket-analyses');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_s3_bucket',
          name: 'logs',
          location: {
            path: 'main.tf',
            line: 1,
            column: 1,
          },
          attributes: {
            bucket: 'example-logs',
          },
        }),
        createIaCResource({
          type: 'aws_s3_bucket_lifecycle_configuration',
          name: 'logs',
          attributes: {
            bucket: '${' + 'aws_s3_bucket.logs.id}',
            rule: [
              {
                abort_incomplete_multipart_upload: [
                  {
                    days_after_initiation: 7,
                  },
                ],
                id: 'abort-multipart',
                status: 'Enabled',
              },
            ],
          },
        }),
      ]),
    ).toEqual([
      {
        hasAbortIncompleteMultipartUploadAfter7Days: true,
        hasAlternativeStorageClassTransition: false,
        hasCostFocusedLifecycle: false,
        hasIntelligentTieringConfiguration: false,
        hasIntelligentTieringTransition: false,
        hasLifecycleSignal: true,
        hasNoncurrentVersionCleanup: false,
        hasUnclassifiedTransition: false,
        location: {
          path: 'main.tf',
          line: 1,
          column: 1,
        },
        resourceId: 'aws_s3_bucket.logs',
        versioningEnabled: false,
      },
    ]);
  });

  it('builds S3 bucket analyses with abort-incomplete-multipart rules from CloudFormation buckets', () => {
    const definition = getAwsStaticDatasetDefinition('aws-s3-bucket-analyses');

    expect(
      definition?.load([
        createIaCResource({
          type: 'AWS::S3::Bucket',
          name: 'LogsBucket',
          location: {
            path: 'template.yaml',
            line: 3,
            column: 3,
          },
          attributes: {
            Properties: {
              LifecycleConfiguration: {
                Rules: [
                  {
                    AbortIncompleteMultipartUpload: {
                      DaysAfterInitiation: 7,
                    },
                    Status: 'Enabled',
                  },
                ],
              },
            },
          },
        }),
      ]),
    ).toEqual([
      {
        hasAbortIncompleteMultipartUploadAfter7Days: true,
        hasAlternativeStorageClassTransition: false,
        hasCostFocusedLifecycle: false,
        hasIntelligentTieringConfiguration: false,
        hasIntelligentTieringTransition: false,
        hasLifecycleSignal: true,
        hasNoncurrentVersionCleanup: false,
        hasUnclassifiedTransition: false,
        location: {
          path: 'template.yaml',
          line: 3,
          column: 3,
        },
        resourceId: 'LogsBucket',
        versioningEnabled: false,
      },
    ]);
  });

  it('normalizes gp3 throughput for Terraform and CloudFormation EBS volumes', () => {
    const definition = getAwsStaticDatasetDefinition('aws-ebs-volumes');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_ebs_volume',
          name: 'logs',
          attributeLocations: {
            type: {
              path: 'main.tf',
              line: 4,
              column: 3,
            },
            throughput: {
              path: 'main.tf',
              line: 5,
              column: 3,
            },
          },
          attributes: {
            throughput: 250,
            type: 'gp3',
          },
        }),
        createIaCResource({
          type: 'AWS::EC2::Volume',
          name: 'DataVolume',
          attributeLocations: {
            'Properties.VolumeType': {
              path: 'template.yaml',
              line: 10,
              column: 7,
            },
            'Properties.Throughput': {
              path: 'template.yaml',
              line: 11,
              column: 7,
            },
          },
          attributes: {
            Properties: {
              Throughput: 500,
              VolumeType: 'gp3',
            },
          },
        }),
      ]),
    ).toEqual([
      {
        iops: null,
        location: {
          path: 'main.tf',
          line: 4,
          column: 3,
        },
        resourceId: 'aws_ebs_volume.logs',
        sizeGiB: null,
        throughputMiBps: 250,
        volumeType: 'gp3',
      },
      {
        iops: null,
        location: {
          path: 'template.yaml',
          line: 10,
          column: 7,
        },
        resourceId: 'DataVolume',
        sizeGiB: null,
        throughputMiBps: 500,
        volumeType: 'gp3',
      },
    ]);
  });

  it('normalizes ECR lifecycle policy traits for Terraform and CloudFormation repositories', () => {
    const definition = getAwsStaticDatasetDefinition('aws-ecr-repositories');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_ecr_repository',
          name: 'app',
          location: {
            path: 'main.tf',
            line: 1,
            column: 1,
          },
          attributes: {
            name: 'app',
          },
        }),
        createIaCResource({
          type: 'aws_ecr_lifecycle_policy',
          location: { path: 'main.tf', line: 20, column: 1 },
          name: 'app',
          attributes: {
            policy: JSON.stringify({
              rules: [
                {
                  action: { type: 'expire' },
                  selection: { countNumber: 14, countType: 'sinceImagePushed', tagStatus: 'untagged' },
                },
                {
                  action: { type: 'expire' },
                  selection: { countNumber: 20, countType: 'imageCountMoreThan', tagStatus: 'tagged' },
                },
              ],
            }),
            repository: '${' + 'aws_ecr_repository.app.name}',
          },
        }),
        createIaCResource({
          type: 'AWS::ECR::Repository',
          name: 'LogsRepository',
          location: {
            path: 'template.yaml',
            line: 7,
            column: 3,
          },
          attributes: {
            Properties: {
              LifecyclePolicy: {
                LifecyclePolicyText: JSON.stringify({
                  rules: [
                    {
                      Action: { Type: 'expire' },
                      Selection: { CountNumber: 30, CountType: 'sinceImagePushed', TagStatus: 'untagged' },
                    },
                    {
                      Action: { Type: 'expire' },
                      Selection: { CountNumber: 50, CountType: 'imageCountMoreThan', TagStatus: 'tagged' },
                    },
                  ],
                }),
              },
              RepositoryName: 'logs',
            },
          },
        }),
      ]),
    ).toEqual([
      {
        hasLifecyclePolicy: true,
        hasTaggedImageRetentionCap: true,
        hasUntaggedImageExpiry: true,
        location: {
          path: 'main.tf',
          line: 1,
          column: 1,
        },
        resourceId: 'aws_ecr_repository.app',
      },
      {
        hasLifecyclePolicy: true,
        hasTaggedImageRetentionCap: true,
        hasUntaggedImageExpiry: true,
        location: {
          path: 'template.yaml',
          line: 7,
          column: 3,
        },
        resourceId: 'LogsRepository',
      },
    ]);
  });

  it('normalizes EC2 detailed monitoring for Terraform and CloudFormation instances', () => {
    const definition = getAwsStaticDatasetDefinition('aws-ec2-instances');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_instance',
          name: 'app',
          attributeLocations: {
            instance_type: {
              path: 'main.tf',
              line: 3,
              column: 3,
            },
            monitoring: {
              path: 'main.tf',
              line: 4,
              column: 3,
            },
          },
          attributes: {
            instance_type: 'm7i.large',
            monitoring: true,
          },
        }),
        createIaCResource({
          type: 'AWS::EC2::Instance',
          name: 'WorkerInstance',
          attributeLocations: {
            'Properties.InstanceType': {
              path: 'template.yaml',
              line: 8,
              column: 7,
            },
            'Properties.Monitoring': {
              path: 'template.yaml',
              line: 9,
              column: 7,
            },
          },
          attributes: {
            Properties: {
              InstanceType: 'c7g.large',
              Monitoring: true,
            },
          },
        }),
      ]),
    ).toEqual([
      {
        detailedMonitoringEnabled: true,
        instanceType: 'm7i.large',
        location: {
          path: 'main.tf',
          line: 3,
          column: 3,
        },
        resourceId: 'aws_instance.app',
      },
      {
        detailedMonitoringEnabled: true,
        instanceType: 'c7g.large',
        location: {
          path: 'template.yaml',
          line: 8,
          column: 7,
        },
        resourceId: 'WorkerInstance',
      },
    ]);
  });

  it('normalizes DynamoDB autoscaling min and max capacity values', () => {
    const definition = getAwsStaticDatasetDefinition('aws-dynamodb-autoscaling');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_appautoscaling_target',
          name: 'orders_read',
          attributes: {
            max_capacity: 100,
            min_capacity: 10,
            resource_id: 'table/orders',
            scalable_dimension: 'dynamodb:table:ReadCapacityUnits',
            service_namespace: 'dynamodb',
          },
        }),
        createIaCResource({
          type: 'AWS::ApplicationAutoScaling::ScalableTarget',
          name: 'OrdersWriteTarget',
          attributes: {
            Properties: {
              MaxCapacity: 200,
              MinCapacity: 20,
              ResourceId: 'table/orders',
              ScalableDimension: 'dynamodb:table:WriteCapacityUnits',
              ServiceNamespace: 'dynamodb',
            },
          },
        }),
      ]),
    ).toEqual([
      {
        hasReadTarget: true,
        hasWriteTarget: true,
        readMaxCapacity: 100,
        readMinCapacity: 10,
        tableName: 'orders',
        writeMaxCapacity: 200,
        writeMinCapacity: 20,
      },
    ]);
  });

  it('normalizes RDS Performance Insights settings for Terraform and CloudFormation', () => {
    const definition = getAwsStaticDatasetDefinition('aws-rds-instances');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_db_instance',
          name: 'app',
          attributeLocations: {
            instance_class: {
              path: 'main.tf',
              line: 4,
              column: 3,
            },
            performance_insights_enabled: {
              path: 'main.tf',
              line: 5,
              column: 3,
            },
            performance_insights_retention_period: {
              path: 'main.tf',
              line: 6,
              column: 3,
            },
          },
          attributes: {
            instance_class: 'db.r7g.large',
            performance_insights_enabled: true,
            performance_insights_retention_period: 93,
          },
        }),
        createIaCResource({
          type: 'AWS::RDS::DBInstance',
          name: 'Database',
          attributeLocations: {
            'Properties.DBInstanceClass': {
              path: 'template.yaml',
              line: 9,
              column: 7,
            },
            'Properties.EnablePerformanceInsights': {
              path: 'template.yaml',
              line: 10,
              column: 7,
            },
            'Properties.PerformanceInsightsRetentionPeriod': {
              path: 'template.yaml',
              line: 11,
              column: 7,
            },
          },
          attributes: {
            Properties: {
              DBInstanceClass: 'db.m7g.large',
              EnablePerformanceInsights: true,
              PerformanceInsightsRetentionPeriod: 731,
            },
          },
        }),
      ]),
    ).toEqual([
      {
        engine: null,
        engineVersion: null,
        instanceClass: 'db.r7g.large',
        location: {
          path: 'main.tf',
          line: 4,
          column: 3,
        },
        performanceInsightsEnabled: true,
        performanceInsightsRetentionPeriod: 93,
        resourceId: 'aws_db_instance.app',
        storageType: null,
      },
      {
        engine: null,
        engineVersion: null,
        instanceClass: 'db.m7g.large',
        location: {
          path: 'template.yaml',
          line: 9,
          column: 7,
        },
        performanceInsightsEnabled: true,
        performanceInsightsRetentionPeriod: 731,
        resourceId: 'Database',
        storageType: null,
      },
    ]);
  });

  it('normalizes RDS storage types for Terraform and CloudFormation and preserves null when unresolved', () => {
    const definition = getAwsStaticDatasetDefinition('aws-rds-instances');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_db_instance',
          name: 'orders',
          attributeLocations: {
            storage_type: {
              path: 'main.tf',
              line: 6,
              column: 3,
            },
          },
          attributes: {
            instance_class: 'db.m6g.large',
            storage_type: 'gp2',
          },
        }),
        createIaCResource({
          type: 'AWS::RDS::DBInstance',
          name: 'OrdersDatabase',
          attributeLocations: {
            'Properties.StorageType': {
              path: 'template.yaml',
              line: 12,
              column: 7,
            },
          },
          attributes: {
            Properties: {
              DBInstanceClass: 'db.m6g.large',
              StorageType: 'gp2',
            },
          },
        }),
        createIaCResource({
          type: 'aws_db_instance',
          name: 'reports',
          attributes: {
            instance_class: 'db.m6g.large',
            storage_type: '${' + 'var.storage_type}',
          },
        }),
      ]),
    ).toEqual([
      {
        engine: null,
        engineVersion: null,
        instanceClass: 'db.m6g.large',
        location: {
          path: 'main.tf',
          line: 6,
          column: 3,
        },
        performanceInsightsEnabled: false,
        performanceInsightsRetentionPeriod: undefined,
        resourceId: 'aws_db_instance.orders',
        storageType: 'gp2',
      },
      {
        engine: null,
        engineVersion: null,
        instanceClass: 'db.m6g.large',
        location: {
          path: 'template.yaml',
          line: 12,
          column: 7,
        },
        performanceInsightsEnabled: false,
        performanceInsightsRetentionPeriod: undefined,
        resourceId: 'OrdersDatabase',
        storageType: 'gp2',
      },
      {
        engine: null,
        engineVersion: null,
        instanceClass: 'db.m6g.large',
        location: undefined,
        performanceInsightsEnabled: false,
        performanceInsightsRetentionPeriod: undefined,
        resourceId: 'aws_db_instance.reports',
        storageType: null,
      },
    ]);
  });

  it('normalizes ElastiCache node types for Terraform and CloudFormation clusters and replication groups', () => {
    const definition = getAwsStaticDatasetDefinition('aws-elasticache-clusters');

    expect(definition?.resourceTypes).toEqual([
      'aws_elasticache_cluster',
      'aws_elasticache_replication_group',
      'AWS::ElastiCache::CacheCluster',
      'AWS::ElastiCache::ReplicationGroup',
    ]);
    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_elasticache_cluster',
          name: 'sessions',
          attributeLocations: {
            node_type: {
              path: 'main.tf',
              line: 2,
              column: 3,
            },
          },
          attributes: {
            node_type: 'cache.m4.large',
          },
        }),
        createIaCResource({
          type: 'aws_elasticache_replication_group',
          name: 'queue',
          attributeLocations: {
            node_type: {
              path: 'main.tf',
              line: 8,
              column: 3,
            },
          },
          attributes: {
            node_type: 'cache.r7g.large',
          },
        }),
        createIaCResource({
          type: 'AWS::ElastiCache::CacheCluster',
          name: 'SessionsCache',
          attributeLocations: {
            'Properties.CacheNodeType': {
              path: 'template.yaml',
              line: 6,
              column: 7,
            },
          },
          attributes: {
            Properties: {
              CacheNodeType: 'cache.t2.micro',
            },
          },
        }),
        createIaCResource({
          type: 'AWS::ElastiCache::ReplicationGroup',
          name: 'QueueCache',
          attributes: {
            Properties: {
              CacheNodeType: {
                Ref: 'CacheNodeType',
              },
            },
          },
        }),
      ]),
    ).toEqual([
      {
        cacheNodeType: 'cache.m4.large',
        location: {
          path: 'main.tf',
          line: 2,
          column: 3,
        },
        resourceId: 'aws_elasticache_cluster.sessions',
      },
      {
        cacheNodeType: 'cache.r7g.large',
        location: {
          path: 'main.tf',
          line: 8,
          column: 3,
        },
        resourceId: 'aws_elasticache_replication_group.queue',
      },
      {
        cacheNodeType: 'cache.t2.micro',
        location: {
          path: 'template.yaml',
          line: 6,
          column: 7,
        },
        resourceId: 'SessionsCache',
      },
      {
        cacheNodeType: null,
        location: undefined,
        resourceId: 'QueueCache',
      },
    ]);
  });

  it('correlates ECS services with autoscaling resources for Terraform and CloudFormation', () => {
    const servicesDefinition = getAwsStaticDatasetDefinition('aws-ecs-services');
    const autoscalingDefinition = getAwsStaticDatasetDefinition('aws-ecs-autoscaling');
    const resources = [
      createIaCResource({
        type: 'aws_ecs_service',
        name: 'web',
        attributeLocations: {
          cluster: {
            path: 'main.tf',
            line: 10,
            column: 3,
          },
          name: {
            path: 'main.tf',
            line: 11,
            column: 3,
          },
        },
        attributes: {
          cluster: 'aws_ecs_cluster.production.name',
          name: 'web',
        },
      }),
      createIaCResource({
        type: 'aws_appautoscaling_target',
        name: 'web',
        attributes: {
          resource_id: 'service/production/web',
          scalable_dimension: 'ecs:service:DesiredCount',
          service_namespace: 'ecs',
        },
      }),
      createIaCResource({
        type: 'aws_appautoscaling_policy',
        name: 'web',
        attributes: {
          resource_id: 'service/production/web',
          scalable_dimension: 'ecs:service:DesiredCount',
          service_namespace: 'ecs',
        },
      }),
      createIaCResource({
        type: 'AWS::ECS::Service',
        name: 'ApiService',
        attributeLocations: {
          'Properties.Cluster': {
            path: 'template.yaml',
            line: 20,
            column: 7,
          },
          'Properties.ServiceName': {
            path: 'template.yaml',
            line: 21,
            column: 7,
          },
        },
        attributes: {
          Properties: {
            Cluster: 'shared',
            ServiceName: 'api',
          },
        },
      }),
      createIaCResource({
        type: 'AWS::ApplicationAutoScaling::ScalableTarget',
        name: 'ApiTarget',
        attributes: {
          Properties: {
            ResourceId: 'service/shared/api',
            ScalableDimension: 'ecs:service:DesiredCount',
            ServiceNamespace: 'ecs',
          },
        },
      }),
      createIaCResource({
        type: 'AWS::ApplicationAutoScaling::ScalingPolicy',
        name: 'ApiPolicy',
        attributes: {
          Properties: {
            ScalingTargetId: {
              Ref: 'ApiTarget',
            },
          },
        },
      }),
    ];

    expect(servicesDefinition?.load(resources)).toEqual([
      {
        clusterName: 'production',
        location: {
          path: 'main.tf',
          line: 10,
          column: 3,
        },
        resourceId: 'aws_ecs_service.web',
        schedulingStrategy: 'REPLICA',
        serviceName: 'web',
      },
      {
        clusterName: 'shared',
        location: {
          path: 'template.yaml',
          line: 20,
          column: 7,
        },
        resourceId: 'ApiService',
        schedulingStrategy: 'REPLICA',
        serviceName: 'api',
      },
    ]);

    expect(autoscalingDefinition?.load(resources)).toEqual([
      {
        clusterName: 'production',
        hasScalableTarget: true,
        hasScalingPolicy: true,
        serviceName: 'web',
      },
      {
        clusterName: 'shared',
        hasScalableTarget: true,
        hasScalingPolicy: true,
        serviceName: 'api',
      },
    ]);
  });

  it('correlates CloudFormation ECS autoscaling when the scaling policy appears before the scalable target', () => {
    const definition = getAwsStaticDatasetDefinition('aws-ecs-autoscaling');
    const resources = [
      createIaCResource({
        type: 'AWS::ApplicationAutoScaling::ScalingPolicy',
        name: 'ApiPolicy',
        attributes: {
          Properties: {
            ScalingTargetId: {
              Ref: 'ApiTarget',
            },
          },
        },
      }),
      createIaCResource({
        type: 'AWS::ApplicationAutoScaling::ScalableTarget',
        name: 'ApiTarget',
        attributes: {
          Properties: {
            ResourceId: 'service/shared/api',
            ScalableDimension: 'ecs:service:DesiredCount',
            ServiceNamespace: 'ecs',
          },
        },
      }),
    ];

    expect(definition?.load(resources)).toEqual([
      {
        clusterName: 'shared',
        hasScalableTarget: true,
        hasScalingPolicy: true,
        serviceName: 'api',
      },
    ]);
  });

  it('correlates Redshift clusters with scheduled pause and resume actions', () => {
    const definition = getAwsStaticDatasetDefinition('aws-redshift-clusters');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_redshift_cluster',
          name: 'analytics',
          attributeLocations: {
            cluster_identifier: {
              path: 'main.tf',
              line: 5,
              column: 3,
            },
            cluster_subnet_group_name: {
              path: 'main.tf',
              line: 6,
              column: 3,
            },
          },
          attributes: {
            automated_snapshot_retention_period: 1,
            cluster_identifier: 'warehouse',
            cluster_subnet_group_name: 'subnet-group',
          },
        }),
        createIaCResource({
          type: 'aws_redshift_scheduled_action',
          name: 'pause',
          attributes: {
            target_action: [
              {
                pause_cluster: [
                  {
                    cluster_identifier: 'aws_redshift_cluster.analytics.cluster_identifier',
                  },
                ],
              },
            ],
          },
        }),
        createIaCResource({
          type: 'aws_redshift_scheduled_action',
          name: 'resume',
          attributes: {
            target_action: [
              {
                resume_cluster: [
                  {
                    cluster_identifier: 'warehouse',
                  },
                ],
              },
            ],
          },
        }),
        createIaCResource({
          type: 'AWS::Redshift::Cluster',
          name: 'WarehouseCluster',
          attributeLocations: {
            'Properties.ClusterIdentifier': {
              path: 'template.yaml',
              line: 10,
              column: 7,
            },
            'Properties.ClusterSubnetGroupName': {
              path: 'template.yaml',
              line: 11,
              column: 7,
            },
          },
          attributes: {
            Properties: {
              AutomatedSnapshotRetentionPeriod: 1,
              ClusterIdentifier: 'warehouse-cfn',
              ClusterSubnetGroupName: 'subnet-group',
            },
          },
        }),
        createIaCResource({
          type: 'AWS::Redshift::ScheduledAction',
          name: 'PauseAction',
          attributes: {
            Properties: {
              TargetAction: {
                PauseCluster: {
                  ClusterIdentifier: {
                    Ref: 'WarehouseCluster',
                  },
                },
              },
            },
          },
        }),
        createIaCResource({
          type: 'AWS::Redshift::ScheduledAction',
          name: 'ResumeAction',
          attributes: {
            Properties: {
              TargetAction: {
                ResumeCluster: {
                  ClusterIdentifier: {
                    Ref: 'WarehouseCluster',
                  },
                },
              },
            },
          },
        }),
      ]),
    ).toEqual([
      {
        automatedSnapshotRetentionPeriod: 1,
        hasPauseSchedule: true,
        hasResumeSchedule: true,
        hasVpc: true,
        hsmEnabled: false,
        location: {
          path: 'main.tf',
          line: 5,
          column: 3,
        },
        multiAz: false,
        resourceId: 'aws_redshift_cluster.analytics',
      },
      {
        automatedSnapshotRetentionPeriod: 1,
        hasPauseSchedule: true,
        hasResumeSchedule: true,
        hasVpc: true,
        hsmEnabled: false,
        location: {
          path: 'template.yaml',
          line: 10,
          column: 7,
        },
        multiAz: false,
        resourceId: 'WarehouseCluster',
      },
    ]);
  });

  it('preserves unknown Redshift evidence and applies defaults only when absent', () => {
    const definition = getAwsStaticDatasetDefinition('aws-redshift-clusters');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_redshift_cluster',
          name: 'terraform-unknown',
          attributes: {
            cluster_subnet_group_name: '$' + '{aws_redshift_subnet_group.main.name}',
            hsm_configuration_identifier: '$' + '{var.hsm}',
            multi_az: '$' + '{var.multi_az}',
          },
        }),
        createIaCResource({
          type: 'aws_redshift_cluster',
          name: 'terraform-absent',
          attributes: {},
        }),
        createIaCResource({
          type: 'AWS::Redshift::Cluster',
          name: 'CloudFormationUnknown',
          attributes: {
            Properties: {
              ClusterSubnetGroupName: { Ref: 'SubnetGroup' },
              HsmConfigurationIdentifier: { Ref: 'Hsm' },
              MultiAZ: { Ref: 'MultiAz' },
            },
          },
        }),
        createIaCResource({
          type: 'AWS::Redshift::Cluster',
          name: 'CloudFormationAbsent',
          attributes: {
            Properties: {},
          },
        }),
        createIaCResource({
          type: 'AWS::Redshift::Cluster',
          name: 'CloudFormationStringFalse',
          attributes: {
            Properties: {
              MultiAZ: 'false',
            },
          },
        }),
        createIaCResource({
          type: 'AWS::Redshift::Cluster',
          name: 'CloudFormationStringTrue',
          attributes: {
            Properties: {
              MultiAZ: 'True',
            },
          },
        }),
      ]),
    ).toEqual([
      {
        automatedSnapshotRetentionPeriod: undefined,
        hasPauseSchedule: false,
        hasResumeSchedule: false,
        hasVpc: null,
        hsmEnabled: null,
        location: undefined,
        multiAz: null,
        resourceId: 'aws_redshift_cluster.terraform-unknown',
      },
      {
        automatedSnapshotRetentionPeriod: undefined,
        hasPauseSchedule: false,
        hasResumeSchedule: false,
        hasVpc: false,
        hsmEnabled: false,
        location: undefined,
        multiAz: false,
        resourceId: 'aws_redshift_cluster.terraform-absent',
      },
      {
        automatedSnapshotRetentionPeriod: undefined,
        hasPauseSchedule: false,
        hasResumeSchedule: false,
        hasVpc: null,
        hsmEnabled: null,
        location: undefined,
        multiAz: null,
        resourceId: 'CloudFormationUnknown',
      },
      {
        automatedSnapshotRetentionPeriod: undefined,
        hasPauseSchedule: false,
        hasResumeSchedule: false,
        hasVpc: false,
        hsmEnabled: false,
        location: undefined,
        multiAz: false,
        resourceId: 'CloudFormationAbsent',
      },
      {
        automatedSnapshotRetentionPeriod: undefined,
        hasPauseSchedule: false,
        hasResumeSchedule: false,
        hasVpc: false,
        hsmEnabled: false,
        location: undefined,
        multiAz: false,
        resourceId: 'CloudFormationStringFalse',
      },
      {
        automatedSnapshotRetentionPeriod: undefined,
        hasPauseSchedule: false,
        hasResumeSchedule: false,
        hasVpc: false,
        hsmEnabled: false,
        location: undefined,
        multiAz: true,
        resourceId: 'CloudFormationStringTrue',
      },
    ]);
  });

  it('keeps unknown CloudFormation ECR lifecycle policies unknown', () => {
    const definition = getAwsStaticDatasetDefinition('aws-ecr-repositories');

    expect(
      definition?.load([
        createIaCResource({
          type: 'AWS::ECR::Repository',
          name: 'IntrinsicPolicy',
          attributes: {
            Properties: {
              LifecyclePolicy: {
                'Fn::If': ['UsePolicy', { LifecyclePolicyText: '...' }, { Ref: 'AWS::NoValue' }],
              },
            },
          },
        }),
        createIaCResource({
          type: 'aws_ecr_repository',
          name: 'TerraformUnknownPolicy',
          attributes: {
            name: 'terraform-unknown-policy',
          },
        }),
        createIaCResource({
          type: 'aws_ecr_lifecycle_policy',
          name: 'TerraformUnknownPolicy',
          attributes: {
            policy: '$' + '{var.policy}',
            repository: 'aws_ecr_repository.TerraformUnknownPolicy.name',
          },
        }),
      ]),
    ).toEqual([
      {
        hasLifecyclePolicy: null,
        hasTaggedImageRetentionCap: null,
        hasUntaggedImageExpiry: null,
        location: undefined,
        resourceId: 'IntrinsicPolicy',
      },
      {
        hasLifecyclePolicy: true,
        hasTaggedImageRetentionCap: null,
        hasUntaggedImageExpiry: null,
        location: undefined,
        resourceId: 'aws_ecr_repository.TerraformUnknownPolicy',
      },
    ]);
  });

  it('builds versioning and noncurrent-version cleanup signals for Terraform and CloudFormation S3 buckets', () => {
    const definition = getAwsStaticDatasetDefinition('aws-s3-bucket-analyses');

    expect(
      definition?.load([
        createIaCResource({
          type: 'aws_s3_bucket',
          name: 'logs',
          location: {
            path: 'main.tf',
            line: 1,
            column: 1,
          },
          attributes: {
            bucket: 'example-logs',
          },
        }),
        createIaCResource({
          type: 'aws_s3_bucket_versioning',
          name: 'logs',
          attributes: {
            bucket: '${' + 'aws_s3_bucket.logs.id}',
            versioning_configuration: [
              {
                status: 'Enabled',
              },
            ],
          },
        }),
        createIaCResource({
          type: 'aws_s3_bucket_lifecycle_configuration',
          name: 'logs',
          attributes: {
            bucket: '${' + 'aws_s3_bucket.logs.id}',
            rule: [
              {
                noncurrent_version_expiration: [
                  {
                    noncurrent_days: 30,
                  },
                ],
                status: 'Enabled',
              },
            ],
          },
        }),
        createIaCResource({
          type: 'AWS::S3::Bucket',
          name: 'LogsBucket',
          location: {
            path: 'template.yaml',
            line: 3,
            column: 3,
          },
          attributes: {
            Properties: {
              LifecycleConfiguration: {
                Rules: [
                  {
                    NoncurrentVersionExpiration: {
                      NoncurrentDays: 30,
                    },
                    Status: 'Enabled',
                  },
                ],
              },
              VersioningConfiguration: {
                Status: 'Enabled',
              },
            },
          },
        }),
      ]),
    ).toEqual([
      {
        hasAbortIncompleteMultipartUploadAfter7Days: false,
        hasAlternativeStorageClassTransition: false,
        hasCostFocusedLifecycle: true,
        hasIntelligentTieringConfiguration: false,
        hasIntelligentTieringTransition: false,
        hasLifecycleSignal: true,
        hasNoncurrentVersionCleanup: true,
        hasUnclassifiedTransition: false,
        location: {
          path: 'main.tf',
          line: 1,
          column: 1,
        },
        resourceId: 'aws_s3_bucket.logs',
        versioningEnabled: true,
      },
      {
        hasAbortIncompleteMultipartUploadAfter7Days: false,
        hasAlternativeStorageClassTransition: false,
        hasCostFocusedLifecycle: true,
        hasIntelligentTieringConfiguration: false,
        hasIntelligentTieringTransition: false,
        hasLifecycleSignal: true,
        hasNoncurrentVersionCleanup: true,
        hasUnclassifiedTransition: false,
        location: {
          path: 'template.yaml',
          line: 3,
          column: 3,
        },
        resourceId: 'LogsBucket',
        versioningEnabled: true,
      },
    ]);
  });
});
