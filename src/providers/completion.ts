import * as vscode from "vscode";

// Block types
const BLOCK_TYPES = [
  "build",
  "source",
  "provisioner",
  "variable",
  "locals",
  "data",
  "local",
  "dynamic",
];

// Builder names
const BUILDER_NAMES = [
  "amazon-ebs",
  "amazon-chroot",
  "amazon-instance",
  "azure-arm",
  "azure-chroot",
  "azure-compute",
  "cloudstack",
  "digitalocean",
  "docker",
  "file",
  "googlecompute",
  "hcloud",
  "hyperv-iso",
  "hyperv-vm",
  "lxc",
  "openstack",
  "oracle-oci",
  "parallels-iso",
  "parallels-pvm",
  "proxmox",
  "qemu",
  "tencentcloud-cvm",
  "vagrant",
  "virtualbox-iso",
  "virtualbox-ovf",
  "vmware-iso",
  "vmware-vmx",
];

// Provisioner names
const PROVISIONER_NAMES = [
  "ansible",
  "ansible-local",
  "chef-client",
  "chef-solo",
  "chef-zero",
  "converge",
  "file",
  "powershell",
  "salt-masterless",
  "shell",
  "shell-local",
];

// Context variables
const CONTEXT_VARS = ["build", "packer", "path", "source"];

// Attribute names for each block type
const BLOCK_ATTRIBUTES: Record<string, string[]> = {
  build: [
    "name",
    "type",
    "source",
    "provisioner",
    "post-processor",
    "error-cleanup-provisioner",
  ],
  source: ["type", "name", "ami_name", "region", "instance_type"],
  provisioner: [
    "type",
    "inline",
    "script",
    "execute_command",
    "env",
    "override",
  ],
  variable: ["type", "default", "description", "validation"],
  locals: [],
  data: ["type", "name", "source", "filter", "ids"],
  local: [],
  dynamic: ["iterator", "content"],
};

// Builder-specific attributes
const BUILDER_ATTRIBUTES: Record<string, string[]> = {
  "amazon-ebs": [
    "access_key",
    "secret_key",
    "token",
    "region",
    "ami_name",
    "instance_type",
    "source_ami",
    "ssh_username",
    "ssh_timeout",
    "ami_regions",
    "ami_description",
    "ami_groups",
    "ami_users",
    "skip_create_ami",
    "tags",
  ],
  file: ["source", "destination", "direction", "content", "chmod"],
  ansible: [
    "playbook_files",
    "playbook_path",
    "inventory_file",
    "extra_arguments",
    "user",
    "port",
    "host_fingerprint",
    "ansible_env",
  ],
  "ansible-local": [
    "playbook_files",
    "playbook_path",
    "inventory_file",
    "extra_arguments",
    "guest_temp_dir",
    "host_temp_dir",
  ],
};

// Provisioner-specific attributes
const PROVISIONER_ATTRIBUTES: Record<string, string[]> = {
  ansible: [
    "playbook_files",
    "playbook_path",
    "inventory_file",
    "extra_arguments",
    "user",
    "port",
    "host_fingerprint",
    "ansible_env",
    "group_vars",
    "host_vars",
  ],
  "ansible-local": [
    "playbook_files",
    "playbook_path",
    "inventory_file",
    "extra_arguments",
    "guest_temp_dir",
    "host_temp_dir",
  ],
  shell: [
    "inline",
    "script",
    "scripts",
    "execute_command",
    "environment_vars",
    "environment_var_file",
    "override",
  ],
  "shell-local": [
    "inline",
    "script",
    "scripts",
    "execute_command",
    "environment_vars",
    "environment_var_file",
    "override",
  ],
  file: ["source", "destination", "direction", "content", "chmod"],
  powershell: [
    "inline",
    "script",
    "scripts",
    "execute_command",
    "environment_vars",
    "environment_var_file",
    "use_psrpc",
  ],
  "chef-client": [
    "run_list",
    "recipe_url",
    "node_name",
    "server_url",
    "client_key",
    "client_rb",
    "environment",
    "json",
    "data_bags_path",
    "environments_path",
    "roles_path",
    "provisioner_version",
    "skip_install",
    "chef_logging",
    "chef_log_level",
    "extra_arguments",
    "reboot",
    "reboot_timeout",
    "chef_exit_code",
    "force_formatter",
    "http_timeout",
    "use_sudo",
  ],
  "chef-solo": [
    "run_list",
    "recipe_url",
    "node_name",
    "json",
    "data_bags_path",
    "environments_path",
    "roles_path",
    "provisioner_version",
    "skip_install",
    "chef_log_level",
    "extra_arguments",
    "http_timeout",
    "use_sudo",
  ],
  converge: [
    "playbook_files",
    "inventory_file",
    "extra_arguments",
    "user",
    "port",
  ],
  "salt-masterless": [
    "minion_config",
    "top_file",
    "file_roots",
    " Pillar_data",
    "minion_key",
    "minion_public_key",
    "salt_copy_filter",
    "use_sudo",
    "salt_call_args",
  ],
  "chef-zero": [
    "run_list",
    "recipe_url",
    "node_name",
    "json",
    "data_bags_path",
    "environments_path",
    "roles_path",
    "provisioner_version",
    "skip_install",
    "chef_log_level",
    "extra_arguments",
    "reboot",
    "reboot_timeout",
    "chef_exit_code",
    "http_timeout",
    "use_sudo",
  ],
};

