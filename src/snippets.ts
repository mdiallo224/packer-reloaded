import * as vscode from "vscode";

// Packer template snippets
export const PACKER_SNIPPETS: Record<string, vscode.SnippetString> = {
  // Basic build template
  "basic-build": new vscode.SnippetString(
    "build {\n  name = \"$1\"\n\n  source \"$2\" \"$3\" {\n    $4\n  }\n\n  provisioner \"$5\" {\n    $6\n  }\n}"
  ),

  // Amazon-EBS builder with common settings
  "amazon-ebs": new vscode.SnippetString(
    "source \"amazon-ebs\" \"$1\" {\n  ami_name        = \"$2\"\n  region          = \"$3\"\n  instance_type   = \"$4\"\n  source_ami      = \"$5\"\n  ssh_username    = \"$6\"\n  ssh_timeout     = \"5m\"\n\n  tags = {\n    Name        = \"$7\"\n    CreatedBy   = \"Packer\"\n    Environment = \"$8\"\n  }\n}\n\nbuild {\n  name = \"$1\"\n\n  source \"amazon-ebs.$1\" {\n    ami_name = \"$2\"\n  }\n\n  provisioner \"shell\" {\n    inline = [\n      \"sudo yum update -y\",\n      \"sudo yum install -y $9\",\n    ]\n  }\n}"
  ),

  // Ansible provisioner configuration
  "ansible-provisioner": new vscode.SnippetString(
    "provisioner \"ansible\" {\n  playbook_files      = [\"$1\"]\n  inventory_file      = \"$2\"\n  extra_arguments     = [\"--tags\", \"$3\"]\n  user                = \"$4\"\n  ansible_env_vars    = [\"ANSIBLE_HOST_KEY_CHECKING=false\"]\n}"
  ),

  // Ansible-local provisioner
  "ansible-local": new vscode.SnippetString(
    "provisioner \"ansible-local\" {\n  playbook_files = [\"$1\"]\n  inventory_file = \"$2\"\n  extra_arguments = [\"--tags\", \"$3\"]\n  guest_temp_dir = \"/tmp/ansible\"\n  host_temp_dir  = \"/tmp/ansible-host\"\n}"
  ),

  // Local variables and outputs
  "locals-outputs": new vscode.SnippetString(
    "locals {\n  common_tags = {\n    Project     = \"$1\"\n    Environment = \"$2\"\n    Owner       = \"$3\"\n  }\n}\n\noutput \"ami_id\" {\n  value = \"$4\"\n  description = \"The ID of the AMI\"\n}\n\noutput \"region\" {\n  value = \"$5\"\n  description = \"The region where the AMI is created\"\n}"
  ),

  // Data source template
  "data-source": new vscode.SnippetString(
    "data \"amazon-ami\" \"$1\" {\n  filters {\n    name   = \"name\"\n    values = [\"$2\"]\n  }\n\n  owners      = [\"$3\"]\n  most_recent = true\n  region      = \"$4\"\n}\n\nbuild {\n  name = \"$5\"\n\n  source \"amazon-ebs\" \"$6\" {\n    source_ami = \"$7\"\n    region     = \"$4\"\n  }\n}"
  ),

  // Full Packer template with HCP registry
  "full-template": new vscode.SnippetString(
    "packer {\n  required_plugins {\n    amazon = {\n      version = \">= $1\"\n      source  = \"github.com/hashicorp/amazon\"\n    }\n  }\n}\n\nvariable \"region\" {\n  type    = string\n  default = \"$2\"\n}\n\nlocals {\n  timestamp = regex_replace(timestamp(), \"[^\\\\w]\", \"-\")\n}\n\nsource \"amazon-ebs\" \"$3\" {\n  ami_name        = \"$4\"\n  region          = var.region\n  instance_type   = \"$5\"\n  source_ami      = \"$6\"\n  ssh_username    = \"$7\"\n\n  tags = {\n    Name        = \"$4\"\n    CreatedBy   = \"Packer\"\n    Environment = \"$8\"\n  }\n\n  hcp_packer_registry {\n    bucket_name = \"$9\"\n    description = \"$10\"\n  }\n}\n\nbuild {\n  name = \"$3\"\n\n  source \"amazon-ebs.$3\" {\n    ami_name = \"$4\"\n  }\n\n  provisioner \"shell\" {\n    inline = [\n      \"sudo yum update -y\",\n      \"sudo yum install -y $11\",\n    ]\n  }\n\n  post-processor \"shell-local\" {\n    inline = [\"echo 'Build complete!'\"]\n  }\n}"
  ),

  // File builder
  "file-builder": new vscode.SnippetString(
    "source \"file\" \"$1\" {\n  source      = \"$2\"\n  destination = \"$3\"\n}\n\nbuild {\n  name = \"$1\"\n\n  source \"file.$1\" {}\n}"
  ),

  // Docker builder
  "docker-builder": new vscode.SnippetString(
    "source \"docker\" \"$1\" {\n  image      = \"$2\"\n  commit     = true\n  changes = [\n    \"CMD [\\\"/bin/sh\\\", \\\"-c\\\", \\\"echo Hello Packer\\\"]\"\n  ]\n}\n\nbuild {\n  name = \"$1\"\n\n  source \"docker.$1\" {}\n\n  provisioner \"shell\" {\n    inline = [\"apt-get update && apt-get install -y $2\"]\n  }\n}"
  ),
};

// Get all snippet names
export function getSnippetNames(): string[] {
  return Object.keys(PACKER_SNIPPETS);
}

// Get a specific snippet by name
export function getSnippet(name: string): vscode.SnippetString | undefined {
  return PACKER_SNIPPETS[name];
}
