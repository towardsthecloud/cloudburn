import { mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parseIaC, parseIaCWithDiagnostics } from '../src/parsers/index.js';
import { extractYamlSuppressionComments } from '../src/parsers/suppressions.js';

const parseCloudFormation = (path: string) => parseIaCWithDiagnostics(path, { sourceKinds: ['cloudformation'] });

const parseTerraform = (path: string) => parseIaCWithDiagnostics(path, { sourceKinds: ['terraform'] });

describe('parsers', () => {
  it.each([parseTerraform, parseIaCWithDiagnostics])(
    'skips nested symlink loops and duplicate file links in %s',
    async (parse) => {
      const directory = await mkdtemp(join(tmpdir(), 'cloudburn-parser-loop-'));
      try {
        await writeFile(join(directory, 'main.tf'), 'resource "aws_ebs_volume" "data" { type = "gp2" }');
        await symlink(directory, join(directory, 'loop'));
        await symlink(join(directory, 'main.tf'), join(directory, 'duplicate.tf'));
        await symlink(join(directory, 'missing.tf'), join(directory, 'broken.tf'));
        const result = await parse(directory);
        expect(result.resources.map((resource) => resource.location?.path)).toEqual(['main.tf']);
        expect(result.diagnostics).toEqual([]);
      } finally {
        await rm(directory, { recursive: true, force: true });
      }
    },
  );

  it('parses an explicit Terraform symlink root and keeps the requested source name', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'cloudburn-tf-root-link-'));
    try {
      await writeFile(join(directory, 'main.tf'), 'resource "aws_ebs_volume" "data" { type = "gp2" }');
      await symlink(join(directory, 'main.tf'), join(directory, 'linked.tf'));
      const result = await parseTerraform(join(directory, 'linked.tf'));
      expect(result.resources.map((resource) => resource.location?.path)).toEqual(['linked.tf']);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it('captures the top-level type attribute location when nested maps also define type keys', async () => {
    const resourcePath = fileURLToPath(new URL('./fixtures/terraform/ebs-nested-type.tf', import.meta.url));
    const { resources } = await parseTerraform(resourcePath);

    expect(resources).toEqual([
      {
        provider: 'aws',
        type: 'aws_ebs_volume',
        name: 'nested_type',
        location: {
          path: 'ebs-nested-type.tf',
          line: 1,
          column: 1,
        },
        attributeLocations: {
          tags: {
            path: 'ebs-nested-type.tf',
            line: 2,
            column: 3,
          },
          availability_zone: {
            path: 'ebs-nested-type.tf',
            line: 6,
            column: 3,
          },
          size: {
            path: 'ebs-nested-type.tf',
            line: 7,
            column: 3,
          },
          type: {
            path: 'ebs-nested-type.tf',
            line: 8,
            column: 3,
          },
        },
        attributes: {
          availability_zone: 'eu-west-1a',
          size: 100,
          tags: {
            type: 'important',
          },
          type: 'gp2',
        },
      },
    ]);
  });

  it('keeps Terraform resource locations correct across template interpolation braces', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-terraform-interpolation-'));
    const terraformPath = join(tempDirectory, 'main.tf');

    try {
      await writeFile(
        terraformPath,
        [
          'resource "aws_ebs_volume" "interpolated" {',
          '  name = "${' + '"{"}"',
          '  description = "$${literal}"',
          '  type = "gp2"',
          '}',
          '',
          'resource "aws_ebs_volume" "following" {',
          '  type = "gp2"',
          '  availability_zone = "eu-west-1a"',
          '}',
          '',
        ].join('\n'),
        'utf8',
      );

      const { resources } = await parseTerraform(terraformPath);

      expect(resources).toEqual([
        expect.objectContaining({
          name: 'interpolated',
          attributeLocations: {
            name: { path: 'main.tf', line: 2, column: 3 },
            description: { path: 'main.tf', line: 3, column: 3 },
            type: { path: 'main.tf', line: 4, column: 3 },
          },
        }),
        expect.objectContaining({
          name: 'following',
          location: { path: 'main.tf', line: 7, column: 1 },
          attributeLocations: {
            type: { path: 'main.tf', line: 8, column: 3 },
            availability_zone: { path: 'main.tf', line: 9, column: 3 },
          },
        }),
      ]);
    } finally {
      await rm(tempDirectory, { recursive: true, force: true });
    }
  });

  it('keeps Terraform resource locations correct across comments inside interpolation', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-terraform-interpolation-comment-'));
    const terraformPath = join(tempDirectory, 'main.tf');

    try {
      await writeFile(
        terraformPath,
        [
          'resource "aws_ebs_volume" "commented" { name = "${' + 'var.x /* " */}" }',
          'resource "aws_ebs_volume" "following" {',
          '  type = "gp2"',
          '  availability_zone = "eu-west-1a"',
          '}',
          '',
        ].join('\n'),
        'utf8',
      );

      const { resources } = await parseTerraform(terraformPath);

      expect(resources).toEqual([
        expect.objectContaining({
          name: 'commented',
          location: { path: 'main.tf', line: 1, column: 1 },
        }),
        expect.objectContaining({
          name: 'following',
          location: { path: 'main.tf', line: 2, column: 1 },
          attributeLocations: {
            type: { path: 'main.tf', line: 3, column: 3 },
            availability_zone: { path: 'main.tf', line: 4, column: 3 },
          },
        }),
      ]);
    } finally {
      await rm(tempDirectory, { recursive: true, force: true });
    }
  });

  it('skips oversized Terraform files', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-terraform-size-'));
    const terraformPath = join(tempDirectory, 'large.tf');

    try {
      const filler = 'A'.repeat(6 * 1024 * 1024);
      await writeFile(
        terraformPath,
        ['resource "aws_ebs_volume" "large" {', `  description = "${filler}"`, '}', ''].join('\n'),
        'utf8',
      );

      const result = await parseTerraform(terraformPath);

      expect(result).toEqual({
        diagnostics: [
          {
            code: 'TERRAFORM_FILE_TOO_LARGE',
            details: expect.any(String),
            message: 'Skipped Terraform file large.tf because it exceeds the 5 MiB size limit.',
            provider: 'aws',
            service: 'terraform',
            source: 'iac',
            status: 'skipped',
          },
        ],
        resources: [],
      });
    } finally {
      await rm(tempDirectory, { recursive: true, force: true });
    }
  });

  it('parses terraform directories recursively and preserves unresolved expressions', async () => {
    const resourcePath = fileURLToPath(new URL('./fixtures/terraform/scan-dir', import.meta.url));
    const { resources } = await parseTerraform(resourcePath);

    expect(resources).toEqual([
      {
        provider: 'aws',
        type: 'aws_ebs_volume',
        name: 'gp2_logs',
        location: {
          path: 'main.tf',
          line: 1,
          column: 1,
        },
        attributeLocations: {
          availability_zone: {
            path: 'main.tf',
            line: 2,
            column: 3,
          },
          size: {
            path: 'main.tf',
            line: 3,
            column: 3,
          },
          type: {
            path: 'main.tf',
            line: 4,
            column: 3,
          },
        },
        attributes: {
          availability_zone: 'eu-west-1a',
          size: 50,
          type: 'gp2',
        },
      },
      {
        provider: 'aws',
        type: 'aws_ebs_volume',
        name: 'gp3_data',
        location: {
          path: 'main.tf',
          line: 7,
          column: 1,
        },
        attributeLocations: {
          availability_zone: {
            path: 'main.tf',
            line: 8,
            column: 3,
          },
          size: {
            path: 'main.tf',
            line: 9,
            column: 3,
          },
          type: {
            path: 'main.tf',
            line: 10,
            column: 3,
          },
        },
        attributes: {
          availability_zone: 'eu-west-1a',
          size: 200,
          type: 'gp3',
        },
      },
      {
        provider: 'aws',
        type: 'aws_ebs_volume',
        name: 'var_backed',
        location: {
          path: 'variables.tf',
          line: 6,
          column: 1,
        },
        attributeLocations: {
          availability_zone: {
            path: 'variables.tf',
            line: 7,
            column: 3,
          },
          size: {
            path: 'variables.tf',
            line: 8,
            column: 3,
          },
          type: {
            path: 'variables.tf',
            line: 9,
            column: 3,
          },
        },
        attributes: {
          availability_zone: 'eu-west-1a',
          size: 25,
          type: '${' + 'var.volume_type}',
        },
      },
      {
        provider: 'aws',
        type: 'aws_instance',
        name: 'web',
        location: {
          path: 'variables.tf',
          line: 12,
          column: 1,
        },
        attributeLocations: {
          ami: {
            path: 'variables.tf',
            line: 13,
            column: 3,
          },
          instance_type: {
            path: 'variables.tf',
            line: 14,
            column: 3,
          },
        },
        attributes: {
          ami: 'ami-1234567890abcdef0',
          instance_type: 't3.micro',
        },
      },
    ]);
  });

  it('parses arbitrary aws resource types and ignores non-aws resources in the same file', async () => {
    const resourcePath = fileURLToPath(new URL('./fixtures/terraform/aws-mixed.tf', import.meta.url));
    const { resources } = await parseTerraform(resourcePath);

    expect(resources).toEqual([
      {
        provider: 'aws',
        type: 'aws_instance',
        name: 'web',
        location: {
          path: 'aws-mixed.tf',
          line: 1,
          column: 1,
        },
        attributeLocations: {
          ami: {
            path: 'aws-mixed.tf',
            line: 2,
            column: 3,
          },
          instance_type: {
            path: 'aws-mixed.tf',
            line: 3,
            column: 3,
          },
          tags: {
            path: 'aws-mixed.tf',
            line: 4,
            column: 3,
          },
        },
        attributes: {
          ami: 'ami-1234567890abcdef0',
          instance_type: 't3.micro',
          tags: {
            instance_type: 'not-the-top-level-field',
          },
        },
      },
      {
        provider: 'aws',
        type: 'aws_s3_bucket',
        name: 'logs',
        location: {
          path: 'aws-mixed.tf',
          line: 9,
          column: 1,
        },
        attributeLocations: {
          bucket: {
            path: 'aws-mixed.tf',
            line: 10,
            column: 3,
          },
        },
        attributes: {
          bucket: 'cloudburn-access-logs',
        },
      },
    ]);
  });

  it('auto-detects terraform resources from a .tf file', async () => {
    const resourcePath = fileURLToPath(new URL('./fixtures/terraform/ebs-gp2.tf', import.meta.url));
    const resources = await parseIaC(resourcePath);

    expect(resources).toEqual([
      {
        provider: 'aws',
        type: 'aws_ebs_volume',
        name: 'gp2_data',
        location: {
          path: 'ebs-gp2.tf',
          line: 1,
          column: 1,
        },
        attributeLocations: {
          availability_zone: {
            path: 'ebs-gp2.tf',
            line: 2,
            column: 3,
          },
          size: {
            path: 'ebs-gp2.tf',
            line: 3,
            column: 3,
          },
          type: {
            path: 'ebs-gp2.tf',
            line: 4,
            column: 3,
          },
        },
        attributes: {
          availability_zone: 'eu-west-1a',
          size: 100,
          type: 'gp2',
        },
      },
    ]);
  });

  it('does not expose malformed terraform source content in diagnostics', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-terraform-secret-'));
    const terraformPath = join(tempDirectory, 'secret.tf');
    const secret = 'super-secret-terraform-value';

    try {
      await writeFile(terraformPath, `resource "aws_ebs_volume" "broken" {\n  tags = [${secret}\n`);

      const result = await parseTerraform(terraformPath);

      expect(JSON.stringify(result.diagnostics)).not.toContain(secret);
      expect(JSON.stringify(result.diagnostics)).not.toContain(tempDirectory);
      expect(result.diagnostics[0]).not.toHaveProperty('details');
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });

  it('keeps valid terraform resources when a sibling terraform file has invalid syntax', async () => {
    const resourcePath = fileURLToPath(new URL('./fixtures/terraform/invalid-syntax', import.meta.url));
    const result = await parseTerraform(resourcePath);

    expect(result).toEqual({
      diagnostics: [
        {
          code: 'TERRAFORM_PARSE_ERROR',
          message: 'Skipped Terraform file broken.tf because it could not be parsed.',
          provider: 'aws',
          service: 'terraform',
          source: 'iac',
          status: 'skipped',
        },
      ],
      resources: [
        {
          provider: 'aws',
          type: 'aws_ebs_volume',
          name: 'gp2_sibling',
          location: {
            path: 'valid.tf',
            line: 1,
            column: 1,
          },
          attributeLocations: {
            availability_zone: {
              path: 'valid.tf',
              line: 2,
              column: 3,
            },
            size: {
              path: 'valid.tf',
              line: 3,
              column: 3,
            },
            type: {
              path: 'valid.tf',
              line: 4,
              column: 3,
            },
          },
          attributes: {
            availability_zone: 'eu-west-1a',
            size: 25,
            type: 'gp2',
          },
        },
      ],
    });
  });

  it('returns no autodetected resources for unsupported file extensions', async () => {
    const resourcePath = fileURLToPath(new URL('./fixtures/terraform/scan-dir/notes.txt', import.meta.url));
    const resources = await parseIaC(resourcePath);

    expect(resources).toEqual([]);
  });

  it('parses a cloudformation yaml resource and preserves raw intrinsic functions', async () => {
    const resourcePath = fileURLToPath(new URL('./fixtures/cloudformation/ebs-volume.yaml', import.meta.url));
    const { resources } = await parseCloudFormation(resourcePath);

    expect(resources).toEqual([
      {
        provider: 'aws',
        type: 'AWS::EC2::Volume',
        name: 'MyVolume',
        location: {
          path: 'ebs-volume.yaml',
          line: 3,
          column: 3,
        },
        attributeLocations: {
          Type: {
            path: 'ebs-volume.yaml',
            line: 4,
            column: 5,
          },
          Condition: {
            path: 'ebs-volume.yaml',
            line: 5,
            column: 5,
          },
          Properties: {
            path: 'ebs-volume.yaml',
            line: 6,
            column: 5,
          },
          'Properties.AvailabilityZone': {
            path: 'ebs-volume.yaml',
            line: 7,
            column: 7,
          },
          'Properties.Size': {
            path: 'ebs-volume.yaml',
            line: 8,
            column: 7,
          },
          'Properties.VolumeType': {
            path: 'ebs-volume.yaml',
            line: 9,
            column: 7,
          },
        },
        attributes: {
          Condition: 'CreateVolume',
          Properties: {
            AvailabilityZone: {
              Ref: 'AvailabilityZone',
            },
            Size: 100,
            VolumeType: 'gp2',
          },
        },
      },
    ]);
  });

  it('parses a cloudformation json resource', async () => {
    const resourcePath = fileURLToPath(new URL('./fixtures/cloudformation/ebs-volume.json', import.meta.url));
    const { resources } = await parseCloudFormation(resourcePath);

    expect(resources).toEqual([
      {
        provider: 'aws',
        type: 'AWS::EC2::Volume',
        name: 'MyVolume',
        location: {
          path: 'ebs-volume.json',
          line: 3,
          column: 5,
        },
        attributeLocations: {
          Type: {
            path: 'ebs-volume.json',
            line: 4,
            column: 7,
          },
          Properties: {
            path: 'ebs-volume.json',
            line: 5,
            column: 7,
          },
          'Properties.AvailabilityZone': {
            path: 'ebs-volume.json',
            line: 6,
            column: 9,
          },
          'Properties.Size': {
            path: 'ebs-volume.json',
            line: 7,
            column: 9,
          },
          'Properties.VolumeType': {
            path: 'ebs-volume.json',
            line: 8,
            column: 9,
          },
        },
        attributes: {
          Properties: {
            AvailabilityZone: {
              Ref: 'AvailabilityZone',
            },
            Size: 100,
            VolumeType: 'gp2',
          },
        },
      },
    ]);
  });

  it('returns no cloudformation resources for yaml files without a Resources section', async () => {
    const resourcePath = fileURLToPath(new URL('./fixtures/cloudformation/not-template.yaml', import.meta.url));
    const { resources } = await parseCloudFormation(resourcePath);

    expect(resources).toEqual([]);
  });

  it('preserves additional cloudformation short-form intrinsics as raw canonical objects', async () => {
    const resourcePath = fileURLToPath(new URL('./fixtures/cloudformation/intrinsics.yaml', import.meta.url));
    const { resources } = await parseCloudFormation(resourcePath);

    expect(resources).toEqual([
      {
        provider: 'aws',
        type: 'AWS::EC2::Volume',
        name: 'MyVolume',
        location: {
          path: 'intrinsics.yaml',
          line: 2,
          column: 3,
        },
        attributeLocations: {
          Type: {
            path: 'intrinsics.yaml',
            line: 3,
            column: 5,
          },
          Properties: {
            path: 'intrinsics.yaml',
            line: 4,
            column: 5,
          },
          'Properties.AvailabilityZone': {
            path: 'intrinsics.yaml',
            line: 5,
            column: 7,
          },
          'Properties.Encrypted': {
            path: 'intrinsics.yaml',
            line: 6,
            column: 7,
          },
          'Properties.KmsKeyId': {
            path: 'intrinsics.yaml',
            line: 7,
            column: 7,
          },
          'Properties.Tags': {
            path: 'intrinsics.yaml',
            line: 8,
            column: 7,
          },
          'Properties.VolumeType': {
            path: 'intrinsics.yaml',
            line: 11,
            column: 7,
          },
        },
        attributes: {
          Properties: {
            AvailabilityZone: {
              'Fn::GetAZs': '',
            },
            Encrypted: {
              'Fn::If': ['UseEncryption', true, false],
            },
            KmsKeyId: {
              'Fn::GetAtt': 'VolumeKey.Arn',
            },
            Tags: [
              {
                Key: 'Subnets',
                Value: {
                  'Fn::Cidr': ['10.0.0.0/16', 4, 8],
                },
              },
            ],
            VolumeType: 'gp2',
          },
        },
      },
      {
        provider: 'aws',
        type: 'AWS::CloudFormation::CustomResource',
        name: 'CustomThing',
        location: {
          path: 'intrinsics.yaml',
          line: 12,
          column: 3,
        },
        attributeLocations: {
          Type: {
            path: 'intrinsics.yaml',
            line: 13,
            column: 5,
          },
          Metadata: {
            path: 'intrinsics.yaml',
            line: 14,
            column: 5,
          },
        },
        attributes: {
          Metadata: {
            Macro: {
              'Fn::Transform': {
                Name: 'AWS::Include',
                Parameters: {
                  Location: 's3://bucket/snippet.yaml',
                },
              },
            },
          },
        },
      },
    ]);
  });

  it('does not expose malformed cloudformation source content in diagnostics', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-cloudformation-secret-'));
    const templatePath = join(tempDirectory, 'secret-template.yaml');
    const secret = 'super-secret-cloudformation-value';

    try {
      await writeFile(templatePath, `Resources:\n  Broken:\n    Type: AWS::EC2::Volume\n    Properties: [${secret}\n`);

      const result = await parseCloudFormation(templatePath);

      expect(JSON.stringify(result.diagnostics)).not.toContain(secret);
      expect(result.diagnostics[0]).not.toHaveProperty('details');
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });

  it('parses explicit cloudformation symlink file roots', async () => {
    const fixturePath = fileURLToPath(new URL('./fixtures/cloudformation/ebs-volume.yaml', import.meta.url));
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-cfn-root-symlink-'));

    try {
      const symlinkPath = join(tempDirectory, 'linked-template.yaml');

      await symlink(fixturePath, symlinkPath);

      const { resources } = await parseCloudFormation(symlinkPath);

      expect(resources).toEqual([
        {
          provider: 'aws',
          type: 'AWS::EC2::Volume',
          name: 'MyVolume',
          location: {
            path: 'linked-template.yaml',
            line: 3,
            column: 3,
          },
          attributeLocations: {
            Type: {
              path: 'linked-template.yaml',
              line: 4,
              column: 5,
            },
            Condition: {
              path: 'linked-template.yaml',
              line: 5,
              column: 5,
            },
            Properties: {
              path: 'linked-template.yaml',
              line: 6,
              column: 5,
            },
            'Properties.AvailabilityZone': {
              path: 'linked-template.yaml',
              line: 7,
              column: 7,
            },
            'Properties.Size': {
              path: 'linked-template.yaml',
              line: 8,
              column: 7,
            },
            'Properties.VolumeType': {
              path: 'linked-template.yaml',
              line: 9,
              column: 7,
            },
          },
          attributes: {
            Condition: 'CreateVolume',
            Properties: {
              AvailabilityZone: {
                Ref: 'AvailabilityZone',
              },
              Size: 100,
              VolumeType: 'gp2',
            },
          },
        },
      ]);
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });

  it('parses explicit cloudformation symlink directory roots', async () => {
    const targetDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-cfn-root-target-'));
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-cfn-root-dir-link-'));

    try {
      await writeFile(
        join(targetDirectory, 'template.yaml'),
        ['Resources:', '  Bucket:', '    Type: AWS::S3::Bucket', ''].join('\n'),
      );

      const symlinkPath = join(tempDirectory, 'linked-directory');

      await symlink(targetDirectory, symlinkPath);

      const { resources } = await parseCloudFormation(symlinkPath);

      expect(resources).toEqual([
        {
          provider: 'aws',
          type: 'AWS::S3::Bucket',
          name: 'Bucket',
          location: {
            path: 'template.yaml',
            line: 2,
            column: 3,
          },
          attributeLocations: {
            Type: {
              path: 'template.yaml',
              line: 3,
              column: 5,
            },
          },
          attributes: {},
        },
      ]);
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
      await rm(targetDirectory, { force: true, recursive: true });
    }
  });

  it('skips cloudformation symlink files', async () => {
    const fixturePath = fileURLToPath(new URL('./fixtures/cloudformation/ebs-volume.yaml', import.meta.url));
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-cfn-symlink-'));

    try {
      const symlinkPath = join(tempDirectory, 'template.yaml');

      await symlink(fixturePath, symlinkPath);

      const { resources } = await parseCloudFormation(tempDirectory);

      expect(resources).toEqual([]);
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });

  it('skips oversized cloudformation templates', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-cfn-size-'));

    try {
      const templatePath = join(tempDirectory, 'large-template.yaml');
      const filler = 'A'.repeat(6 * 1024 * 1024);

      await writeFile(
        templatePath,
        [
          'Resources:',
          '  HugeTemplate:',
          '    Type: AWS::S3::Bucket',
          '    Metadata:',
          `      Notes: ${filler}`,
          '',
        ].join('\n'),
      );

      const result = await parseCloudFormation(templatePath);

      expect(result).toEqual({
        diagnostics: [
          {
            code: 'CLOUDFORMATION_TEMPLATE_TOO_LARGE',
            details: expect.any(String),
            message: 'Skipped CloudFormation file large-template.yaml because it exceeds the 5 MiB size limit.',
            provider: 'aws',
            service: 'cloudformation',
            source: 'iac',
            status: 'skipped',
          },
        ],
        resources: [],
      });
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });

  it('auto-detects mixed terraform and cloudformation directories in stable order', async () => {
    const resourcePath = fileURLToPath(new URL('./fixtures/iac-mixed', import.meta.url));
    const resources = await parseIaC(resourcePath);

    expect(resources.map((resource) => `${resource.location?.path}:${resource.type}.${resource.name}`)).toEqual([
      'main.tf:aws_ebs_volume.gp2_logs',
      'template.yaml:AWS::EC2::Volume.MyVolume',
    ]);
  });

  it('keeps terraform resources when a sibling cloudformation template is invalid', async () => {
    const resourcePath = fileURLToPath(new URL('./fixtures/iac-invalid-cloudformation', import.meta.url));
    const result = await parseIaCWithDiagnostics(resourcePath);

    expect(result).toEqual({
      diagnostics: [
        {
          code: 'CLOUDFORMATION_PARSE_ERROR',
          message: 'Skipped CloudFormation file invalid-template.yaml because it could not be parsed.',
          provider: 'aws',
          service: 'cloudformation',
          source: 'iac',
          status: 'skipped',
        },
      ],
      resources: [
        {
          provider: 'aws',
          type: 'aws_ebs_volume',
          name: 'gp2_logs',
          location: {
            path: 'main.tf',
            line: 1,
            column: 1,
          },
          attributeLocations: {
            availability_zone: {
              path: 'main.tf',
              line: 2,
              column: 3,
            },
            size: {
              path: 'main.tf',
              line: 3,
              column: 3,
            },
            type: {
              path: 'main.tf',
              line: 4,
              column: 3,
            },
          },
          attributes: {
            availability_zone: 'eu-west-1a',
            size: 50,
            type: 'gp2',
          },
        },
      ],
    });
  });

  it('parses only the requested source kinds for dataset-driven static scans', async () => {
    const resourcePath = fileURLToPath(new URL('./fixtures/iac-mixed', import.meta.url));
    const resources = await parseIaC(resourcePath, {
      sourceKinds: ['terraform'],
    });

    expect(resources.map((resource) => `${resource.location?.path}:${resource.type}.${resource.name}`)).toEqual([
      'main.tf:aws_ebs_volume.gp2_logs',
    ]);
  });

  it('associates Terraform suppression comments only with their owning resource', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-terraform-suppressions-'));
    const terraformPath = join(tempDirectory, 'main.tf');

    try {
      await writeFile(
        terraformPath,
        `# cloudburn-ignore CLDBRN-AWS-EBS-1 legacy volume type
resource "aws_ebs_volume" "suppressed" {
  /* cloudburn-ignore-all approved exception */
  availability_zone = "eu-west-1a"
  type              = "gp2"
}

resource "aws_ebs_volume" "active" {
  availability_zone = "eu-west-1a"
  type              = "gp2"
}
`,
        'utf8',
      );

      const { resources } = await parseTerraform(terraformPath);

      expect(resources[0]).toMatchObject({
        name: 'suppressed',
        suppressions: [
          { kind: 'rule', reason: 'legacy volume type', ruleId: 'CLDBRN-AWS-EBS-1' },
          { kind: 'all', reason: 'approved exception' },
        ],
      });
      expect(resources[1]).not.toHaveProperty('suppressions');
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });

  it('does not parse Terraform block-comment syntax inside a quoted string as a suppression', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-terraform-suppression-string-'));
    const terraformPath = join(tempDirectory, 'main.tf');

    try {
      await writeFile(
        terraformPath,
        `resource "aws_ebs_volume" "active" {
  availability_zone = "eu-west-1a"
  description       = "/* cloudburn-ignore-all this is data, not a comment */"
  type              = "gp2"
}
`,
        'utf8',
      );

      const { resources } = await parseTerraform(terraformPath);

      expect(resources[0]).not.toHaveProperty('suppressions');
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });

  it('keeps suppression scope intact when a Terraform block comment contains braces', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-terraform-suppression-braces-'));
    const terraformPath = join(tempDirectory, 'main.tf');

    try {
      await writeFile(
        terraformPath,
        `resource "aws_ebs_volume" "suppressed" {
  /* Documentation with a closing brace: } */
  # cloudburn-ignore CLDBRN-AWS-EBS-1 approved exception
  availability_zone = "eu-west-1a"
  type              = "gp2"
}
`,
        'utf8',
      );

      const { resources } = await parseTerraform(terraformPath);

      expect(resources[0]).toMatchObject({
        suppressions: [{ kind: 'rule', reason: 'approved exception', ruleId: 'CLDBRN-AWS-EBS-1' }],
      });
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });

  it('does not parse Terraform heredoc content as a suppression comment', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-terraform-suppression-heredoc-'));
    const terraformPath = join(tempDirectory, 'main.tf');

    try {
      await writeFile(
        terraformPath,
        `resource "aws_instance" "active" {
  instance_type = "c6i.large"
  user_data = <<-SCRIPT
    # cloudburn-ignore-all this is shell data, not an IaC comment
    echo "}"
  SCRIPT
}
`,
        'utf8',
      );

      const { resources } = await parseTerraform(terraformPath);

      expect(resources[0]).not.toHaveProperty('suppressions');
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });

  it('does not attribute a boundary-line Terraform suppression to the resource below it', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-terraform-suppression-boundary-'));
    const terraformPath = join(tempDirectory, 'main.tf');

    try {
      await writeFile(
        terraformPath,
        `resource "aws_ebs_volume" "suppressed" {
  availability_zone = "eu-west-1a"
  type              = "gp2"
} # cloudburn-ignore-all approved exception
resource "aws_ebs_volume" "active" {
  availability_zone = "eu-west-1a"
  type              = "gp2"
}
`,
        'utf8',
      );

      const { resources } = await parseTerraform(terraformPath);

      expect(resources[0]).toMatchObject({
        name: 'suppressed',
        suppressions: [{ kind: 'all', reason: 'approved exception' }],
      });
      expect(resources[1]).toMatchObject({ name: 'active' });
      expect(resources[1]).not.toHaveProperty('suppressions');
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });

  it('attributes a standalone comment between Terraform resources to the resource below it', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-terraform-suppression-standalone-'));
    const terraformPath = join(tempDirectory, 'main.tf');

    try {
      await writeFile(
        terraformPath,
        `resource "aws_ebs_volume" "active" {
  availability_zone = "eu-west-1a"
  type              = "gp2"
}
# cloudburn-ignore-all approved exception
resource "aws_ebs_volume" "suppressed" {
  availability_zone = "eu-west-1a"
  type              = "gp2"
}
`,
        'utf8',
      );

      const { resources } = await parseTerraform(terraformPath);

      expect(resources[0]).toMatchObject({ name: 'active' });
      expect(resources[0]).not.toHaveProperty('suppressions');
      expect(resources[1]).toMatchObject({
        name: 'suppressed',
        suppressions: [{ kind: 'all', reason: 'approved exception' }],
      });
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });

  it('associates CloudFormation YAML suppression comments only with their owning resource', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-cloudformation-suppressions-'));
    const templatePath = join(tempDirectory, 'template.yaml');

    try {
      await writeFile(
        templatePath,
        `Resources:
  # cloudburn-ignore CLDBRN-AWS-EBS-1 legacy volume type
  SuppressedVolume:
    Type: AWS::EC2::Volume
    # cloudburn-ignore-all approved exception
    Properties:
      AvailabilityZone: eu-west-1a
      VolumeType: gp2
  ActiveVolume:
    Type: AWS::EC2::Volume
    Properties:
      AvailabilityZone: eu-west-1a
      VolumeType: gp2
`,
        'utf8',
      );

      const { resources } = await parseCloudFormation(templatePath);

      expect(resources[0]).toMatchObject({
        name: 'SuppressedVolume',
        suppressions: [
          { kind: 'rule', reason: 'legacy volume type', ruleId: 'CLDBRN-AWS-EBS-1' },
          { kind: 'all', reason: 'approved exception' },
        ],
      });
      expect(resources[1]).not.toHaveProperty('suppressions');
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });

  it('does not attribute a boundary-line CloudFormation suppression to the resource below it', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-cloudformation-suppression-boundary-'));
    const templatePath = join(tempDirectory, 'template.yaml');

    try {
      await writeFile(
        templatePath,
        `Resources:
  SuppressedVolume:
    Type: AWS::EC2::Volume
    Properties:
      AvailabilityZone: eu-west-1a
      VolumeType: gp2 # cloudburn-ignore-all approved exception
  ActiveVolume:
    Type: AWS::EC2::Volume
    Properties:
      AvailabilityZone: eu-west-1a
      VolumeType: gp2
`,
        'utf8',
      );

      const { resources } = await parseCloudFormation(templatePath);

      expect(resources[0]).toMatchObject({
        name: 'SuppressedVolume',
        suppressions: [{ kind: 'all', reason: 'approved exception' }],
      });
      expect(resources[1]).toMatchObject({ name: 'ActiveVolume' });
      expect(resources[1]).not.toHaveProperty('suppressions');
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });

  it('does not parse CloudFormation YAML block scalar content as a suppression comment', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-cloudformation-suppression-scalar-'));
    const templatePath = join(tempDirectory, 'template.yaml');

    try {
      await writeFile(
        templatePath,
        `Resources:
  ActiveInstance:
    Type: AWS::EC2::Instance
    Properties:
      InstanceType: c6i.large
      UserData: |
        # cloudburn-ignore-all this is shell data, not a YAML comment
        echo ok
`,
        'utf8',
      );

      const { resources } = await parseCloudFormation(templatePath);

      expect(resources[0]).not.toHaveProperty('suppressions');
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });

  it('keeps suppression comments after apostrophes in CloudFormation plain scalars', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-cloudformation-suppression-apostrophe-'));
    const templatePath = join(tempDirectory, 'template.yaml');

    try {
      await writeFile(
        templatePath,
        `Description: It's a legacy stack
Resources:
  # cloudburn-ignore CLDBRN-AWS-EBS-1 approved legacy volume
  SuppressedVolume:
    Type: AWS::EC2::Volume
    Properties:
      AvailabilityZone: eu-west-1a
      VolumeType: gp2
`,
        'utf8',
      );

      const { resources } = await parseCloudFormation(templatePath);

      expect(resources[0]).toMatchObject({
        name: 'SuppressedVolume',
        suppressions: [{ kind: 'rule', reason: 'approved legacy volume', ruleId: 'CLDBRN-AWS-EBS-1' }],
      });
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });

  it('does not parse CloudFormation multi-line quoted scalar content as a suppression comment', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-cloudformation-suppression-quoted-'));
    const templatePath = join(tempDirectory, 'template.yaml');

    try {
      await writeFile(
        templatePath,
        `Resources:
  ActiveInstance:
    Type: AWS::EC2::Instance
    Properties:
      InstanceType: c6i.large
      UserData: "line one
        # cloudburn-ignore-all this is quoted data, not a YAML comment
        line three"
`,
        'utf8',
      );

      const { resources } = await parseCloudFormation(templatePath);

      expect(resources[0]).not.toHaveProperty('suppressions');
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });
});