// Get all available attributes for a block type
function getAttributesForBlock(blockType: string, blockName?: string): string[] {
  const baseAttrs = BLOCK_ATTRIBUTES[blockType] || [];
  
  // Add builder-specific attributes if this is a source block with a builder name
  if (blockType === "source" && blockName && BUILDER_ATTRIBUTES[blockName]) {
    return [...baseAttrs, ...BUILDER_ATTRIBUTES[blockName]];
  }
  
  // Add provisioner-specific attributes if this is a provisioner block
  if (blockType === "provisioner" && blockName && PROVISIONER_ATTRIBUTES[blockName]) {
    return [...baseAttrs, ...PROVISIONER_ATTRIBUTES[blockName]];
  }
  
  return baseAttrs;
}

export class PackerCompletionProvider implements vscode.CompletionItemProvider {
  private getWordBeforePosition(document: vscode.TextDocument, position: vscode.Position): string {
    const line = document.lineAt(position.line).text;
    const textBeforeCursor = line.substring(0, position.character);
    const match = textBeforeCursor.match(/(\w*)$/);
    return match ? match[1] : "";
  }

  private getCurrentBlockType(
    document: vscode.TextDocument,
    position: vscode.Position
  ): { type: string; name: string | null } | null {
    // Look backwards to find the current block type
    for (let line = position.line; line >= 0; line--) {
      const lineText = document.lineAt(line).text.trim();
      const match = lineText.match(/^(\w+)\s*["']?([\w-]+)?["']?\s*\{?/);
      if (match) {
        const blockType = match[1];
        if (BLOCK_TYPES.includes(blockType)) {
          return {
            type: blockType,
            name: match[2] || null,
          };
        }
      }
      // Stop if we hit a closing brace at column 0 (end of block)
      if (lineText === "}" && line < position.line) {
        break;
      }
    }
    return null;
  }

  private getBlockNameAtPosition(
    document: vscode.TextDocument,
    position: vscode.Position
  ): string | null {
    const line = document.lineAt(position.line).text;
    const match = line.match(/["']?([\w-]+)["']?\s*\{/);
    return match ? match[1] : null;
  }

  provideCompletionItems(
    document: vscode.TextDocument,
    position: vscode.Position,
    _token: vscode.CancellationToken,
    _context: vscode.CompletionContext
  ): vscode.ProviderResult<vscode.CompletionItem[] | vscode.CompletionList> {
    const wordBeforePosition = this.getWordBeforePosition(document, position);
    const currentBlock = this.getCurrentBlockType(document, position);
    const currentBlockName = this.getBlockNameAtPosition(document, position);

    const suggestions: vscode.CompletionItem[] = [];

    // If we're at the start of a line or after whitespace, suggest block types
    if (wordBeforePosition === "" || position.character === 0) {
      for (const blockType of BLOCK_TYPES) {
        const item = new vscode.CompletionItem(blockType, vscode.CompletionItemKind.Keyword);
        item.insertText = new vscode.SnippetString(`${blockType} "$1" {\n  $2\n}`);
        item.detail = "Packer block type";
        item.documentation = `A ${blockType} block defines a ${blockType} configuration in Packer.`;
        suggestions.push(item);
      }
    }
    // If we're inside a block, suggest attributes
    else if (currentBlock) {
      const attrs = getAttributesForBlock(currentBlock.type, currentBlock.name || undefined);
      
      for (const attr of attrs) {
        const item = new vscode.CompletionItem(attr, vscode.CompletionItemKind.Property);
        item.detail = `${currentBlock.type} attribute`;
        item.documentation = `Attribute for ${currentBlock.type} block`;
        suggestions.push(item);
      }

      // Suggest builder names for source blocks
      if (currentBlock.type === "source") {
        for (const builder of BUILDER_NAMES) {
          const item = new vscode.CompletionItem(builder, vscode.CompletionItemKind.EnumMember);
          item.detail = "Builder type";
          item.documentation = `Packer builder: ${builder}`;
          suggestions.push(item);
        }
      }

      // Suggest provisioner names for provisioner blocks
      if (currentBlock.type === "provisioner") {
        for (const prov of PROVISIONER_NAMES) {
          const item = new vscode.CompletionItem(prov, vscode.CompletionItemKind.EnumMember);
          item.detail = "Provisioner type";
          item.documentation = `Packer provisioner: ${prov}`;
          suggestions.push(item);
        }
      }
    }

    // Suggest context variables
    if (wordBeforePosition.startsWith("build") || 
        wordBeforePosition.startsWith("packer") || 
        wordBeforePosition.startsWith("path") || 
        wordBeforePosition.startsWith("source")) {
      for (const ctxVar of CONTEXT_VARS) {
        if (ctxVar.startsWith(wordBeforePosition)) {
          const item = new vscode.CompletionItem(ctxVar, vscode.CompletionItemKind.Variable);
          item.detail = "Context variable";
          item.documentation = `Packer context variable: ${ctxVar}`;
          suggestions.push(item);
        }
      }
    }

    return suggestions.length > 0 ? suggestions : undefined;
  }

  resolveCompletionItem?(
    item: vscode.CompletionItem,
    _token: vscode.CancellationToken
  ): vscode.ProviderResult<vscode.CompletionItem> {
    return item;
  }
}
