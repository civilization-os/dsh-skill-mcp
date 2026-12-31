window.__ModuleLoader__.load({id:"@civilization/deepseek-harness-skill-mcp",factory:(require)=>{
var module={exports:{}};var exports=module.exports;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.jsx
var index_exports = {};
__export(index_exports, {
  McpSection: () => McpSection,
  SkillMcpIcon: () => SkillMcpIcon,
  SkillMcpPage: () => SkillMcpPage,
  SkillSection: () => SkillSection,
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);
var import_react = require("react");

// src/client/controller.js
var skillCatalogMutations = /* @__PURE__ */ new Set([
  "add-skill",
  "update-skill-source",
  "create-skill",
  "update-skill",
  "delete-skill",
  "set-skill-invocation"
]);
function refreshesSlashCatalog(endpoint, options = {}) {
  return options.refreshSlashCatalog === true || skillCatalogMutations.has(endpoint);
}
var ExtensionsController = class {
  state = { extensions: [], sources: [], skills: [], revision: "", loading: false, saving: false, error: "", saved: false };
  listeners = /* @__PURE__ */ new Set();
  lifetime = new AbortController();
  generation = 0;
  silentPending = false;
  constructor(call) {
    this.call = call;
  }
  getSnapshot = () => this.state;
  subscribe = (listener) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };
  publish(patch) {
    if (this.lifetime.signal.aborted) return;
    this.state = { ...this.state, ...patch };
    for (const listener of this.listeners) listener();
  }
  async request(endpoint, args = {}, options = {}) {
    if (this.state.saving || this.lifetime.signal.aborted) return false;
    const silent = endpoint === "list" && options.silent === true;
    if (silent && (this.state.loading || this.silentPending)) return false;
    if (silent) this.silentPending = true;
    const generation = ++this.generation;
    const saving = endpoint !== "list";
    if (!silent) this.publish({ loading: !saving, saving, error: "", saved: false });
    try {
      const result = await this.call(endpoint, { ...args, revision: this.state.revision }, this.lifetime.signal);
      if (this.lifetime.signal.aborted || generation !== this.generation) return false;
      if (!result.ok) {
        if (!silent) this.publish({ error: result.error.code === "extensions/conflict" ? "conflict" : "failed", loading: false, saving: false });
        return false;
      }
      this.publish(silent ? result.value : { ...result.value, loading: false, saving: false, saved: saving });
      return true;
    } catch {
      if (!silent && generation === this.generation) this.publish({ error: "failed", loading: false, saving: false });
      return false;
    } finally {
      if (silent) this.silentPending = false;
    }
  }
  dispose() {
    this.lifetime.abort();
    this.listeners.clear();
  }
};

// src/client/locales.js
var zh = {
  panel: "\u6280\u80FD\u4E0E MCP",
  panelTitle: "\u6280\u80FD\u4E0E MCP",
  panelIntro: "\u7EDF\u4E00\u7BA1\u7406\u672C\u5730 Skill \u6280\u80FD\u5E93\u4E0E\u5916\u90E8 MCP \u5DE5\u5177\u670D\u52A1\u3002",
  navSkill: "Skills",
  navMcp: "MCP",
  skillIntro: "\u914D\u7F6E\u672C\u5730 Skill \u8DEF\u5F84\u5E76\u7BA1\u7406\u6BCF\u4E2A\u6280\u80FD\u7684\u5185\u5BB9\u4E0E\u8C03\u7528\u6743\u9650\u3002",
  mcpIntro: "\u8FDE\u63A5\u5916\u90E8\u5DE5\u5177\u670D\u52A1\u5668\uFF0C\u7BA1\u7406\u4F20\u8F93\u534F\u8BAE\u4E0E\u81EA\u52A8\u91CD\u8FDE\u7B56\u7565\u3002",
  skills: "Skill \u8DEF\u5F84",
  mcp: "MCP \u670D\u52A1\u5668",
  refresh: "\u5237\u65B0",
  add: "\u6DFB\u52A0\u8DEF\u5F84",
  addMcp: "\u6DFB\u52A0\u670D\u52A1\u5668",
  newSkill: "\u65B0\u5EFA Skill",
  emptySkills: "\u8FD8\u6CA1\u6709\u914D\u7F6E Skill \u8DEF\u5F84",
  emptySkillsHint: "\u6DFB\u52A0\u4E00\u4E2A\u672C\u5730\u76EE\u5F55\uFF0C\u5176\u5B50\u76EE\u5F55\u4E2D\u7684 SKILL.md \u4F1A\u81EA\u52A8\u88AB\u8BC6\u522B\u4E3A\u6280\u80FD\u3002",
  emptyMcp: "\u8FD8\u6CA1\u6709\u8FDE\u63A5 MCP \u670D\u52A1\u5668",
  emptyMcpHint: "\u901A\u8FC7\u672C\u5730 stdio \u547D\u4EE4\u6216 Streamable HTTP / SSE \u5730\u5740\u63A5\u5165\u5916\u90E8\u5DE5\u5177\u3002",
  emptyMcpFilter: "\u6CA1\u6709\u5339\u914D\u7684 MCP \u670D\u52A1\u5668",
  emptyMcpFilterHint: "\u5C1D\u8BD5\u5207\u6362\u72B6\u6001\u7B5B\u9009\u6216\u6E05\u9664\u641C\u7D22\u8BCD\u3002",
  id: "\u6807\u8BC6",
  idPlaceholder: "\u4F8B\u5982\uFF1Agithub-tools",
  directory: "Skill \u8DEF\u5F84",
  directoryPlaceholder: "\u4F8B\u5982\uFF1AD:\\my-skills",
  transport: "\u4F20\u8F93\u534F\u8BAE",
  stdio: "stdio",
  http: "Streamable HTTP",
  sse: "SSE\uFF08\u65E7\u7248\uFF09",
  command: "\u547D\u4EE4",
  commandPlaceholder: "\u4F8B\u5982\uFF1Anode",
  args: "\u53C2\u6570\uFF08\u6BCF\u884C\u4E00\u4E2A\uFF09",
  argsPlaceholder: "\u4F8B\u5982\uFF1A\nD:/servers/example/server.js",
  cwd: "\u5DE5\u4F5C\u76EE\u5F55\uFF08\u53EF\u9009\uFF09",
  cwdPlaceholder: "\u4F8B\u5982\uFF1AD:/servers/example",
  url: "\u670D\u52A1\u5668\u5730\u5740",
  urlPlaceholder: "http://127.0.0.1:9000/mcp",
  cancel: "\u53D6\u6D88",
  save: "\u6DFB\u52A0",
  saveChanges: "\u4FDD\u5B58\u4FEE\u6539",
  create: "\u521B\u5EFA",
  edit: "\u7F16\u8F91",
  delete: "\u5220\u9664",
  copy: "\u590D\u5236",
  copied: "\u5DF2\u590D\u5236",
  confirmDelete: "\u786E\u8BA4\u5220\u9664",
  deleting: "\u5220\u9664\u4E2D\u2026",
  saving: "\u4FDD\u5B58\u4E2D\u2026",
  loading: "\u52A0\u8F7D\u4E2D\u2026",
  deleteExtensionTitle: "\u79FB\u9664 Skill \u8DEF\u5F84",
  deleteMcpTitle: "\u5220\u9664 MCP \u670D\u52A1\u5668",
  deleteSkillTitle: "\u6C38\u4E45\u5220\u9664 Skill",
  deleteExtensionConfirm: "\u5C06\u4ECE\u914D\u7F6E\u4E2D\u79FB\u9664\u201C{name}\u201D\uFF0C\u78C1\u76D8\u4E0A\u7684 Skill \u6587\u4EF6\u4E0D\u4F1A\u88AB\u5220\u9664\u3002",
  deleteMcpConfirm: "\u5C06\u5220\u9664 MCP \u670D\u52A1\u5668\u201C{name}\u201D\u53CA\u5176\u8FDE\u63A5\u914D\u7F6E\u3002",
  deleteSkillConfirm: "\u5C06\u6C38\u4E45\u5220\u9664\u201C{name}\u201D\u53CA\u5176\u76EE\u5F55\u5185\u7684\u6240\u6709\u8D44\u6E90\u6587\u4EF6\uFF0C\u6B64\u64CD\u4F5C\u65E0\u6CD5\u64A4\u9500\u3002",
  enabled: "\u5DF2\u542F\u7528",
  disabled: "\u5DF2\u7981\u7528",
  enable: "\u542F\u7528",
  disable: "\u7981\u7528",
  enabledCount: "{enabled} / {total} \u5DF2\u542F\u7528",
  saved: "\u5DF2\u4FDD\u5B58",
  failed: "\u64CD\u4F5C\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u8F93\u5165\u3001\u8FDE\u63A5\u6216\u670D\u52A1\u7AEF\u65E5\u5FD7\u540E\u91CD\u8BD5\u3002",
  conflict: "\u914D\u7F6E\u5DF2\u5728\u5176\u4ED6\u4F4D\u7F6E\u4FEE\u6539\uFF0C\u8BF7\u5237\u65B0\u540E\u91CD\u8BD5\u3002\u5F53\u524D\u8868\u5355\u5185\u5BB9\u5DF2\u4FDD\u7559\u3002",
  skillFootnote: "\u65B0\u8DEF\u5F84\u9ED8\u8BA4\u7981\u7528\uFF0C\u542F\u7528\u540E\u5C06\u81EA\u52A8\u626B\u63CF\u76EE\u5F55\u4E0B\u6240\u6709\u6280\u80FD\u5E76\u540C\u6B65\u81F3 / \u83DC\u5355\u3002",
  mcpFootnote: "\u65B0\u670D\u52A1\u5668\u9ED8\u8BA4\u7981\u7528\u3002\u63A8\u8350 Streamable HTTP\uFF1BSSE \u4EC5\u7528\u4E8E\u517C\u5BB9\u65E7\u7248 /sse + /messages \u670D\u52A1\u3002",
  secret: "\u8BF7\u52FF\u586B\u5199\u5BC6\u94A5\u6216\u5E26\u4EE4\u724C\u7684 URL\uFF0C\u5F53\u524D\u7248\u672C\u6682\u4E0D\u652F\u6301\u8BA4\u8BC1\u53C2\u6570\u3002",
  tools: "\u5DE5\u5177",
  toolsCount: "{count} \u4E2A\u5DE5\u5177",
  status_available: "\u5DE5\u5177\u53EF\u7528",
  status_waiting: "\u7B49\u5F85\u53D1\u73B0",
  status_disabled: "\u5DF2\u7981\u7528",
  stat_all: "\u5168\u90E8",
  stat_automatic: "\u6A21\u578B\u53EF\u7528",
  stat_manual: "\u4EC5\u624B\u52A8",
  stat_invalid: "\u5F02\u5E38",
  search: "\u641C\u7D22",
  searchPlaceholder: "\u641C\u7D22\u6280\u80FD\u540D\u79F0\u3001\u63CF\u8FF0\u3001\u8DEF\u5F84\u6216\u5206\u7EC4\u2026",
  mcpSearchPlaceholder: "\u641C\u7D22\u670D\u52A1\u5668\u6807\u8BC6\u3001\u5730\u5740\u6216\u534F\u8BAE\u2026",
  clearSearch: "\u6E05\u9664\u641C\u7D22",
  resetFilters: "\u91CD\u7F6E\u7B5B\u9009",
  skillSources: "\u6765\u6E90\u8DEF\u5F84",
  skillLibrary: "\u6280\u80FD\u5E93",
  showingCount: "{visible} / {all}",
  filterSource: "\u6765\u6E90",
  filterAllSources: "\u5168\u90E8\u6765\u6E90",
  filterGroup: "\u5206\u7EC4",
  filterAllGroups: "\u5168\u90E8\u5206\u7EC4",
  filterStatus: "\u72B6\u6001",
  filterAllStatuses: "\u5168\u90E8\u72B6\u6001",
  noFilterResults: "\u6CA1\u6709\u5339\u914D\u7684 Skill",
  noFilterResultsHint: "\u5C1D\u8BD5\u8C03\u6574\u641C\u7D22\u8BCD\u6216\u91CD\u7F6E\u7B5B\u9009\u6761\u4EF6\u3002",
  noSkillsFound: "\u5C1A\u672A\u53D1\u73B0\u6280\u80FD",
  noSkillsFoundHint: "\u8BF7\u786E\u8BA4\u4E0A\u65B9\u6765\u6E90\u8DEF\u5F84\u5DF2\u542F\u7528\uFF0C\u4E14\u5B50\u76EE\u5F55\u4E2D\u5305\u542B\u6709\u6548\u7684 SKILL.md\u3002",
  customGroup: "\u5206\u7EC4",
  ungrouped: "\u672A\u5206\u7EC4",
  groupPlaceholder: "\u4F8B\u5982\uFF1A\u5DE5\u4F5C\u3001\u4E2A\u4EBA\u3001\u5F00\u53D1",
  saveGroup: "\u4FDD\u5B58",
  noDescription: "\u6682\u65E0\u63CF\u8FF0",
  details: "\u8BE6\u60C5",
  collapse: "\u6536\u8D77",
  whenToUse: "\u9002\u7528\u573A\u666F",
  diagnostics: "\u683C\u5F0F\u8BCA\u65AD",
  invocation: "\u8C03\u7528\u6743\u9650",
  modelInvocable: "\u5141\u8BB8\u6A21\u578B\u81EA\u52A8\u9009\u62E9",
  userInvocable: "\u5141\u8BB8\u7528\u6237\u901A\u8FC7 /name \u8C03\u7528",
  invocation_both: "\u81EA\u52A8 + \u624B\u52A8",
  invocation_modelOnly: "\u4EC5\u6A21\u578B",
  invocation_manualOnly: "\u4EC5\u624B\u52A8",
  invocation_none: "\u5DF2\u7981\u7528",
  format_bundle: "\u76EE\u5F55",
  format_flat: "\u5355\u6587\u4EF6",
  skillStatusInvalid: "\u683C\u5F0F\u5F02\u5E38",
  skillStatusSourceDisabled: "\u6765\u6E90\u5DF2\u7981\u7528",
  skillStatusShadowed: "\u88AB\u8986\u76D6",
  resources: "\u8D44\u6E90\u6587\u4EF6",
  noResources: "\u65E0\u9644\u52A0\u8D44\u6E90",
  source: "\u6765\u6E90\u8DEF\u5F84",
  skillName: "Skill \u540D\u79F0",
  skillNamePlaceholder: "kebab-case\uFF0C\u5982 code-review",
  description: "\u63CF\u8FF0",
  instructions: "\u6307\u4EE4\u6B63\u6587",
  structure: "\u76EE\u5F55\u7ED3\u6784",
  structureMinimal: "\u4EC5 SKILL.md",
  structureStandard: "\u6807\u51C6\u76EE\u5F55\uFF08scripts / references / assets\uFF09",
  "issue_missing-frontmatter": "\u7F3A\u5C11 YAML frontmatter",
  "issue_invalid-yaml": "YAML \u683C\u5F0F\u9519\u8BEF",
  "issue_invalid-frontmatter": "frontmatter \u5FC5\u987B\u662F\u5BF9\u8C61",
  "issue_invalid-name": "name \u5FC5\u987B\u4F7F\u7528 kebab-case",
  "issue_missing-description": "\u7F3A\u5C11 description",
  "issue_invalid-invocation": "\u8C03\u7528\u6743\u9650\u5B57\u6BB5\u4E0D\u662F\u6709\u6548\u5E03\u5C14\u503C",
  issue_unreadable: "\u6587\u4EF6\u65E0\u6CD5\u8BFB\u53D6",
  "issue_source-unreadable": "Skill \u8DEF\u5F84\u65E0\u6CD5\u8BFB\u53D6",
  reconnectInterval: "\u81EA\u52A8\u91CD\u8FDE\u4E0A\u9650",
  reconnectIntervalDesc: "\u65AD\u5F00\u540E\u6307\u6570\u9000\u907F\u63A2\u6D4B\u7684\u6700\u5927\u95F4\u9694\uFF083\u201360 \u79D2\uFF0C\u9ED8\u8BA4 7 \u79D2\uFF09\u3002",
  reconnectDefault: "\u9ED8\u8BA4 7 \u79D2",
  seconds: "\u79D2",
  addMcpTitle: "\u6DFB\u52A0 MCP \u670D\u52A1\u5668",
  editMcpTitle: "\u7F16\u8F91 MCP \u670D\u52A1\u5668",
  addSourceTitle: "\u6DFB\u52A0 Skill \u8DEF\u5F84",
  newSkillTitle: "\u65B0\u5EFA Skill",
  editSkillTitle: "\u7F16\u8F91 Skill",
  close: "\u5173\u95ED"
};
var en = {
  panel: "Skills & MCP",
  panelTitle: "Skills & MCP",
  panelIntro: "Manage local Skill libraries and external MCP tool servers.",
  navSkill: "Skills",
  navMcp: "MCP",
  skillIntro: "Configure local Skill directories and manage content and invocation.",
  mcpIntro: "Connect external tool servers, transports, and reconnect backoff.",
  skills: "Skill paths",
  mcp: "MCP servers",
  refresh: "Refresh",
  add: "Add path",
  addMcp: "Add server",
  newSkill: "New Skill",
  emptySkills: "No Skill paths configured",
  emptySkillsHint: "Add a local directory whose child SKILL.md folders will be discovered automatically.",
  emptyMcp: "No MCP servers connected",
  emptyMcpHint: "Connect external tools using stdio or a Streamable HTTP / SSE endpoint.",
  emptyMcpFilter: "No matching MCP servers",
  emptyMcpFilterHint: "Try switching status filters or clearing the search query.",
  id: "Identifier",
  idPlaceholder: "e.g. github-tools",
  directory: "Skill path",
  directoryPlaceholder: "e.g. D:\\my-skills",
  transport: "Transport",
  stdio: "stdio",
  http: "Streamable HTTP",
  sse: "SSE (legacy)",
  command: "Command",
  commandPlaceholder: "e.g. node",
  args: "Arguments (one per line)",
  argsPlaceholder: "e.g.\nD:/servers/example/server.js",
  cwd: "Working directory (optional)",
  cwdPlaceholder: "e.g. D:/servers/example",
  url: "Server URL",
  urlPlaceholder: "http://127.0.0.1:9000/mcp",
  cancel: "Cancel",
  save: "Add",
  saveChanges: "Save changes",
  create: "Create",
  edit: "Edit",
  delete: "Delete",
  copy: "Copy",
  copied: "Copied",
  confirmDelete: "Delete",
  deleting: "Deleting\u2026",
  saving: "Saving\u2026",
  loading: "Loading\u2026",
  deleteExtensionTitle: "Remove Skill path",
  deleteMcpTitle: "Delete MCP server",
  deleteSkillTitle: "Permanently delete Skill",
  deleteExtensionConfirm: "Remove \u201C{name}\u201D from configuration. Skill files on disk will be preserved.",
  deleteMcpConfirm: "Delete MCP server \u201C{name}\u201D and its connection configuration.",
  deleteSkillConfirm: "Permanently delete \u201C{name}\u201D and all resource files in its directory. This cannot be undone.",
  enabled: "Enabled",
  disabled: "Disabled",
  enable: "Enable",
  disable: "Disable",
  enabledCount: "{enabled} / {total} enabled",
  saved: "Saved",
  failed: "Operation failed. Check input, connection or server logs and retry.",
  conflict: "Configuration changed elsewhere. Refresh and retry; your draft has been kept.",
  skillFootnote: "New paths start disabled. Once enabled, skills are scanned and synced to the / menu.",
  mcpFootnote: "New servers start disabled. Prefer Streamable HTTP; SSE only supports legacy /sse + /messages.",
  secret: "Do not enter secrets or token-bearing URLs. Auth fields are not supported yet.",
  tools: "Tools",
  toolsCount: "{count} tools",
  status_available: "Available",
  status_waiting: "Waiting",
  status_disabled: "Disabled",
  stat_all: "All",
  stat_automatic: "Model ready",
  stat_manual: "Manual only",
  stat_invalid: "Invalid",
  search: "Search",
  searchPlaceholder: "Search skill name, description, path or group\u2026",
  mcpSearchPlaceholder: "Search server id, endpoint or transport\u2026",
  clearSearch: "Clear search",
  resetFilters: "Reset",
  skillSources: "Source paths",
  skillLibrary: "Skills",
  showingCount: "{visible} / {all}",
  filterSource: "Source",
  filterAllSources: "All sources",
  filterGroup: "Group",
  filterAllGroups: "All groups",
  filterStatus: "Status",
  filterAllStatuses: "All statuses",
  noFilterResults: "No matching Skills",
  noFilterResultsHint: "Try adjusting your search or resetting filters.",
  noSkillsFound: "No skills discovered yet",
  noSkillsFoundHint: "Make sure a source path above is enabled and contains valid SKILL.md folders.",
  customGroup: "Group",
  ungrouped: "Ungrouped",
  groupPlaceholder: "e.g. Work, Personal, Dev",
  saveGroup: "Save",
  noDescription: "No description",
  details: "Details",
  collapse: "Hide",
  whenToUse: "When to use",
  diagnostics: "Diagnostics",
  invocation: "Invocation",
  modelInvocable: "Allow model auto-selection",
  userInvocable: "Allow user /name command",
  invocation_both: "Model + user",
  invocation_modelOnly: "Model only",
  invocation_manualOnly: "Manual only",
  invocation_none: "Disabled",
  format_bundle: "Bundle",
  format_flat: "Flat file",
  skillStatusInvalid: "Invalid",
  skillStatusSourceDisabled: "Source off",
  skillStatusShadowed: "Shadowed",
  resources: "Resources",
  noResources: "No extra files",
  source: "Source path",
  skillName: "Skill name",
  skillNamePlaceholder: "kebab-case, e.g. code-review",
  description: "Description",
  instructions: "Instructions",
  structure: "Structure",
  structureMinimal: "SKILL.md only",
  structureStandard: "Standard folders (scripts / references / assets)",
  "issue_missing-frontmatter": "Missing YAML frontmatter",
  "issue_invalid-yaml": "Invalid YAML",
  "issue_invalid-frontmatter": "Frontmatter must be an object",
  "issue_invalid-name": "name must use kebab-case",
  "issue_missing-description": "Missing description",
  "issue_invalid-invocation": "Invocation field is not a valid boolean",
  issue_unreadable: "File cannot be read",
  "issue_source-unreadable": "Skill path cannot be read",
  reconnectInterval: "Max reconnect interval",
  reconnectIntervalDesc: "Maximum exponential backoff delay after disconnect (3\u201360s, default 7s).",
  reconnectDefault: "Default 7s",
  seconds: "s",
  addMcpTitle: "Add MCP server",
  editMcpTitle: "Edit MCP server",
  addSourceTitle: "Add Skill path",
  newSkillTitle: "New Skill",
  editSkillTitle: "Edit Skill",
  close: "Close"
};

// src/client/styles.css
var styles_default = "/* dsh-skill-mcp \u2014 Minimal & Refined Design System (DSH token native, light/dark safe) */\n\n.dsh-ext-page {\n  box-sizing: border-box;\n  height: 100%;\n  overflow: auto;\n  padding: calc(28px + var(--dsh-frame-top-clearance, 0px)) clamp(20px, 4vw, 48px) 64px;\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  -webkit-font-smoothing: antialiased;\n}\n\n.dsh-ext-shell {\n  width: 100%;\n  max-width: 980px;\n  margin: 0 auto;\n  display: flex;\n  flex-direction: column;\n  gap: 18px;\n}\n\n/* \u2500\u2500 Topbar & Segmented Tabs \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-ext-topbar {\n  display: flex;\n  align-items: flex-end;\n  justify-content: space-between;\n  gap: 20px;\n  padding-bottom: 18px;\n  border-bottom: 0.5px solid var(--dsw-alias-border-l2);\n}\n\n.dsh-ext-brand {\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n}\n\n.dsh-ext-title-row {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  min-height: 28px;\n  flex-wrap: wrap;\n}\n\n.dsh-ext-page-title {\n  margin: 0;\n  font-size: 22px;\n  font-weight: 600;\n  line-height: 1.25;\n  letter-spacing: -0.025em;\n  color: var(--dsw-alias-label-primary);\n}\n\n.dsh-ext-page-intro {\n  margin: 0;\n  font-size: 13px;\n  line-height: 1.5;\n  color: var(--dsw-alias-label-tertiary);\n}\n\n.dsh-ext-topbar-right {\n  flex-shrink: 0;\n}\n\n.dsh-ext-segmented {\n  display: inline-flex;\n  align-items: center;\n  gap: 2px;\n  padding: 3px;\n  border-radius: 10px;\n  background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, var(--dsw-alias-bg-layer-2));\n  border: 0.5px solid var(--dsw-alias-border-l2);\n}\n\n.dsh-ext-segmented button {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  font: inherit;\n  font-size: 13px;\n  font-weight: 500;\n  cursor: pointer;\n  border: 0;\n  border-radius: 7px;\n  padding: 6px 14px;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  transition: background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;\n}\n\n@media (hover: hover) {\n  .dsh-ext-segmented button:hover:not(.is-active) {\n    color: var(--dsw-alias-label-primary);\n  }\n}\n\n.dsh-ext-segmented button.is-active {\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-primary);\n  font-weight: 600;\n  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1), 0 0 0 0.5px var(--dsw-alias-border-l2);\n}\n\n.dsh-ext-tab-count {\n  font-size: 11px;\n  font-weight: 500;\n  font-variant-numeric: tabular-nums;\n  padding: 1px 6px;\n  border-radius: 999px;\n  corner-shape: round;\n  background: color-mix(in srgb, var(--dsw-alias-label-tertiary) 14%, transparent);\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dsh-ext-segmented button.is-active .dsh-ext-tab-count {\n  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 14%, transparent);\n  color: var(--dsw-alias-state-business-primary, #4176e6);\n}\n\n/* \u2500\u2500 Toast Feedback (zero layout shift) \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-ext-toast {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 3px 10px;\n  border-radius: 999px;\n  corner-shape: round;\n  font-size: 12px;\n  font-weight: 500;\n  line-height: 1.4;\n}\n\n@media (prefers-reduced-motion: no-preference) {\n  .dsh-ext-toast {\n    animation: dsh-ext-fade-in 0.18s ease;\n  }\n}\n\n.dsh-ext-toast.is-success {\n  color: var(--dsw-alias-state-success-primary, #16a34a);\n  background: color-mix(in srgb, var(--dsw-alias-state-success-primary, #22c55e) 12%, transparent);\n}\n\n.dsh-ext-toast.is-error {\n  color: var(--dsw-alias-state-error-primary, #ef4444);\n  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 12%, transparent);\n}\n\n@keyframes dsh-ext-fade-in {\n  from { opacity: 0; transform: translateY(-2px); }\n  to { opacity: 1; transform: translateY(0); }\n}\n\n@keyframes dsh-ext-spin {\n  to { transform: rotate(360deg); }\n}\n\n@media (prefers-reduced-motion: no-preference) {\n  .dsh-ext-spin {\n    animation: dsh-ext-spin 0.8s linear infinite;\n  }\n}\n\n/* \u2500\u2500 Action Bar \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-ext-actionbar,\n.dsh-ext-standalone-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n}\n\n.dsh-ext-actionbar-hint,\n.dsh-ext-standalone-head p {\n  margin: 0;\n  font-size: 13px;\n  color: var(--dsw-alias-label-tertiary);\n}\n\n.dsh-ext-standalone-head h2 {\n  margin: 0 0 3px;\n  font-size: 18px;\n  font-weight: 600;\n  letter-spacing: -0.02em;\n}\n\n.dsh-ext-actionbar-btns {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-shrink: 0;\n}\n\n/* \u2500\u2500 Buttons \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-ext-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  height: 32px;\n  padding: 0 12px;\n  font: inherit;\n  font-size: 12.5px;\n  font-weight: 500;\n  cursor: pointer;\n  white-space: nowrap;\n  border-radius: 8px;\n  border: 0.5px solid var(--dsw-alias-border-l4);\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-primary);\n  transition: background 0.14s ease, border-color 0.14s ease, opacity 0.14s ease, color 0.14s ease, transform 0.12s ease;\n}\n\n@media (hover: hover) {\n  .dsh-ext-btn:hover:not(:disabled) {\n    background: var(--dsw-alias-interactive-bg-hover);\n    border-color: var(--dsw-alias-label-tertiary);\n  }\n}\n\n.dsh-ext-btn:active:not(:disabled) {\n  transform: scale(0.98);\n}\n\n.dsh-ext-btn:disabled {\n  opacity: 0.44;\n  cursor: default;\n}\n\n.dsh-ext-btn.is-selected {\n  border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 45%, var(--dsw-alias-border-l4));\n  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 10%, var(--dsw-alias-bg-layer-2));\n}\n\n.dsh-ext-btn-icon {\n  width: 32px;\n  padding: 0;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dsh-ext-btn-primary {\n  background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-state-business-primary, #4176e6));\n  color: var(--dsw-alias-label-primary-foreground, #fff);\n  border-color: transparent;\n}\n\n@media (hover: hover) {\n  .dsh-ext-btn-primary:hover:not(:disabled) {\n    background: var(--dsw-alias-button-primary-fill, var(--dsw-alias-state-business-primary, #4176e6));\n    border-color: transparent;\n    opacity: 0.9;\n  }\n}\n\n.dsh-ext-btn-danger {\n  color: var(--dsw-alias-state-error-primary, #ef4444);\n  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 28%, var(--dsw-alias-border-l4));\n  background: transparent;\n}\n\n@media (hover: hover) {\n  .dsh-ext-btn-danger:hover:not(:disabled) {\n    background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 10%, transparent);\n    border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 48%, transparent);\n  }\n}\n\n.dsh-ext-icon-btn {\n  display: inline-grid;\n  place-items: center;\n  width: 28px;\n  height: 28px;\n  padding: 0;\n  border: 0;\n  border-radius: 7px;\n  background: transparent;\n  color: var(--dsw-alias-label-tertiary);\n  cursor: pointer;\n  transition: background 0.14s ease, color 0.14s ease;\n}\n\n@media (hover: hover) {\n  .dsh-ext-icon-btn:hover:not(:disabled) {\n    background: var(--dsw-alias-interactive-bg-hover);\n    color: var(--dsw-alias-label-primary);\n  }\n}\n\n.dsh-ext-icon-btn:disabled {\n  opacity: 0.4;\n  cursor: default;\n}\n\n.dsh-ext-icon-btn.is-active {\n  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 14%, transparent);\n  color: var(--dsw-alias-state-business-primary, #4176e6);\n}\n\n.dsh-ext-icon-btn.is-copied {\n  color: var(--dsw-alias-state-success-primary, #22c55e);\n}\n\n@media (hover: hover) {\n  .dsh-ext-icon-btn.is-danger:hover:not(:disabled) {\n    background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 12%, transparent);\n    color: var(--dsw-alias-state-error-primary, #ef4444);\n  }\n}\n\n.dsh-ext-link-btn {\n  border: 0;\n  padding: 2px 6px;\n  background: transparent;\n  font: inherit;\n  font-size: 12px;\n  font-weight: 500;\n  color: var(--dsw-alias-state-business-primary, #4176e6);\n  cursor: pointer;\n  border-radius: 6px;\n  white-space: nowrap;\n}\n\n@media (hover: hover) {\n  .dsh-ext-link-btn:hover {\n    background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 10%, transparent);\n  }\n}\n\n.dsh-ext-page :is(button, input, select, textarea):focus-visible {\n  outline: 2px solid var(--dsw-alias-state-business-primary, #4176e6);\n  outline-offset: 2px;\n}\n\n/* \u2500\u2500 Unified Toggle Switch \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-ext-switch {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  width: 34px;\n  height: 19px;\n  padding: 0;\n  margin-left: 4px;\n  border-radius: 999px;\n  corner-shape: round;\n  border: 0.5px solid var(--dsw-alias-border-l4);\n  background: var(--dsw-alias-bg-layer-3);\n  cursor: pointer;\n  flex-shrink: 0;\n  transition: background 0.18s ease, border-color 0.18s ease;\n}\n\n.dsh-ext-switch.is-on {\n  background: var(--dsw-alias-state-business-primary, #4176e6);\n  border-color: transparent;\n}\n\n.dsh-ext-switch:disabled {\n  opacity: 0.42;\n  cursor: default;\n}\n\n.dsh-ext-switch-thumb {\n  width: 13px;\n  height: 13px;\n  border-radius: 50%;\n  corner-shape: round;\n  background: var(--dsw-alias-switch-thumb, #fff);\n  transform: translateX(2.5px);\n  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.22);\n  transition: transform 0.18s cubic-bezier(0.2, 0.8, 0.2, 1);\n}\n\n.dsh-ext-switch.is-on .dsh-ext-switch-thumb {\n  transform: translateX(17.5px);\n}\n\n/* \u2500\u2500 Main Section Flow \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-ext-main {\n  display: flex;\n  flex-direction: column;\n}\n\n.dsh-ext {\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n  min-width: 0;\n}\n\n/* \u2500\u2500 Interactive KPI Strip \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-ext-stats {\n  display: grid;\n  grid-template-columns: repeat(4, 1fr);\n  gap: 10px;\n}\n\n.dsh-ext-stat {\n  display: flex;\n  flex-direction: column;\n  align-items: flex-start;\n  gap: 6px;\n  padding: 13px 15px;\n  font: inherit;\n  cursor: pointer;\n  text-align: left;\n  border-radius: 12px;\n  border: 0.5px solid var(--dsw-alias-border-l2);\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-primary);\n  transition: border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease;\n}\n\n@media (hover: hover) {\n  .dsh-ext-stat:hover {\n    border-color: var(--dsw-alias-border-l4);\n    background: color-mix(in srgb, var(--dsw-alias-interactive-bg-hover) 55%, var(--dsw-alias-bg-layer-2));\n  }\n}\n\n.dsh-ext-stat.is-active {\n  border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 50%, var(--dsw-alias-border-l4));\n  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 6%, var(--dsw-alias-bg-layer-2));\n  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 18%, transparent);\n}\n\n.dsh-ext-stat-top {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n\n.dsh-ext-stat-label {\n  font-size: 12px;\n  font-weight: 500;\n  color: var(--dsw-alias-label-tertiary);\n}\n\n.dsh-ext-stat-value {\n  font-size: 22px;\n  font-weight: 600;\n  line-height: 1.1;\n  letter-spacing: -0.02em;\n  font-variant-numeric: tabular-nums;\n}\n\n.dsh-ext-stat.tone-error .dsh-ext-stat-value {\n  color: var(--dsw-alias-state-error-primary, #ef4444);\n}\n\n.dsh-ext-stat.tone-success .dsh-ext-stat-value {\n  color: var(--dsw-alias-label-primary);\n}\n\n/* \u2500\u2500 Status Dots \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-ext-dot {\n  width: 7px;\n  height: 7px;\n  border-radius: 50%;\n  corner-shape: round;\n  flex: 0 0 auto;\n  background: var(--dsw-alias-label-tertiary, #858585);\n}\n\n.dsh-ext-dot.dot-success {\n  background: var(--dsw-alias-state-success-primary, #22c55e);\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-success-primary, #22c55e) 16%, transparent);\n}\n\n.dsh-ext-dot.dot-warn {\n  background: var(--dsw-alias-state-warn-primary, #f59e0b);\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 16%, transparent);\n}\n\n.dsh-ext-dot.dot-error {\n  background: var(--dsw-alias-state-error-primary, #ef4444);\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 16%, transparent);\n}\n\n.dsh-ext-dot.dot-accent {\n  background: var(--dsw-alias-state-done-primary, #a78bfa);\n  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-done-primary, #a78bfa) 16%, transparent);\n}\n\n@keyframes dsh-ext-pulse {\n  0%, 100% { opacity: 1; }\n  50% { opacity: 0.45; }\n}\n\n@media (prefers-reduced-motion: no-preference) {\n  .dsh-ext-dot.is-pulse {\n    animation: dsh-ext-pulse 1.8s ease-in-out infinite;\n  }\n}\n\n/* \u2500\u2500 Search & Filter Bar \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-ext-filterbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  flex-wrap: wrap;\n}\n\n.dsh-ext-filterbar-single .dsh-ext-search {\n  max-width: 100%;\n}\n\n.dsh-ext-search {\n  position: relative;\n  display: flex;\n  align-items: center;\n  flex: 1 1 260px;\n  min-width: 200px;\n  height: 34px;\n  padding: 0 10px;\n  gap: 8px;\n  border-radius: 9px;\n  border: 0.5px solid var(--dsw-alias-border-l2);\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-tertiary);\n  transition: border-color 0.14s ease;\n}\n\n.dsh-ext-search:focus-within {\n  border-color: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 55%, var(--dsw-alias-border-l4));\n  color: var(--dsw-alias-label-primary);\n}\n\n.dsh-ext-search input {\n  flex: 1;\n  min-width: 0;\n  border: 0;\n  padding: 0;\n  margin: 0;\n  background: transparent;\n  font: inherit;\n  font-size: 13px;\n  color: var(--dsw-alias-label-primary);\n  outline: none;\n}\n\n.dsh-ext-search input::-webkit-search-cancel-button {\n  display: none;\n}\n\n.dsh-ext-search-clear {\n  display: grid;\n  place-items: center;\n  width: 20px;\n  height: 20px;\n  padding: 0;\n  border: 0;\n  border-radius: 50%;\n  corner-shape: round;\n  background: transparent;\n  color: var(--dsw-alias-label-tertiary);\n  cursor: pointer;\n}\n\n@media (hover: hover) {\n  .dsh-ext-search-clear:hover {\n    background: var(--dsw-alias-interactive-bg-hover);\n    color: var(--dsw-alias-label-primary);\n  }\n}\n\n.dsh-ext-selects {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n\n.dsh-ext-selects select {\n  height: 34px;\n  padding: 0 10px;\n  border-radius: 9px;\n  border: 0.5px solid var(--dsw-alias-border-l2);\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-secondary);\n  font: inherit;\n  font-size: 12.5px;\n  cursor: pointer;\n  transition: border-color 0.14s ease, color 0.14s ease;\n}\n\n@media (hover: hover) {\n  .dsh-ext-selects select:hover {\n    border-color: var(--dsw-alias-border-l4);\n    color: var(--dsw-alias-label-primary);\n  }\n}\n\n/* \u2500\u2500 Surfaces & Lists \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-ext-surface {\n  border: 0.5px solid var(--dsw-alias-border-l2);\n  border-radius: 14px;\n  background: var(--dsw-alias-bg-layer-2);\n  overflow: hidden;\n}\n\n.dsh-ext-surface-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 12px 18px;\n  border-bottom: 0.5px solid var(--dsw-alias-border-l2);\n}\n\n.dsh-ext-surface-head h3 {\n  margin: 0;\n  font-size: 12.5px;\n  font-weight: 600;\n  letter-spacing: 0.01em;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dsh-ext-count {\n  font-size: 11px;\n  font-weight: 500;\n  font-variant-numeric: tabular-nums;\n  padding: 2px 7px;\n  border-radius: 999px;\n  corner-shape: round;\n  background: var(--dsw-alias-bg-layer-3);\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dsh-ext-list {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n}\n\n.dsh-ext-row {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  flex-wrap: wrap;\n  gap: 12px;\n  padding: 14px 18px;\n  border-bottom: 0.5px solid var(--dsw-alias-border-l2);\n  transition: background 0.14s ease;\n}\n\n.dsh-ext-row:last-child {\n  border-bottom: 0;\n}\n\n@media (hover: hover) {\n  .dsh-ext-row:hover {\n    background: color-mix(in srgb, var(--dsw-alias-interactive-bg-hover) 45%, transparent);\n  }\n}\n\n.dsh-ext-row.is-open {\n  background: color-mix(in srgb, var(--dsw-alias-bg-layer-3) 22%, transparent);\n}\n\n.dsh-ext-row-main {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  min-width: 0;\n  flex: 1 1 260px;\n}\n\n.dsh-ext-row-title {\n  display: flex;\n  align-items: center;\n  flex-wrap: wrap;\n  gap: 8px;\n}\n\n.dsh-ext-row-title strong {\n  font-size: 14px;\n  font-weight: 600;\n  letter-spacing: -0.01em;\n  color: var(--dsw-alias-label-primary);\n}\n\n.dsh-ext-row-desc {\n  margin: 0;\n  font-size: 12.5px;\n  line-height: 1.5;\n  color: var(--dsw-alias-label-tertiary);\n  display: -webkit-box;\n  -webkit-line-clamp: 2;\n  -webkit-box-orient: vertical;\n  overflow: hidden;\n}\n\n.dsh-ext-code-line {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  min-width: 0;\n}\n\n.dsh-ext-code-line code {\n  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;\n  font-size: 11.5px;\n  color: var(--dsw-alias-label-tertiary);\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.dsh-ext-row-actions {\n  display: flex;\n  align-items: center;\n  gap: 4px;\n  flex-shrink: 0;\n}\n\n/* \u2500\u2500 Pills & Status Text \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-ext-pill {\n  display: inline-flex;\n  align-items: center;\n  padding: 1.5px 7px;\n  border-radius: 999px;\n  corner-shape: round;\n  font-size: 11px;\n  font-weight: 500;\n  background: var(--dsw-alias-bg-layer-3);\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dsh-ext-pill.pill-mono {\n  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;\n  font-size: 10.5px;\n  letter-spacing: 0.02em;\n  text-transform: uppercase;\n  border-radius: 6px;\n  corner-shape: initial;\n}\n\n.dsh-ext-pill.pill-group {\n  color: var(--dsw-alias-state-business-primary, #4176e6);\n  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 12%, transparent);\n}\n\n.dsh-ext-pill.pill-error {\n  color: var(--dsw-alias-state-error-primary, #ef4444);\n  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 12%, transparent);\n}\n\n.dsh-ext-pill.pill-warn {\n  color: var(--dsw-alias-state-warn-primary, #f59e0b);\n  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 14%, transparent);\n}\n\n.dsh-ext-pill.pill-accent {\n  color: var(--dsw-alias-state-done-primary, #a78bfa);\n  background: color-mix(in srgb, var(--dsw-alias-state-done-primary, #a78bfa) 14%, transparent);\n}\n\n.dsh-ext-status-text {\n  font-size: 11.5px;\n  font-weight: 500;\n  color: var(--dsw-alias-label-tertiary);\n}\n\n.dsh-ext-status-text.tone-success {\n  color: var(--dsw-alias-state-success-primary, #16a34a);\n}\n\n.dsh-ext-status-text.tone-warn {\n  color: var(--dsw-alias-state-warn-primary, #d97706);\n}\n\n/* \u2500\u2500 Collapsible Skill Sources Bar \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-ext-sources-toggle {\n  width: 100%;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 11px 16px;\n  border: 0;\n  background: transparent;\n  color: var(--dsw-alias-label-primary);\n  font: inherit;\n  font-size: 13px;\n  font-weight: 600;\n  cursor: pointer;\n  text-align: left;\n  transition: background 0.14s ease;\n}\n\n@media (hover: hover) {\n  .dsh-ext-sources-toggle:hover {\n    background: color-mix(in srgb, var(--dsw-alias-interactive-bg-hover) 55%, transparent);\n  }\n}\n\n.dsh-ext-sources.is-open .dsh-ext-sources-toggle {\n  border-bottom: 0.5px solid var(--dsw-alias-border-l2);\n}\n\n.dsh-ext-chevron {\n  color: var(--dsw-alias-label-tertiary);\n  transition: transform 0.18s ease;\n  flex-shrink: 0;\n}\n\n.dsh-ext-sources.is-open .dsh-ext-sources-toggle .dsh-ext-chevron,\n.dsh-ext-skill-row.is-open .dsh-ext-disclosure-btn .dsh-ext-chevron,\n.dsh-ext-tool-trigger.is-open .dsh-ext-chevron {\n  transform: rotate(90deg);\n}\n\n.dsh-ext-sources-title {\n  flex: 0 0 auto;\n}\n\n/* \u2500\u2500 Skill Row & Detail Drawer \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-ext-skill-row {\n  display: block;\n  padding: 0;\n}\n\n.dsh-ext-skill-summary {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n  padding: 14px 18px;\n  cursor: pointer;\n}\n\n.dsh-ext-row-meta {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  flex-shrink: 0;\n}\n\n.dsh-ext-meta-path {\n  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;\n  font-size: 11px;\n  color: var(--dsw-alias-label-tertiary);\n  max-width: 150px;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.dsh-ext-disclosure-btn,\n.dsh-ext-tool-trigger {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  height: 26px;\n  padding: 0 9px;\n  font: inherit;\n  font-size: 12px;\n  font-weight: 500;\n  color: var(--dsw-alias-label-secondary);\n  background: var(--dsw-alias-bg-layer-3);\n  border: 0.5px solid transparent;\n  border-radius: 7px;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;\n}\n\n@media (hover: hover) {\n  .dsh-ext-disclosure-btn:hover,\n  .dsh-ext-tool-trigger:hover {\n    color: var(--dsw-alias-label-primary);\n    border-color: var(--dsw-alias-border-l4);\n  }\n}\n\n.dsh-ext-drawer {\n  display: flex;\n  flex-direction: column;\n  gap: 14px;\n  padding: 16px 18px 18px;\n  border-top: 0.5px solid var(--dsw-alias-border-l2);\n  background: var(--dsw-alias-bg-layer-1);\n}\n\n.dsh-ext-drawer-path {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n}\n\n.dsh-ext-drawer-path code {\n  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;\n  font-size: 12px;\n  color: var(--dsw-alias-label-secondary);\n  overflow-wrap: anywhere;\n}\n\n.dsh-ext-drawer-grid {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 16px;\n}\n\n.dsh-ext-drawer-block {\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n}\n\n.dsh-ext-drawer-block h4,\n.dsh-ext-field-label {\n  margin: 0;\n  font-size: 11.5px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dsh-ext-drawer-block p {\n  margin: 0;\n  font-size: 12.5px;\n  line-height: 1.55;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dsh-ext-muted {\n  color: var(--dsw-alias-label-tertiary);\n}\n\n.dsh-ext-drawer-alert {\n  padding: 10px 12px;\n  border-radius: 9px;\n  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 30%, transparent);\n  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 8%, transparent);\n  color: var(--dsw-alias-state-error-primary, #ef4444);\n}\n\n.dsh-ext-drawer-alert h4 {\n  margin: 0 0 4px;\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  font-size: 12px;\n  font-weight: 600;\n}\n\n.dsh-ext-drawer-alert ul {\n  margin: 0;\n  padding-left: 18px;\n  font-size: 12px;\n}\n\n.dsh-ext-check {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  font-size: 12.5px;\n  color: var(--dsw-alias-label-primary);\n  cursor: pointer;\n}\n\n.dsh-ext-check input[type=checkbox] {\n  width: 15px;\n  height: 15px;\n  margin: 0;\n  accent-color: var(--dsw-alias-state-business-primary, #4176e6);\n  cursor: pointer;\n}\n\n.dsh-ext-group-form label {\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n}\n\n.dsh-ext-group-row {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n}\n\n.dsh-ext-group-row input {\n  flex: 1;\n  min-width: 0;\n  height: 32px;\n  padding: 0 10px;\n}\n\n.dsh-ext-chips {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 6px;\n}\n\n.dsh-ext-chips code {\n  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;\n  font-size: 11.5px;\n  padding: 3px 8px;\n  border-radius: 6px;\n  border: 0.5px solid var(--dsw-alias-border-l2);\n  background: var(--dsw-alias-bg-layer-2);\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dsh-ext-drawer-footer {\n  display: flex;\n  align-items: center;\n  justify-content: flex-end;\n  gap: 8px;\n  padding-top: 10px;\n  border-top: 0.5px solid var(--dsw-alias-border-l2);\n}\n\n/* \u2500\u2500 MCP Row \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-ext-mcp-row {\n  display: block;\n  padding: 0;\n}\n\n.dsh-ext-mcp-top {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 14px;\n  padding: 14px 18px;\n}\n\n.dsh-ext-mcp-tools {\n  padding: 12px 18px 14px;\n  border-top: 0.5px solid var(--dsw-alias-border-l2);\n  background: var(--dsw-alias-bg-layer-1);\n}\n\n/* \u2500\u2500 Forms \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-ext-panel-form {\n  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 28%, var(--dsw-alias-border-l2));\n  border-radius: 14px;\n  background: var(--dsw-alias-bg-layer-2);\n  padding: 18px;\n}\n\n@media (prefers-reduced-motion: no-preference) {\n  .dsh-ext-panel-form {\n    animation: dsh-ext-fade-in 0.16s ease;\n  }\n}\n\n.dsh-ext-inline-form {\n  width: 100%;\n  padding: 14px 18px 18px;\n  border-top: 0.5px solid var(--dsw-alias-border-l2);\n  background: var(--dsw-alias-bg-layer-1);\n  box-sizing: border-box;\n}\n\n.dsh-ext-edit-form {\n  margin-top: 4px;\n  padding: 14px;\n  border-radius: 10px;\n  border: 0.5px solid var(--dsw-alias-border-l2);\n  background: var(--dsw-alias-bg-layer-2);\n}\n\n.dsh-ext-form-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  margin-bottom: 14px;\n}\n\n.dsh-ext-form-head h3,\n.dsh-ext-form-head h4 {\n  margin: 0;\n  font-size: 14px;\n  font-weight: 600;\n}\n\n.dsh-ext-form-head.is-compact {\n  margin-bottom: 10px;\n}\n\n.dsh-ext fieldset {\n  border: 0;\n  margin: 0;\n  padding: 0;\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 13px;\n}\n\n.dsh-ext fieldset label:not(.dsh-ext-check) {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  font-size: 12px;\n  font-weight: 500;\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dsh-ext fieldset input:not([type=checkbox]):not([type=range]),\n.dsh-ext fieldset select,\n.dsh-ext fieldset textarea,\n.dsh-ext-group-row input {\n  box-sizing: border-box;\n  width: 100%;\n  min-width: 0;\n  font: inherit;\n  font-size: 13px;\n  color: var(--dsw-alias-label-primary);\n  background: var(--dsw-alias-bg-layer-1);\n  border: 0.5px solid var(--dsw-alias-border-l4);\n  border-radius: 8px;\n  padding: 8px 11px;\n  transition: border-color 0.14s ease;\n}\n\n.dsh-ext fieldset .is-mono {\n  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;\n  font-size: 12.5px;\n}\n\n.dsh-ext fieldset textarea {\n  resize: vertical;\n  line-height: 1.5;\n}\n\n@media (hover: hover) {\n  .dsh-ext fieldset input:not([type=checkbox]):not([type=range]):hover,\n  .dsh-ext fieldset select:hover,\n  .dsh-ext fieldset textarea:hover,\n  .dsh-ext-group-row input:hover {\n    border-color: var(--dsw-alias-label-tertiary);\n  }\n}\n\n.dsh-ext-span {\n  grid-column: 1 / -1;\n}\n\n.dsh-ext-field {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n\n.dsh-ext-flags {\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n}\n\n.dsh-ext-flags-inline {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 18px;\n}\n\n.dsh-ext-transport-switch {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 3px;\n  padding: 3px;\n  border-radius: 9px;\n  background: var(--dsw-alias-bg-layer-3);\n  border: 0.5px solid var(--dsw-alias-border-l2);\n}\n\n.dsh-ext-transport-switch button {\n  height: 30px;\n  border: 0;\n  border-radius: 6px;\n  background: transparent;\n  color: var(--dsw-alias-label-secondary);\n  font: inherit;\n  font-size: 12.5px;\n  font-weight: 500;\n  cursor: pointer;\n  transition: background 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;\n}\n\n@media (hover: hover) {\n  .dsh-ext-transport-switch button:hover:not(.is-active) {\n    color: var(--dsw-alias-label-primary);\n  }\n}\n\n.dsh-ext-transport-switch button.is-active {\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-primary);\n  font-weight: 600;\n  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.1), 0 0 0 0.5px var(--dsw-alias-border-l2);\n}\n\n.dsh-ext-slider-card {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  padding: 12px 14px;\n  border-radius: 10px;\n  background: var(--dsw-alias-bg-layer-1);\n  border: 0.5px solid var(--dsw-alias-border-l2);\n}\n\n.dsh-ext-slider-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n}\n\n.dsh-ext-slider-head label {\n  font-size: 12.5px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary);\n}\n\n.dsh-ext-slider-val {\n  font-size: 12px;\n  font-weight: 600;\n  font-variant-numeric: tabular-nums;\n  padding: 2px 8px;\n  border-radius: 999px;\n  corner-shape: round;\n  color: var(--dsw-alias-state-business-primary, #4176e6);\n  background: color-mix(in srgb, var(--dsw-alias-state-business-primary, #4176e6) 12%, transparent);\n}\n\n.dsh-ext-slider-card input[type=range] {\n  width: 100%;\n  margin: 2px 0;\n  accent-color: var(--dsw-alias-state-business-primary, #4176e6);\n  cursor: pointer;\n}\n\n.dsh-ext-slider-scale {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  font-size: 11px;\n  color: var(--dsw-alias-label-tertiary);\n}\n\n.dsh-ext-slider-hint {\n  margin: 0;\n  font-size: 11.5px;\n  color: var(--dsw-alias-label-tertiary);\n  line-height: 1.45;\n}\n\n.dsh-ext-security-note {\n  margin: 0;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  padding: 9px 12px;\n  border-radius: 9px;\n  font-size: 12px;\n  color: var(--dsw-alias-label-secondary);\n  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 8%, transparent);\n  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 24%, transparent);\n}\n\n.dsh-ext-form-actions {\n  grid-column: 1 / -1;\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n  margin-top: 2px;\n}\n\n/* \u2500\u2500 Empty States & Footnote \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-ext-empty {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  gap: 8px;\n  padding: 40px 24px;\n  text-align: center;\n}\n\n.dsh-ext-empty-lg {\n  padding: 56px 24px;\n}\n\n.dsh-ext-empty-icon {\n  display: grid;\n  place-items: center;\n  width: 38px;\n  height: 38px;\n  border-radius: 11px;\n  margin-bottom: 4px;\n  background: var(--dsw-alias-bg-layer-3);\n  color: var(--dsw-alias-label-secondary);\n}\n\n.dsh-ext-empty strong {\n  font-size: 14px;\n  font-weight: 600;\n  color: var(--dsw-alias-label-primary);\n}\n\n.dsh-ext-empty p {\n  margin: 0 0 8px;\n  max-width: 420px;\n  font-size: 13px;\n  line-height: 1.55;\n  color: var(--dsw-alias-label-tertiary);\n}\n\n.dsh-ext-footnote {\n  margin: 2px 2px 0;\n  font-size: 12px;\n  line-height: 1.5;\n  color: var(--dsw-alias-label-tertiary);\n}\n\n/* \u2500\u2500 Native Confirm Dialog \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n.dsh-confirm {\n  box-sizing: border-box;\n  width: min(420px, calc(100vw - 32px));\n  padding: 22px;\n  border: 0;\n  border-radius: 16px;\n  background: var(--dsw-alias-bg-layer-1);\n  color: var(--dsw-alias-label-primary);\n  box-shadow: var(--dsw-elevation-prominent, 0 0 0 0.5px var(--dsw-alias-border-l4), 0 24px 64px rgba(0, 0, 0, 0.36));\n  font: inherit;\n}\n\n.dsh-confirm:modal {\n  overscroll-behavior: contain;\n}\n\n.dsh-confirm::backdrop {\n  background: rgba(10, 12, 16, 0.55);\n  backdrop-filter: var(--dsw-mask-blur, none);\n  overflow: hidden;\n  overscroll-behavior: contain;\n}\n\n.dsh-confirm-icon {\n  display: grid;\n  place-items: center;\n  width: 36px;\n  height: 36px;\n  margin-bottom: 14px;\n  border-radius: 10px;\n  background: color-mix(in srgb, var(--dsw-alias-state-error-primary, #ef4444) 12%, transparent);\n  color: var(--dsw-alias-state-error-primary, #ef4444);\n}\n\n.dsh-confirm-copy h3 {\n  margin: 0;\n  font-size: 16px;\n  font-weight: 600;\n  letter-spacing: -0.015em;\n}\n\n.dsh-confirm-copy p {\n  margin: 8px 0 0;\n  color: var(--dsw-alias-label-tertiary);\n  font-size: 13px;\n  line-height: 1.6;\n}\n\n.dsh-confirm-actions {\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n  margin-top: 22px;\n}\n\n.dsh-confirm button {\n  height: 34px;\n  padding: 0 15px;\n  font: inherit;\n  font-size: 13px;\n  font-weight: 500;\n  cursor: pointer;\n  border-radius: 8px;\n  border: 0.5px solid var(--dsw-alias-border-l4);\n  background: var(--dsw-alias-bg-layer-2);\n  color: inherit;\n  transition: background 0.14s ease, opacity 0.14s ease, transform 0.12s ease;\n}\n\n@media (hover: hover) {\n  .dsh-confirm button:hover:not(:disabled) {\n    background: var(--dsw-alias-interactive-bg-hover);\n  }\n}\n\n.dsh-confirm button:active:not(:disabled) {\n  transform: scale(0.98);\n}\n\n.dsh-confirm button:disabled {\n  opacity: 0.48;\n  cursor: default;\n}\n\n.dsh-confirm .dsh-confirm-delete {\n  border-color: transparent;\n  background: var(--dsw-alias-state-error-primary, #dc2626);\n  color: #fff;\n}\n\n@media (hover: hover) {\n  .dsh-confirm .dsh-confirm-delete:hover:not(:disabled) {\n    background: var(--dsw-alias-state-error-primary, #dc2626);\n    opacity: 0.9;\n  }\n}\n\n/* \u2500\u2500 Responsive & Input Modality \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500 */\n\n@media (pointer: coarse) {\n  .dsh-ext-search input,\n  .dsh-ext-selects select,\n  .dsh-ext fieldset input:not([type=checkbox]):not([type=range]),\n  .dsh-ext fieldset select,\n  .dsh-ext fieldset textarea,\n  .dsh-ext-group-row input {\n    font-size: 16px;\n  }\n}\n\n@media (max-width: 720px) {\n  .dsh-ext-topbar,\n  .dsh-ext-actionbar,\n  .dsh-ext-standalone-head {\n    flex-direction: column;\n    align-items: flex-start;\n    gap: 12px;\n  }\n\n  .dsh-ext-stats {\n    grid-template-columns: repeat(2, 1fr);\n  }\n\n  .dsh-ext fieldset,\n  .dsh-ext-drawer-grid {\n    grid-template-columns: 1fr;\n  }\n\n  .dsh-ext-skill-summary,\n  .dsh-ext-mcp-top {\n    flex-direction: column;\n    align-items: flex-start;\n    gap: 10px;\n  }\n\n  .dsh-ext-row-meta,\n  .dsh-ext-row-actions {\n    width: 100%;\n    justify-content: flex-end;\n  }\n\n  .dsh-ext-transport-switch {\n    grid-template-columns: 1fr;\n  }\n}\n";

// src/client/index.jsx
var import_jsx_runtime = require("react/jsx-runtime");
var inject = ["slots", "locale", "connection"];
var namespace = "settings.extension-manager";
var settingsPollIntervalMs = 3e3;
function apply(ctx) {
  const controller = new ExtensionsController((endpoint, args, signal) => ctx.connection.rpc.call("/extensions", endpoint, args, signal));
  let catalogTimer;
  const refreshSlashCatalog = () => {
    window.clearTimeout(catalogTimer);
    catalogTimer = window.setTimeout(() => ctx.emit("connection/reset"), 350);
  };
  ctx.effect(() => ctx.locale.register(namespace, { zh, en }));
  ctx.effect(() => () => {
    window.clearTimeout(catalogTimer);
    controller.dispose();
  });
  ctx.effect(() => {
    const style = document.createElement("style");
    style.textContent = styles_default;
    document.head.append(style);
    return () => style.remove();
  });
  ctx.on("connection/reset", () => {
    void controller.request("list");
  });
  const t = ctx.locale.bind(namespace);
  const request = async (endpoint, args, options) => {
    const ok = await controller.request(endpoint, args, options);
    if (ok && refreshesSlashCatalog(endpoint, options)) refreshSlashCatalog();
    return ok;
  };
  const face = { hooks: { manager: controller }, request };
  const PANEL_ID = "skill-mcp";
  ctx.slots.inject("main", () => ctx.slots.register({
    name: "main",
    key: PANEL_ID,
    locale: namespace,
    inject: () => face
  }, SkillMcpPage));
  ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({
    name: "sidebar.panellist",
    id: PANEL_ID,
    order: 21,
    locale: namespace,
    label: () => t("panel")
  }, SkillMcpIcon));
}
var IconProps = { viewBox: "0 0 16 16", width: 14, height: 14, fill: "none", stroke: "currentColor", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true" };
var Icons = {
  search: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...IconProps, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", { cx: "7", cy: "7", r: "4.5" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m10.5 10.5 3 3" })
  ] }),
  plus: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...IconProps, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 3.25v9.5M3.25 8h9.5" }) }),
  refresh: ({ spinning = false } = {}) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...IconProps, className: spinning ? "dsh-ext-spin" : void 0, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13 8a5 5 0 1 1-1.35-3.42" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13 2.75V5.5h-2.75" })
  ] }),
  chevron: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...IconProps, width: 13, height: 13, className: "dsh-ext-chevron", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m6 4 4 4-4 4" }) }),
  folder: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...IconProps, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M2 4.5A1.25 1.25 0 0 1 3.25 3.25H6l1.4 1.5h5.35A1.25 1.25 0 0 1 14 6v5.5a1.25 1.25 0 0 1-1.25 1.25H3.25A1.25 1.25 0 0 1 2 11.5v-7Z" }) }),
  server: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...IconProps, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "2.25", y: "2.75", width: "11.5", height: "4.25", rx: "1.25" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "2.25", y: "9", width: "11.5", height: "4.25", rx: "1.25" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5 4.9h.01M5 11.15h.01", strokeWidth: "2" })
  ] }),
  edit: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...IconProps, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M11.3 2.7a1.3 1.3 0 0 1 1.85 1.85L5.8 11.9l-2.6.65.65-2.6 7.45-7.25Z" }) }),
  trash: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...IconProps, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M3 4.5h10M6 4.5V3.25a.75.75 0 0 1 .75-.75h2.5a.75.75 0 0 1 .75.75V4.5m1.75 0-.55 8a1.25 1.25 0 0 1-1.25 1.15H6.05A1.25 1.25 0 0 1 4.8 12.5l-.55-8" }) }),
  copy: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...IconProps, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", { x: "5.5", y: "5.5", width: "7.75", height: "7.75", rx: "1.25" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10.5 5.5V4A1.25 1.25 0 0 0 9.25 2.75H4A1.25 1.25 0 0 0 2.75 4v5.25A1.25 1.25 0 0 0 4 10.5h1.5" })
  ] }),
  check: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...IconProps, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m3.5 8.5 3 3 6-6.5" }) }),
  x: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...IconProps, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "m4.25 4.25 7.5 7.5M11.75 4.25l-7.5 7.5" }) }),
  alert: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...IconProps, width: 16, height: 16, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 2.25 14 13H2L8 2.25Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 6.5v3M8 11.2h.01" })
  ] }),
  sparkles: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { ...IconProps, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 2.25 9.25 6l3.75 1.25L9.25 8.5 8 12.25 6.75 8.5 3 7.25 6.75 6 8 2.25Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12.5 10.5l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5.5-1.5Z", strokeWidth: "1.2" })
  ] }),
  wrench: () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", { ...IconProps, width: 13, height: 13, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M9.6 2.9a3.2 3.2 0 0 0-3.1 4L2.8 10.6a1.4 1.4 0 1 0 2 2l3.7-3.7a3.2 3.2 0 0 0 4-3.1L10.7 7.6 8.4 5.3l1.2-2.4Z" }) })
};
function SkillMcpIcon({ size = 16 }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", { viewBox: "0 0 16 16", width: size, height: size, fill: "none", "aria-hidden": "true", className: "dsh-ext-nav-icon", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M5.5 2v3M10.5 2v3M3.5 5h9v3.8c0 2.2-1.8 4-4 4h-1c-2.2 0-4-1.8-4-4V5z", stroke: "currentColor", strokeWidth: "1.35", strokeLinecap: "round", strokeLinejoin: "round" }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M8 12.8v1.7", stroke: "currentColor", strokeWidth: "1.35", strokeLinecap: "round" })
  ] });
}
function ToggleSwitch({ checked, disabled, label, onChange }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "button",
    {
      type: "button",
      role: "switch",
      "aria-checked": checked,
      "aria-label": label,
      disabled,
      className: `dsh-ext-switch${checked ? " is-on" : ""}`,
      onClick: onChange,
      children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-switch-thumb", "aria-hidden": "true" })
    }
  );
}
function CopyButton({ value, t, className = "" }) {
  const [copied, setCopied] = (0, import_react.useState)(false);
  const timerRef = (0, import_react.useRef)();
  (0, import_react.useEffect)(() => () => window.clearTimeout(timerRef.current), []);
  const handleCopy = async (event) => {
    event.stopPropagation();
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => setCopied(false), 1600);
    } catch {
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
    "button",
    {
      type: "button",
      className: `dsh-ext-icon-btn${copied ? " is-copied" : ""} ${className}`.trim(),
      title: t(copied ? "copied" : "copy"),
      "aria-label": t(copied ? "copied" : "copy"),
      onClick: handleCopy,
      children: copied ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.check, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.copy, {})
    }
  );
}
function ToastBar({ state, t }) {
  const [showSaved, setShowSaved] = (0, import_react.useState)(false);
  (0, import_react.useEffect)(() => {
    if (!state.saved) {
      setShowSaved(false);
      return;
    }
    setShowSaved(true);
    const timer = window.setTimeout(() => setShowSaved(false), 2400);
    return () => window.clearTimeout(timer);
  }, [state.saved, state.revision]);
  if (state.error) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-toast is-error", role: "alert", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.alert, {}),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(state.error) })
    ] });
  }
  if (showSaved) {
    return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-toast is-success", role: "status", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.check, {}),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("saved") })
    ] });
  }
  return null;
}
function useLiveRefresh(request) {
  (0, import_react.useEffect)(() => {
    void request("list");
    let timer;
    const poll = () => {
      if (document.visibilityState === "visible") void request("list", {}, { silent: true });
      timer = window.setTimeout(poll, settingsPollIntervalMs);
    };
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void request("list", {}, { silent: true });
    };
    timer = window.setTimeout(poll, settingsPollIntervalMs);
    document.addEventListener("visibilitychange", refreshWhenVisible);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", refreshWhenVisible);
    };
  }, [request]);
}
function skillState(skill) {
  return !skill.valid ? "invalid" : !skill.sourceEnabled || !skill.modelInvocable && !skill.userInvocable ? "disabled" : skill.shadowed ? "shadowed" : !skill.modelInvocable ? "manual" : "available";
}
function mcpState(row) {
  const tools = row.tools ?? [];
  return !row.enabled ? "disabled" : tools.length > 0 ? "available" : "waiting";
}
function transportLabel(transport, t) {
  if (transport === "stdio") return t("stdio");
  if (transport === "streamable-http") return "HTTP";
  if (transport === "sse") return "SSE";
  return transport;
}
function SkillMcpPage({ t, useManager, request }) {
  const state = useManager((value) => value);
  const [activeTab, setActiveTab] = (0, import_react.useState)("skills");
  const [skillForm, setSkillForm] = (0, import_react.useState)("");
  const [mcpAdding, setMcpAdding] = (0, import_react.useState)(false);
  const tabRefs = (0, import_react.useRef)([]);
  useLiveRefresh(request);
  const busy = state.loading || state.saving;
  const sources = state.sources ?? [];
  const skills = state.skills ?? [];
  const mcpRows = (state.extensions ?? []).filter((row) => row.kind === "mcp");
  const activeMcpCount = mcpRows.filter((row) => row.enabled).length;
  const tabs = [
    { id: "skills", label: t("navSkill"), count: skills.length },
    { id: "mcp", label: t("navMcp"), count: mcpRows.length, subCount: activeMcpCount }
  ];
  const onTabKeyDown = (event, index) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = (index + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    setActiveTab(tabs[next].id);
    tabRefs.current[next]?.focus();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-ext-page", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-shell", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "dsh-ext-topbar", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-brand", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-title-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { className: "dsh-ext-page-title", children: t("panelTitle") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastBar, { state, t })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dsh-ext-page-intro", children: t("panelIntro") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-ext-topbar-right", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-ext-segmented", role: "tablist", "aria-label": t("panelTitle"), children: tabs.map((tab, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
        "button",
        {
          ref: (el) => {
            tabRefs.current[index] = el;
          },
          type: "button",
          role: "tab",
          "aria-selected": activeTab === tab.id,
          tabIndex: activeTab === tab.id ? 0 : -1,
          className: activeTab === tab.id ? "is-active" : void 0,
          onClick: () => setActiveTab(tab.id),
          onKeyDown: (event) => onTabKeyDown(event, index),
          children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: tab.label }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-tab-count", children: tab.count })
          ]
        },
        tab.id
      )) }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-actionbar", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dsh-ext-actionbar-hint", children: t(activeTab === "skills" ? "skillIntro" : "mcpIntro") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-actionbar-btns", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            type: "button",
            className: "dsh-ext-btn dsh-ext-btn-icon",
            disabled: busy,
            title: t("refresh"),
            "aria-label": t("refresh"),
            onClick: () => request("list", {}, activeTab === "skills" ? { refreshSlashCatalog: true } : void 0),
            children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.refresh, { spinning: busy })
          }
        ),
        activeTab === "skills" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "button",
            {
              type: "button",
              className: `dsh-ext-btn${skillForm === "source" ? " is-selected" : ""}`,
              disabled: busy || !state.revision,
              onClick: () => setSkillForm((prev) => prev === "source" ? "" : "source"),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.folder, {}),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("add") })
              ]
            }
          ),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
            "button",
            {
              type: "button",
              className: "dsh-ext-btn dsh-ext-btn-primary",
              disabled: busy || sources.length === 0,
              onClick: () => setSkillForm((prev) => prev === "skill" ? "" : "skill"),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.plus, {}),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("newSkill") })
              ]
            }
          )
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            type: "button",
            className: "dsh-ext-btn dsh-ext-btn-primary",
            disabled: busy || !state.revision,
            onClick: () => setMcpAdding((prev) => !prev),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.plus, {}),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("addMcp") })
            ]
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", { className: "dsh-ext-main", children: activeTab === "skills" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkillSection, { t, useManager, request, form: skillForm, setForm: setSkillForm, managedShell: true }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(McpSection, { t, useManager, request, adding: mcpAdding, setAdding: setMcpAdding, managedShell: true }) })
  ] }) });
}
function SkillSection({ t, useManager, request, form: externalForm, setForm: setExternalForm, managedShell = false }) {
  const state = useManager((value) => value);
  const [localForm, setLocalForm] = (0, import_react.useState)("");
  const form = setExternalForm ? externalForm : localForm;
  const setForm = setExternalForm ?? setLocalForm;
  const [query, setQuery] = (0, import_react.useState)("");
  const [sourceFilter, setSourceFilter] = (0, import_react.useState)("all");
  const [groupFilter, setGroupFilter] = (0, import_react.useState)("all");
  const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
  const busy = state.loading || state.saving;
  const sources = state.sources ?? [];
  const skills = state.skills ?? [];
  const groups = [...new Set(skills.map((skill) => skill.group).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  const lowerQuery = query.trim().toLowerCase();
  const visible = skills.filter((skill) => {
    const source = sources.find((item) => item.id === skill.sourceId);
    const matchesQuery = !lowerQuery || `${skill.name} ${skill.description} ${source?.location ?? ""} ${skill.group ?? ""}`.toLowerCase().includes(lowerQuery);
    return matchesQuery && (sourceFilter === "all" || skill.sourceId === sourceFilter) && (groupFilter === "all" || (groupFilter === "ungrouped" ? !skill.group : skill.group === groupFilter)) && (statusFilter === "all" || skillState(skill) === statusFilter);
  });
  const counts = {
    all: skills.length,
    available: skills.filter((skill) => skill.valid && skill.modelInvocable && skill.sourceEnabled && !skill.shadowed).length,
    manual: skills.filter((skill) => skill.valid && !skill.modelInvocable && skill.userInvocable && skill.sourceEnabled).length,
    invalid: skills.filter((skill) => !skill.valid).length
  };
  const statItems = [
    { id: "all", label: t("stat_all"), value: counts.all, tone: "neutral" },
    { id: "available", label: t("stat_automatic"), value: counts.available, tone: "success" },
    { id: "manual", label: t("stat_manual"), value: counts.manual, tone: "warn" },
    { id: "invalid", label: t("stat_invalid"), value: counts.invalid, tone: counts.invalid > 0 ? "error" : "neutral" }
  ];
  const hasFilters = Boolean(lowerQuery) || sourceFilter !== "all" || groupFilter !== "all" || statusFilter !== "all";
  const resetFilters = () => {
    setQuery("");
    setSourceFilter("all");
    setGroupFilter("all");
    setStatusFilter("all");
  };
  (0, import_react.useEffect)(() => {
    if (!managedShell) {
      void request("list");
      let timer;
      const poll = () => {
        if (document.visibilityState === "visible") void request("list", {}, { silent: true });
        timer = window.setTimeout(poll, settingsPollIntervalMs);
      };
      timer = window.setTimeout(poll, settingsPollIntervalMs);
      return () => window.clearTimeout(timer);
    }
  }, [managedShell, request]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "dsh-ext dsh-skill-manager", children: [
    !managedShell && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "dsh-ext-standalone-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: t("navSkill") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("skillIntro") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-actionbar-btns", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-btn dsh-ext-btn-icon", disabled: busy, title: t("refresh"), "aria-label": t("refresh"), onClick: () => request("list", {}, { refreshSlashCatalog: true }), children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.refresh, { spinning: busy }) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", className: "dsh-ext-btn", disabled: busy || !state.revision, onClick: () => setForm("source"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.folder, {}),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("add") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", className: "dsh-ext-btn dsh-ext-btn-primary", disabled: busy || sources.length === 0, onClick: () => setForm("skill"), children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.plus, {}),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("newSkill") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastBar, { state, t })
    ] }),
    form === "source" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkillSourceAddForm, { t, busy, onCancel: () => setForm(""), onSave: async (args) => {
      if (await request("add-skill", args)) setForm("");
    } }),
    form === "skill" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewSkillForm, { sources, t, busy, onCancel: () => setForm(""), onSave: async (args) => {
      if (await request("create-skill", args)) setForm("");
    } }),
    sources.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-ext-stats", role: "group", "aria-label": t("filterStatus"), children: statItems.map((item) => {
        const active = statusFilter === item.id;
        return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            type: "button",
            "aria-pressed": active,
            className: `dsh-ext-stat tone-${item.tone}${active ? " is-active" : ""}`,
            onClick: () => setStatusFilter((prev) => prev === item.id && item.id !== "all" ? "all" : item.id),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dsh-ext-stat-top", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dsh-ext-dot dot-${item.tone}`, "aria-hidden": "true" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-stat-label", children: item.label })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { className: "dsh-ext-stat-value", children: item.value })
            ]
          },
          item.id
        );
      }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkillSources, { sources, skills, t, busy, request }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-filterbar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-search", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.search, {}),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
            "input",
            {
              type: "search",
              value: query,
              "aria-label": t("search"),
              onChange: (event) => setQuery(event.target.value),
              placeholder: t("searchPlaceholder")
            }
          ),
          query && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-search-clear", "aria-label": t("clearSearch"), onClick: () => setQuery(""), children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.x, {}) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-selects", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", { "aria-label": t("filterSource"), value: sourceFilter, onChange: (event) => setSourceFilter(event.target.value), children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "all", children: t("filterAllSources") }),
            sources.map((source) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: source.id, children: source.id }, source.id))
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", { "aria-label": t("filterGroup"), value: groupFilter, onChange: (event) => setGroupFilter(event.target.value), children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "all", children: t("filterAllGroups") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "ungrouped", children: t("ungrouped") }),
            groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: group, children: group }, group))
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", { "aria-label": t("filterStatus"), value: statusFilter, onChange: (event) => setStatusFilter(event.target.value), children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "all", children: t("filterAllStatuses") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "available", children: t("stat_automatic") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "manual", children: t("stat_manual") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "disabled", children: t("disabled") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "invalid", children: t("stat_invalid") }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "shadowed", children: t("skillStatusShadowed") })
          ] }),
          hasFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-link-btn", onClick: resetFilters, children: t("resetFilters") })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "dsh-ext-surface", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "dsh-ext-surface-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: t("skillLibrary") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-count", children: t("showingCount").replace("{visible}", visible.length).replace("{all}", skills.length) })
        ] }),
        visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-empty", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-ext-empty-icon", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.sparkles, {}) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: t(hasFilters ? "noFilterResults" : "noSkillsFound") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t(hasFilters ? "noFilterResultsHint" : "noSkillsFoundHint") }),
          hasFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-btn", onClick: resetFilters, children: t("resetFilters") })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { className: "dsh-ext-list", children: visible.map((skill) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          SkillRow,
          {
            skill,
            source: sources.find((item) => item.id === skill.sourceId),
            groups,
            t,
            busy,
            request
          },
          `${skill.sourceId}:${skill.relativePath}`
        )) })
      ] })
    ] }),
    sources.length === 0 && !form && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "dsh-ext-surface dsh-ext-empty dsh-ext-empty-lg", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-ext-empty-icon", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.folder, {}) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: t("emptySkills") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("emptySkillsHint") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", className: "dsh-ext-btn dsh-ext-btn-primary", disabled: busy || !state.revision, onClick: () => setForm("source"), children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.plus, {}),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("add") })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dsh-ext-footnote", children: t("skillFootnote") })
  ] });
}
function SkillSources({ sources, skills, t, busy, request }) {
  const [editing, setEditing] = (0, import_react.useState)("");
  const [confirming, setConfirming] = (0, import_react.useState)("");
  const hasAttention = sources.some((source) => !source.enabled || Boolean(source.issue));
  const [open, setOpen] = (0, import_react.useState)(() => hasAttention || skills.length === 0);
  const target = sources.find((source) => source.id === confirming);
  const enabledCount = sources.filter((source) => source.enabled).length;
  (0, import_react.useEffect)(() => {
    if (sources.some((source) => Boolean(source.issue))) setOpen(true);
  }, [sources]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: `dsh-ext-surface dsh-ext-sources${open ? " is-open" : ""}`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", className: "dsh-ext-sources-toggle", "aria-expanded": open, onClick: () => setOpen((prev) => !prev), children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.chevron, {}),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-sources-title", children: t("skillSources") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-count", children: t("enabledCount").replace("{enabled}", enabledCount).replace("{total}", sources.length) }),
        hasAttention && !open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-dot dot-warn", "aria-hidden": "true" })
      ] }),
      open && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { className: "dsh-ext-list", children: sources.map((source) => {
        const count = skills.filter((skill) => skill.sourceId === source.id).length;
        const tone = source.issue ? "error" : source.enabled ? "success" : "neutral";
        return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { className: "dsh-ext-row", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-row-main", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-row-title", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dsh-ext-dot dot-${tone}`, "aria-hidden": "true" }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: source.id }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-count", children: count }),
              source.issue && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-pill pill-error", children: t(`issue_${source.issue}`) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-code-line", children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { title: source.location, children: source.location }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyButton, { value: source.location, t })
            ] })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-row-actions", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-icon-btn", disabled: busy, title: t("edit"), "aria-label": `${t("edit")} ${source.id}`, onClick: () => setEditing(editing === source.id ? "" : source.id), children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.edit, {}) }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-icon-btn is-danger", disabled: busy, title: t("delete"), "aria-label": `${t("delete")} ${source.id}`, onClick: () => setConfirming(source.id), children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.trash, {}) }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
              ToggleSwitch,
              {
                checked: source.enabled,
                disabled: busy,
                label: `${t(source.enabled ? "disable" : "enable")} ${source.id}`,
                onChange: () => request("enable", { id: source.id, enabled: !source.enabled }, { refreshSlashCatalog: true })
              }
            )
          ] }),
          editing === source.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkillSourceEditForm, { source, t, busy, onCancel: () => setEditing(""), onSave: async (args) => {
            if (await request("update-skill-source", args)) setEditing("");
          } })
        ] }, source.id);
      }) })
    ] }),
    target && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      ConfirmDialog,
      {
        title: t("deleteExtensionTitle"),
        message: t("deleteExtensionConfirm").replace("{name}", target.id),
        t,
        busy,
        onCancel: () => setConfirming(""),
        onConfirm: async () => {
          if (await request("delete-extension", { id: target.id }, { refreshSlashCatalog: true })) {
            setEditing("");
            setConfirming("");
          }
        }
      }
    )
  ] });
}
function SkillRow({ skill, source, groups, t, busy, request }) {
  const [expanded, setExpanded] = (0, import_react.useState)(false);
  const [editing, setEditing] = (0, import_react.useState)(false);
  const [confirming, setConfirming] = (0, import_react.useState)(false);
  const state = skillState(skill);
  const tone = state === "available" ? "success" : state === "manual" ? "warn" : state === "invalid" ? "error" : state === "shadowed" ? "accent" : "neutral";
  const invocation = skill.modelInvocable && skill.userInvocable ? "both" : skill.modelInvocable ? "modelOnly" : skill.userInvocable ? "manualOnly" : "none";
  const statusLabel = !skill.valid ? "skillStatusInvalid" : !skill.sourceEnabled ? "skillStatusSourceDisabled" : skill.shadowed ? "skillStatusShadowed" : "";
  const update = (patch) => request("set-skill-invocation", {
    sourceId: skill.sourceId,
    relativePath: skill.relativePath,
    skillRevision: skill.revision,
    modelInvocable: skill.modelInvocable,
    userInvocable: skill.userInvocable,
    ...patch
  });
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { className: `dsh-ext-row dsh-ext-skill-row${expanded ? " is-open" : ""}`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-skill-summary", onClick: () => setExpanded((prev) => !prev), children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-row-main", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-row-title", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dsh-ext-dot dot-${tone}`, "aria-hidden": "true" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: skill.name }),
          skill.group && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-pill pill-group", children: skill.group }),
          invocation !== "both" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-pill", children: t(`invocation_${invocation}`) }),
          statusLabel && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dsh-ext-pill pill-${tone}`, children: t(statusLabel) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dsh-ext-row-desc", children: skill.description || t("noDescription") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-row-meta", onClick: (event) => event.stopPropagation(), children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-meta-path", title: `${source?.id ?? skill.sourceId} \xB7 ${skill.relativePath}`, children: skill.sourceId }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            type: "button",
            className: "dsh-ext-disclosure-btn",
            "aria-expanded": expanded,
            onClick: () => setExpanded((prev) => !prev),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t(expanded ? "collapse" : "details") }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.chevron, {})
            ]
          }
        )
      ] })
    ] }),
    expanded && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-drawer", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-drawer-path", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("code", { children: [
          source?.id,
          " / ",
          skill.relativePath
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-pill", children: t(`format_${skill.format}`) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyButton, { value: skill.relativePath, t })
      ] }),
      skill.whenToUse && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-drawer-block", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { children: t("whenToUse") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: skill.whenToUse })
      ] }),
      skill.issues.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-drawer-alert", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h4", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.alert, {}),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("diagnostics") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { children: skill.issues.map((issue) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: t(`issue_${issue}`) }, issue)) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-drawer-grid", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-drawer-block", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { children: t("invocation") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-ext-check", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", checked: skill.modelInvocable, disabled: busy || !skill.valid, onChange: (event) => update({ modelInvocable: event.target.checked }) }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("modelInvocable") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-ext-check", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", checked: skill.userInvocable, disabled: busy || !skill.valid, onChange: (event) => update({ userInvocable: event.target.checked }) }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("userInvocable") })
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkillGroupEditor, { skill, groups, t, busy, request })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-drawer-block", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { children: t("resources") }),
        skill.resources.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-ext-chips", children: skill.resources.map((path) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { children: path }, path)) }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dsh-ext-muted", children: t("noResources") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-drawer-footer", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", className: "dsh-ext-btn", disabled: busy || !skill.valid, onClick: () => setEditing((prev) => !prev), children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.edit, {}),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("edit") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", className: "dsh-ext-btn dsh-ext-btn-danger", disabled: busy || !skill.valid, onClick: () => setConfirming(true), children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.trash, {}),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("delete") })
        ] })
      ] }),
      editing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SkillEditForm, { skill, t, busy, onCancel: () => setEditing(false), onSave: async (args) => {
        if (await request("update-skill", args)) setEditing(false);
      } })
    ] }),
    confirming && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      ConfirmDialog,
      {
        title: t("deleteSkillTitle"),
        message: t("deleteSkillConfirm").replace("{name}", skill.name),
        t,
        busy,
        onCancel: () => setConfirming(false),
        onConfirm: async () => {
          const ok = await request("delete-skill", {
            sourceId: skill.sourceId,
            relativePath: skill.relativePath,
            skillRevision: skill.revision
          });
          if (!ok) setConfirming(false);
        }
      }
    )
  ] });
}
function McpSection({ t, useManager, request, adding: externalAdding, setAdding: setExternalAdding, managedShell = false }) {
  const state = useManager((value) => value);
  const [localAdding, setLocalAdding] = (0, import_react.useState)(false);
  const adding = setExternalAdding ? externalAdding : localAdding;
  const setAdding = setExternalAdding ?? setLocalAdding;
  const [editingId, setEditingId] = (0, import_react.useState)("");
  const [confirming, setConfirming] = (0, import_react.useState)("");
  const [query, setQuery] = (0, import_react.useState)("");
  const [statusFilter, setStatusFilter] = (0, import_react.useState)("all");
  const busy = state.loading || state.saving;
  const rows = (state.extensions ?? []).filter((row) => row.kind === "mcp");
  const lowerQuery = query.trim().toLowerCase();
  const counts = {
    all: rows.length,
    available: rows.filter((row) => mcpState(row) === "available").length,
    waiting: rows.filter((row) => mcpState(row) === "waiting").length,
    disabled: rows.filter((row) => mcpState(row) === "disabled").length
  };
  const statItems = [
    { id: "all", label: t("stat_all"), value: counts.all, tone: "neutral" },
    { id: "available", label: t("status_available"), value: counts.available, tone: "success" },
    { id: "waiting", label: t("status_waiting"), value: counts.waiting, tone: counts.waiting > 0 ? "warn" : "neutral" },
    { id: "disabled", label: t("status_disabled"), value: counts.disabled, tone: "neutral" }
  ];
  const visible = rows.filter((row) => {
    const matchesQuery = !lowerQuery || `${row.id} ${row.location} ${row.transport}`.toLowerCase().includes(lowerQuery);
    return matchesQuery && (statusFilter === "all" || mcpState(row) === statusFilter);
  });
  const hasFilters = Boolean(lowerQuery) || statusFilter !== "all";
  (0, import_react.useEffect)(() => {
    if (!managedShell) {
      void request("list");
      let timer;
      const poll = () => {
        if (document.visibilityState === "visible") void request("list", {}, { silent: true });
        timer = window.setTimeout(poll, settingsPollIntervalMs);
      };
      timer = window.setTimeout(poll, settingsPollIntervalMs);
      return () => window.clearTimeout(timer);
    }
  }, [managedShell, request]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "dsh-ext dsh-mcp-manager", children: [
    !managedShell && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "dsh-ext-standalone-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: t("navMcp") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("mcpIntro") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-actionbar-btns", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-btn dsh-ext-btn-icon", disabled: busy, title: t("refresh"), "aria-label": t("refresh"), onClick: () => request("list"), children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.refresh, { spinning: busy }) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", className: "dsh-ext-btn dsh-ext-btn-primary", disabled: busy || !state.revision, onClick: () => setAdding((prev) => !prev), children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.plus, {}),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("addMcp") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastBar, { state, t })
    ] }),
    adding && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(McpForm, { t, busy, onCancel: () => setAdding(false), onSave: async (args) => {
      if (await request("add-mcp", args)) setAdding(false);
    } }),
    rows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-ext-stats", role: "group", "aria-label": t("filterStatus"), children: statItems.map((item) => {
        const active = statusFilter === item.id;
        return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            type: "button",
            "aria-pressed": active,
            className: `dsh-ext-stat tone-${item.tone}${active ? " is-active" : ""}`,
            onClick: () => setStatusFilter((prev) => prev === item.id && item.id !== "all" ? "all" : item.id),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dsh-ext-stat-top", children: [
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dsh-ext-dot dot-${item.tone}`, "aria-hidden": "true" }),
                /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-stat-label", children: item.label })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { className: "dsh-ext-stat-value", children: item.value })
            ]
          },
          item.id
        );
      }) }),
      rows.length > 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-ext-filterbar dsh-ext-filterbar-single", children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-search", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.search, {}),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "input",
          {
            type: "search",
            value: query,
            "aria-label": t("search"),
            onChange: (event) => setQuery(event.target.value),
            placeholder: t("mcpSearchPlaceholder")
          }
        ),
        query && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-search-clear", "aria-label": t("clearSearch"), onClick: () => setQuery(""), children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.x, {}) })
      ] }) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "dsh-ext-surface", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "dsh-ext-surface-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: t("mcp") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-count", children: t("showingCount").replace("{visible}", visible.length).replace("{all}", rows.length) })
        ] }),
        visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-empty", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-ext-empty-icon", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.server, {}) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: t("emptyMcpFilter") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("emptyMcpFilterHint") }),
          hasFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-btn", onClick: () => {
            setQuery("");
            setStatusFilter("all");
          }, children: t("resetFilters") })
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", { className: "dsh-ext-list", children: visible.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          McpRow,
          {
            row,
            t,
            busy,
            editing: editingId === row.id,
            onToggleEdit: () => setEditingId((prev) => prev === row.id ? "" : row.id),
            onCloseEdit: () => setEditingId(""),
            onDelete: () => setConfirming(row.id),
            request
          },
          row.id
        )) })
      ] })
    ] }),
    rows.length === 0 && !adding && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "dsh-ext-surface dsh-ext-empty dsh-ext-empty-lg", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-ext-empty-icon", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.server, {}) }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: t("emptyMcp") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: t("emptyMcpHint") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", { type: "button", className: "dsh-ext-btn dsh-ext-btn-primary", disabled: busy || !state.revision, onClick: () => setAdding(true), children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.plus, {}),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("addMcp") })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dsh-ext-footnote", children: t("mcpFootnote") }),
    confirming && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      ConfirmDialog,
      {
        title: t("deleteMcpTitle"),
        message: t("deleteMcpConfirm").replace("{name}", confirming),
        t,
        busy,
        onCancel: () => setConfirming(""),
        onConfirm: async () => {
          if (await request("delete-extension", { id: confirming })) {
            setEditingId("");
            setConfirming("");
          }
        }
      }
    )
  ] });
}
function McpRow({ row, t, busy, editing, onToggleEdit, onCloseEdit, onDelete, request }) {
  const [toolsOpen, setToolsOpen] = (0, import_react.useState)(false);
  const tools = row.tools ?? [];
  const state = mcpState(row);
  const tone = state === "available" ? "success" : state === "waiting" ? "warn" : "neutral";
  const prefix = `mcp__${row.id}__`;
  const fullTarget = row.configuration?.transport === "stdio" ? [row.configuration.command, ...row.configuration.args ?? []].join(" ") : row.configuration?.url ?? row.location;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { className: `dsh-ext-row dsh-ext-mcp-row${toolsOpen || editing ? " is-open" : ""}`, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-mcp-top", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-row-main", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-row-title", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dsh-ext-dot dot-${tone}${state === "waiting" ? " is-pulse" : ""}`, "aria-hidden": "true" }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: row.id }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-pill pill-mono", children: transportLabel(row.transport, t) }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `dsh-ext-status-text tone-${tone}`, children: t(`status_${state}`) })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-code-line", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { title: fullTarget, children: fullTarget }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CopyButton, { value: fullTarget, t })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-row-actions", children: [
        tools.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
          "button",
          {
            type: "button",
            className: `dsh-ext-tool-trigger${toolsOpen ? " is-open" : ""}`,
            "aria-expanded": toolsOpen,
            onClick: () => setToolsOpen((prev) => !prev),
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.wrench, {}),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("toolsCount").replace("{count}", tools.length) }),
              /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.chevron, {})
            ]
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: `dsh-ext-icon-btn${editing ? " is-active" : ""}`, disabled: busy, title: t("edit"), "aria-label": `${t("edit")} ${row.id}`, onClick: onToggleEdit, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.edit, {}) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-icon-btn is-danger", disabled: busy, title: t("delete"), "aria-label": `${t("delete")} ${row.id}`, onClick: onDelete, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.trash, {}) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          ToggleSwitch,
          {
            checked: row.enabled,
            disabled: busy,
            label: `${t(row.enabled ? "disable" : "enable")} ${row.id}`,
            onChange: () => request("enable", { id: row.id, enabled: !row.enabled })
          }
        )
      ] })
    ] }),
    toolsOpen && tools.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-ext-mcp-tools", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-ext-chips", children: tools.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", { title: name, children: name.startsWith(prefix) ? name.slice(prefix.length) : name }, name)) }) }),
    editing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(McpForm, { row, t, busy, onCancel: onCloseEdit, onSave: async (args) => {
      if (await request("update-mcp", args)) onCloseEdit();
    } })
  ] });
}
function SkillSourceAddForm({ t, busy, onSave, onCancel }) {
  const prefix = (0, import_react.useId)();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", { className: "dsh-ext-panel-form", onSubmit: (event) => {
    event.preventDefault();
    void onSave({ directory: new FormData(event.currentTarget).get("directory") });
  }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "dsh-ext-form-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: t("addSourceTitle") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-icon-btn", "aria-label": t("close"), onClick: onCancel, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.x, {}) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { disabled: busy, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-ext-span", htmlFor: `${prefix}-directory`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("directory") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: `${prefix}-directory`, name: "directory", required: true, autoFocus: true, autoComplete: "off", placeholder: t("directoryPlaceholder"), className: "is-mono" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-form-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-btn", onClick: onCancel, children: t("cancel") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "submit", className: "dsh-ext-btn dsh-ext-btn-primary", children: t(busy ? "saving" : "save") })
      ] })
    ] })
  ] });
}
function SkillSourceEditForm({ source, t, busy, onSave, onCancel }) {
  const prefix = (0, import_react.useId)();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", { className: "dsh-ext-inline-form", onSubmit: (event) => {
    event.preventDefault();
    void onSave({ id: source.id, directory: new FormData(event.currentTarget).get("directory") });
  }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { disabled: busy, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-ext-span", htmlFor: `${prefix}-directory`, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("directory") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: `${prefix}-directory`, name: "directory", required: true, autoComplete: "off", defaultValue: source.location, className: "is-mono" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-form-actions", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-btn", onClick: onCancel, children: t("cancel") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "submit", className: "dsh-ext-btn dsh-ext-btn-primary", children: t(busy ? "saving" : "saveChanges") })
    ] })
  ] }) });
}
function NewSkillForm({ sources, t, busy, onSave, onCancel }) {
  const prefix = (0, import_react.useId)();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", { className: "dsh-ext-panel-form", onSubmit: (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void onSave({
      sourceId: data.get("sourceId"),
      name: data.get("name"),
      description: data.get("description"),
      whenToUse: data.get("whenToUse"),
      modelInvocable: data.has("modelInvocable"),
      userInvocable: data.has("userInvocable"),
      structure: data.get("structure")
    });
  }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "dsh-ext-form-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: t("newSkillTitle") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-icon-btn", "aria-label": t("close"), onClick: onCancel, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.x, {}) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { disabled: busy, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { htmlFor: `${prefix}-sourceId`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("source") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", { id: `${prefix}-sourceId`, name: "sourceId", children: sources.map((source) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: source.id, children: source.id }, source.id)) })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { htmlFor: `${prefix}-name`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("skillName") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: `${prefix}-name`, name: "name", required: true, pattern: "[a-z0-9]+(?:-[a-z0-9]+)*", autoComplete: "off", placeholder: t("skillNamePlaceholder"), className: "is-mono" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-ext-span", htmlFor: `${prefix}-description`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("description") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", { id: `${prefix}-description`, name: "description", rows: 2, required: true })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-ext-span", htmlFor: `${prefix}-whenToUse`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("whenToUse") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", { id: `${prefix}-whenToUse`, name: "whenToUse", rows: 2 })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { htmlFor: `${prefix}-structure`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("structure") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", { id: `${prefix}-structure`, name: "structure", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "minimal", children: t("structureMinimal") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: "standard", children: t("structureStandard") })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-flags", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-field-label", children: t("invocation") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-ext-check", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", name: "modelInvocable", defaultChecked: true }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("modelInvocable") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-ext-check", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", name: "userInvocable", defaultChecked: true }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("userInvocable") })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-form-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-btn", onClick: onCancel, children: t("cancel") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "submit", className: "dsh-ext-btn dsh-ext-btn-primary", children: t(busy ? "saving" : "create") })
      ] })
    ] })
  ] });
}
function SkillEditForm({ skill, t, busy, onSave, onCancel }) {
  const prefix = (0, import_react.useId)();
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", { className: "dsh-ext-edit-form", onSubmit: (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    void onSave({
      sourceId: skill.sourceId,
      relativePath: skill.relativePath,
      skillRevision: skill.revision,
      description: data.get("description"),
      whenToUse: data.get("whenToUse"),
      content: data.get("content"),
      modelInvocable: data.has("modelInvocable"),
      userInvocable: data.has("userInvocable")
    });
  }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "dsh-ext-form-head is-compact", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", { children: t("editSkillTitle") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-icon-btn", "aria-label": t("close"), onClick: onCancel, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.x, {}) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { disabled: busy, children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-ext-span", htmlFor: `${prefix}-description`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("description") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", { id: `${prefix}-description`, name: "description", rows: 2, required: true, defaultValue: skill.description })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-ext-span", htmlFor: `${prefix}-whenToUse`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("whenToUse") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", { id: `${prefix}-whenToUse`, name: "whenToUse", rows: 2, defaultValue: skill.whenToUse })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-ext-span", htmlFor: `${prefix}-content`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("instructions") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", { id: `${prefix}-content`, name: "content", rows: 10, defaultValue: skill.content, className: "is-mono" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-flags dsh-ext-span", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-field-label", children: t("invocation") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-flags-inline", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-ext-check", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", name: "modelInvocable", defaultChecked: skill.modelInvocable }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("modelInvocable") })
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-ext-check", children: [
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { type: "checkbox", name: "userInvocable", defaultChecked: skill.userInvocable }),
            /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("userInvocable") })
          ] })
        ] })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-form-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-btn", onClick: onCancel, children: t("cancel") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "submit", className: "dsh-ext-btn dsh-ext-btn-primary", children: t(busy ? "saving" : "saveChanges") })
      ] })
    ] })
  ] });
}
function SkillGroupEditor({ skill, groups, t, busy, request }) {
  const currentGroup = skill.group ?? "";
  const [group, setGroup] = (0, import_react.useState)(currentGroup);
  const suggestions = (0, import_react.useId)();
  (0, import_react.useEffect)(() => setGroup(currentGroup), [currentGroup]);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", { className: "dsh-ext-group-form", onSubmit: (event) => {
    event.preventDefault();
    void request("set-skill-group", { sourceId: skill.sourceId, relativePath: skill.relativePath, skillRevision: skill.revision, group });
  }, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-field-label", children: t("customGroup") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-group-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { list: suggestions, value: group, maxLength: 64, disabled: busy || !skill.valid, onChange: (event) => setGroup(event.target.value), placeholder: t("groupPlaceholder") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "submit", className: "dsh-ext-btn", disabled: busy || !skill.valid || group.trim() === currentGroup, children: t("saveGroup") })
      ] })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("datalist", { id: suggestions, children: groups.map((name) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { value: name }, name)) })
  ] });
}
function McpForm({ row, t, busy, onSave, onCancel }) {
  const prefix = (0, import_react.useId)();
  const initial = row?.configuration ?? { transport: "stdio", command: "", args: [], cwd: "", url: "", reconnectInterval: 7 };
  const [transport, setTransport] = (0, import_react.useState)(initial.transport);
  const [reconnectInterval, setReconnectInterval] = (0, import_react.useState)(initial.reconnectInterval ?? 7);
  const transportRefs = (0, import_react.useRef)([]);
  const transports = [
    { id: "stdio", label: t("stdio") },
    { id: "streamable-http", label: t("http") },
    { id: "sse", label: t("sse") }
  ];
  const onTransportKeyDown = (event, index) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = (index + (event.key === "ArrowRight" ? 1 : -1) + transports.length) % transports.length;
    setTransport(transports[next].id);
    transportRefs.current[next]?.focus();
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", { className: row ? "dsh-ext-inline-form" : "dsh-ext-panel-form", onSubmit: (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    const configuration = JSON.stringify(transport === "stdio" ? { transport, command: data.command, args: (data.args ?? "").split(/\r?\n/).filter(Boolean), cwd: data.cwd ?? "", reconnectInterval } : { transport, url: data.url, reconnectInterval });
    void onSave({ id: row?.id ?? data.id, configuration });
  }, children: [
    !row && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { className: "dsh-ext-form-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { children: t("addMcpTitle") }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-icon-btn", "aria-label": t("close"), onClick: onCancel, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.x, {}) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { disabled: busy, children: [
      !row && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-ext-span", htmlFor: `${prefix}-id`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("id") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: `${prefix}-id`, name: "id", required: true, autoFocus: true, autoComplete: "off", pattern: "[A-Za-z0-9_\\-]{1,32}", maxLength: 32, placeholder: t("idPlaceholder"), className: "is-mono" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-span dsh-ext-field", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "dsh-ext-field-label", children: t("transport") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-ext-transport-switch", role: "radiogroup", "aria-label": t("transport"), children: transports.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "button",
          {
            ref: (el) => {
              transportRefs.current[index] = el;
            },
            type: "button",
            role: "radio",
            "aria-checked": transport === item.id,
            tabIndex: transport === item.id ? 0 : -1,
            className: transport === item.id ? "is-active" : void 0,
            onClick: () => setTransport(item.id),
            onKeyDown: (event) => onTransportKeyDown(event, index),
            children: item.label
          },
          item.id
        )) })
      ] }),
      transport === "stdio" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { htmlFor: `${prefix}-command`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("command") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: `${prefix}-command`, name: "command", required: true, autoComplete: "off", defaultValue: initial.command, placeholder: t("commandPlaceholder"), className: "is-mono" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { htmlFor: `${prefix}-cwd`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("cwd") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: `${prefix}-cwd`, name: "cwd", autoComplete: "off", defaultValue: initial.cwd, placeholder: t("cwdPlaceholder"), className: "is-mono" })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-ext-span", htmlFor: `${prefix}-args`, children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("args") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", { id: `${prefix}-args`, name: "args", rows: 3, defaultValue: (initial.args ?? []).join("\n"), placeholder: t("argsPlaceholder"), className: "is-mono" })
        ] })
      ] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { className: "dsh-ext-span", htmlFor: `${prefix}-url`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("url") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", { id: `${prefix}-url`, type: "url", name: "url", required: true, autoComplete: "off", defaultValue: initial.url, placeholder: t("urlPlaceholder"), className: "is-mono" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-span dsh-ext-slider-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-slider-head", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { htmlFor: `${prefix}-reconnect`, children: t("reconnectInterval") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "dsh-ext-slider-val", children: [
            reconnectInterval,
            " ",
            t("seconds")
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
          "input",
          {
            id: `${prefix}-reconnect`,
            type: "range",
            min: "3",
            max: "60",
            step: "1",
            value: reconnectInterval,
            onChange: (event) => setReconnectInterval(Number(event.target.value))
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-slider-scale", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
            "3",
            t("seconds")
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-link-btn", onClick: () => setReconnectInterval(7), children: t("reconnectDefault") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
            "60",
            t("seconds")
          ] })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "dsh-ext-slider-hint", children: t("reconnectIntervalDesc") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { className: "dsh-ext-span dsh-ext-security-note", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.alert, {}),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t("secret") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-ext-form-actions", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "dsh-ext-btn", onClick: onCancel, children: t("cancel") }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "submit", className: "dsh-ext-btn dsh-ext-btn-primary", children: t(busy ? "saving" : row ? "saveChanges" : "save") })
      ] })
    ] })
  ] });
}
function isOutsideDialog(event, element) {
  const rect = element.getBoundingClientRect();
  return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
}
function ConfirmDialog({ title, message, t, busy, onConfirm, onCancel }) {
  const dialog = (0, import_react.useRef)(null);
  const cancel = (0, import_react.useRef)(null);
  const pressedOutside = (0, import_react.useRef)(false);
  const titleId = (0, import_react.useId)();
  const messageId = (0, import_react.useId)();
  (0, import_react.useEffect)(() => {
    const node = dialog.current;
    if (!node) return;
    if (!node.open) node.showModal();
    cancel.current?.focus();
    return () => {
      if (node.open) node.close();
    };
  }, []);
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    "dialog",
    {
      ref: dialog,
      className: "dsh-confirm",
      closedby: busy ? "none" : "any",
      "aria-labelledby": titleId,
      "aria-describedby": messageId,
      onCancel: (event) => {
        event.preventDefault();
        if (!busy) onCancel();
      },
      onPointerDown: (event) => {
        pressedOutside.current = !busy && event.currentTarget === dialog.current && isOutsideDialog(event, event.currentTarget);
      },
      onPointerUp: (event) => {
        const outside = pressedOutside.current;
        pressedOutside.current = false;
        if (outside && !busy && isOutsideDialog(event, event.currentTarget)) onCancel();
      },
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "dsh-confirm-icon", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icons.alert, {}) }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-confirm-copy", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { id: titleId, children: title }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { id: messageId, children: message })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "dsh-confirm-actions", children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { ref: cancel, type: "button", autoFocus: true, disabled: busy, onClick: onCancel, children: t("cancel") }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { className: "dsh-confirm-delete", type: "button", disabled: busy, onClick: () => void onConfirm(), children: t(busy ? "deleting" : "confirmDelete") })
        ] })
      ]
    }
  );
}

return module.exports;}});