describe('extractYamlSuppressionComments', () => {
  it('keeps suppression comments after long anchor and tag runs in YAML plain scalars', async () => {
    const tempDirectory = await mkdtemp(join(tmpdir(), 'cloudburn-cloudformation-suppression-redos-'));
    const templatePath = join(tempDirectory, 'template.yaml');

    try {
      await writeFile(
        templatePath,
        `Description: Notes, ${'&'.repeat(5_000)} x "y"
Metadata:
  Tags: Notes, ${'!'.repeat(5_000)} x "y"
Resources:
  # cloudburn-ignore CLDBRN-AWS-EBS-1 approved legacy volume
  SuppressedVolume:
    Type: AWS::EC2::Volume
    Properties:
      AvailabilityZone: eu-west-1a
      VolumeType: gp2
`,
        'utf8',
      );

      const { resources } = await parseCloudFormation(templatePath);

      expect(resources[0]).toMatchObject({
        name: 'SuppressedVolume',
        suppressions: [{ kind: 'rule', reason: 'approved legacy volume', ruleId: 'CLDBRN-AWS-EBS-1' }],
      });
    } finally {
      await rm(tempDirectory, { force: true, recursive: true });
    }
  });

  it('treats long anchor and tag runs before a quote as YAML node properties', () => {
    const anchors = `Value: ${'&'.repeat(5_000)} "data # cloudburn-ignore-all quoted" # cloudburn-ignore-all real`;
    const tags = `Value: ${'!'.repeat(5_000)} &anchor "data # cloudburn-ignore-all quoted" # cloudburn-ignore-all real`;

    for (const line of [anchors, tags]) {
      expect(extractYamlSuppressionComments(line, 'template.yaml')).toEqual([
        { line: 1, suppression: { kind: 'all', location: expect.anything(), reason: 'real' } },
      ]);
    }
  });

  it('treats quotes after a bare sequence indicator as YAML quoted scalars', () => {
    expect(
      extractYamlSuppressionComments(
        `Values:
  - "data # cloudburn-ignore-all quoted"
  - - !Ref "nested # cloudburn-ignore-all quoted"
`,
        'template.yaml',
      ),
    ).toEqual([]);
  });

  it('keeps suppression comments after a dash and quote inside a YAML plain scalar', () => {
    expect(
      extractYamlSuppressionComments(
        `Description: Notes, - "unterminated
Resources:
  # cloudburn-ignore-all approved exception
`,
        'template.yaml',
      ),
    ).toEqual([{ line: 3, suppression: { kind: 'all', location: expect.anything(), reason: 'approved exception' } }]);
  });

  it('scans long lines with many quotes and whitespace-padded directives in linear time', () => {
    const contents = [
      `Value: ${'x "'.repeat(100_000)}`,
      `# cloudburn-ignore-all${' '.repeat(100_000)}a\u2028x`,
      `# cloudburn-ignore CLDBRN-AWS-EBS-1${' '.repeat(100_000)}a\u2028x`,
    ].join('\n');

    const startedAt = performance.now();
    const comments = extractYamlSuppressionComments(contents, 'template.yaml');

    expect(performance.now() - startedAt).toBeLessThan(1_000);
    expect(comments.map(({ suppression }) => suppression)).toMatchObject([
      { kind: 'all', reason: 'a\u2028x' },
      { kind: 'rule', reason: 'a\u2028x', ruleId: 'CLDBRN-AWS-EBS-1' },
    ]);
  });
});
