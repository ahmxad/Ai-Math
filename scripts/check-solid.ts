/**
 * Rejects Solid 1.x APIs and JSX, by walking the syntax tree.
 *
 *   tsx scripts/check-solid.ts [files or directories]
 *
 * Without arguments it checks the whole project, package.json and tsconfig.json.
 * The rules follow the guide to Solid 2 that solid-js ships, node_modules/solid-js/CHEATSHEET.md. Mistakes that only show at run time
 * (such as untracked reads) are caught by Solid's own diagnostics in the tests.
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseSync, type ESTree, Visitor } from 'vite';

const REPO = resolve(import.meta.dirname, '..');
const PROJECT_PATHS = [
  'src',
  'tests',
  'scripts',
  'vite.config.ts',
  'vitest.config.ts',
  'playwright.config.ts',
];
const SKIPPED = /(^|\/)(node_modules|dist|\.venv|\.claude|tests\/fixtures)(\/|$)/;

const REMOVED_MODULES: Readonly<Record<string, string>> = {
  'solid-js/web': '@solidjs/web',
  'solid-js/store': 'solid-js',
  'solid-js/h': '@solidjs/h',
  'solid-js/html': '@solidjs/html',
  'solid-js/universal': '@solidjs/universal',
  'solid-js/jsx-runtime': '@solidjs/web/jsx-runtime',
  'solid-js/jsx-dev-runtime': '@solidjs/web/jsx-dev-runtime',
  'vite-plugin-solid': '@solidjs/vite-plugin',
};

const REMOVED_EXPORTS: Readonly<Record<string, string>> = {
  batch: 'automatic batching, or flush() to apply now',
  catchError: '<Errored> or the effect `error` option',
  classList: 'class with an object or array',
  createComputed: 'createMemo, a two-phase createEffect, or createSignal(fn)',
  createDynamic: 'dynamic() from @solidjs/web',
  createMutable: 'createStore with a draft setter',
  createResource: 'an async createMemo with <Loading>',
  createSelector: 'createProjection or createStore(fn)',
  enableScheduling: 'nothing, it was removed',
  equalFn: 'isEqual',
  ErrorBoundary: 'Errored',
  getListener: 'getObserver',
  Index: '<For keyed={false}>',
  indexArray: 'mapArray with keyed: false',
  mergeProps: 'merge (note: undefined now overrides)',
  modifyMutable: 'createStore with a draft setter',
  observable: 'a createEffect that pushes to the subscriber',
  on: 'the compute phase of createEffect',
  onError: '<Errored> or the effect `error` option',
  onMount: 'onSettled',
  produce: 'the store setter itself, which is draft-first',
  resetErrorBoundaries: 'nothing, boundaries recover on their own',
  splitProps: 'omit',
  startTransition: 'built-in transitions with isPending or <Loading>',
  Suspense: 'Loading',
  SuspenseList: 'Reveal',
  unwrap: 'snapshot',
  useTransition: 'built-in transitions with isPending or <Loading>',
  writeSignal: 'nothing, it was internal',
};

const REMOVED_NAMESPACES: Readonly<Record<string, string>> = {
  attr: 'a plain attribute',
  bool: 'a plain attribute with a boolean value',
  class: 'class with an object or array',
  on: 'onClick-style handlers, or a ref callback for listener options',
  oncapture: 'a ref callback that calls addEventListener with { capture: true }',
  style: 'style with an object',
  use: 'a ref directive factory',
};

const COMPONENT_TYPE = /^(Component|VoidComponent|ParentComponent|FlowComponent)$/;

export interface Violation {
  readonly file: string;
  readonly line: number;
  readonly column: number;
  readonly message: string;
}

type FunctionNode = ESTree.Function | ESTree.ArrowFunctionExpression;

export function checkSource(code: string, file: string): Violation[] {
  const violations: Violation[] = [];
  const report = (offset: number, message: string) => {
    const before = code.slice(0, offset).split('\n');
    violations.push({ file, line: before.length, column: (before.at(-1)?.length ?? 0) + 1, message });
  };

  const { program, comments, errors } = parseSync(file, code);
  for (const error of errors) report(error.labels[0]?.start ?? 0, `cannot parse: ${error.message}`);
  if (errors.length > 0) return violations;

  for (const comment of comments) {
    if (comment.type === 'Block' && comment.value.trim() === '@once') {
      report(comment.start, '/*@once*/ was removed. Keep the read reactive, or use untrack() outside JSX');
    }
  }

  const checkModule = (source: ESTree.Node | null) => {
    if (source?.type !== 'Literal' || typeof source.value !== 'string') return;
    const replacement = REMOVED_MODULES[source.value];
    if (replacement) report(source.start, `"${source.value}" is Solid 1.x. Use "${replacement}"`);
  };
  const checkExport = (name: string, offset: number) => {
    if (Object.hasOwn(REMOVED_EXPORTS, name)) {
      report(offset, `"${name}" is Solid 1.x. Use ${REMOVED_EXPORTS[name]}`);
    }
  };

  /** Local names of `createEffect`, and of `import * as Solid`. */
  const effectNames = new Set<string>();
  const solidNamespaces = new Set<string>();
  const components = new Set<FunctionNode>();

  const markComponent = (node: ESTree.Node | null | undefined, name?: string, type?: string) => {
    if (node?.type !== 'FunctionDeclaration' && node?.type !== 'FunctionExpression' && node?.type !== 'ArrowFunctionExpression') return;
    const capitalised = name === undefined || /^[A-Z]/.test(name);
    if ((type && COMPONENT_TYPE.test(type)) || (capitalised && containsJsx(node))) components.add(node);
  };

  new Visitor({
    ImportDeclaration(node) {
      checkModule(node.source);
      if (!isSolidModule(node.source.value)) return;
      for (const specifier of node.specifiers) {
        if (specifier.type === 'ImportNamespaceSpecifier') solidNamespaces.add(specifier.local.name);
        if (specifier.type !== 'ImportSpecifier') continue;
        const imported = nameOf(specifier.imported);
        checkExport(imported, specifier.start);
        if (imported === 'createEffect') effectNames.add(specifier.local.name);
      }
    },
    ExportNamedDeclaration(node) {
      checkModule(node.source);
      if (!node.source || !isSolidModule(node.source.value)) return;
      for (const specifier of node.specifiers) checkExport(nameOf(specifier.local), specifier.start);
    },
    ExportAllDeclaration(node) {
      checkModule(node.source);
    },
    ExportDefaultDeclaration(node) {
      if (node.declaration.type === 'FunctionDeclaration') markComponent(node.declaration, node.declaration.id?.name);
      else markComponent(node.declaration);
    },
    ImportExpression(node) {
      checkModule(node.source);
    },
    FunctionDeclaration(node) {
      if (node.id) markComponent(node, node.id.name);
    },
    VariableDeclarator(node) {
      if (node.id.type !== 'Identifier') return;
      const annotation = node.id.typeAnnotation?.typeAnnotation;
      const type =
        annotation?.type === 'TSTypeReference' && annotation.typeName.type === 'Identifier'
          ? annotation.typeName.name
          : undefined;
      markComponent(node.init, node.id.name, type);
    },
    MemberExpression(node) {
      if (node.object.type !== 'Identifier' || !solidNamespaces.has(node.object.name)) return;
      if (!node.computed && node.property.type === 'Identifier') checkExport(node.property.name, node.property.start);
    },
    CallExpression(node) {
      const { callee } = node;
      const isEffect =
        (callee.type === 'Identifier' && effectNames.has(callee.name)) ||
        (callee.type === 'MemberExpression' &&
          callee.object.type === 'Identifier' &&
          solidNamespaces.has(callee.object.name) &&
          callee.property.type === 'Identifier' &&
          callee.property.name === 'createEffect');
      if (isEffect && node.arguments.length < 2 && !node.arguments.some(argument => argument.type === 'SpreadElement')) {
        report(node.start, 'createEffect needs two phases: createEffect(compute, apply)');
      }
      if (callee.type === 'Identifier' && callee.name === 'require') checkModule(node.arguments[0] ?? null);
    },
    JSXOpeningElement(node) {
      if (node.name.type === 'JSXMemberExpression' && node.name.property.name === 'Provider') {
        report(node.start, 'Context.Provider was removed. Render the context itself: <Theme value={...}>');
      }
      const native = node.name.type === 'JSXIdentifier' && /^[a-z]/.test(node.name.name);
      for (const attribute of node.attributes) {
        if (attribute.type !== 'JSXAttribute') continue;
        if (attribute.name.type === 'JSXNamespacedName') {
          const namespace = attribute.name.namespace.name;
          if (Object.hasOwn(REMOVED_NAMESPACES, namespace)) {
            report(attribute.start, `"${namespace}:" was removed. Use ${REMOVED_NAMESPACES[namespace]}`);
          }
        } else if (attribute.name.name === 'classList') {
          report(attribute.start, `"classList" was removed. Use ${REMOVED_EXPORTS.classList}`);
        } else if (native && /^on[a-z]/.test(attribute.name.name) && attribute.value?.type === 'JSXExpressionContainer') {
          report(attribute.start, `"${attribute.name.name}" sets a plain attribute in Solid 2. Event handlers are camelCase`);
        }
      }
    },
  }).visit(program);

  for (const component of components) {
    const parameter = component.params[0];
    const pattern = parameter?.type === 'AssignmentPattern' ? parameter.left : parameter;
    if (pattern?.type === 'ObjectPattern') {
      report(pattern.start, 'destructuring props loses reactivity. Take `props` and read props.name where it is used');
    }
    if (pattern?.type !== 'Identifier' || component.body?.type !== 'BlockStatement') continue;
    // Only the component body itself: destructuring inside a memo or handler is a tracked or deliberate read.
    for (const statement of component.body.body) {
      if (statement.type !== 'VariableDeclaration') continue;
      for (const { id, init } of statement.declarations) {
        if (id.type === 'ObjectPattern' && init?.type === 'Identifier' && init.name === pattern.name) {
          report(id.start, 'destructuring props loses reactivity. Read props.name where it is used, or use omit()');
        }
      }
    }
  }
  return violations.sort((a, b) => a.line - b.line || a.column - b.column);
}

function isSolidModule(source: string): boolean {
  return source === 'solid-js' || source.startsWith('solid-js/') || source === '@solidjs/web';
}

function nameOf(node: ESTree.ModuleExportName): string {
  return node.type === 'Literal' ? node.value : node.name;
}

function containsJsx(root: ESTree.Node): boolean {
  let found = false;
  const mark = () => {
    found = true;
  };
  new Visitor({ JSXElement: mark, JSXFragment: mark }).visit({
    type: 'Program',
    body: [root],
  } as unknown as ESTree.Program);
  return found;
}

/** Checks the two configuration files where a wrong Solid setup would hide. */
function checkConfiguration(): Violation[] {
  const at = (file: string, message: string) => ({ file, line: 1, column: 1, message });
  const violations: Violation[] = [];
  const manifest = JSON.parse(readFileSync(join(REPO, 'package.json'), 'utf8')) as Record<string, object | undefined>;
  const dependencies = { ...manifest.dependencies, ...manifest.devDependencies };
  if ('vite-plugin-solid' in dependencies) violations.push(at('package.json', 'use @solidjs/vite-plugin, not vite-plugin-solid'));
  if (!/"jsxImportSource":\s*"@solidjs\/web"/.test(readFileSync(join(REPO, 'tsconfig.json'), 'utf8'))) {
    violations.push(at('tsconfig.json', 'jsxImportSource must be "@solidjs/web"'));
  }
  return violations;
}

function sourceFiles(path: string): string[] {
  if (statSync(path).isFile()) return [path];
  return readdirSync(path, { recursive: true, encoding: 'utf8' })
    .filter(name => /\.[cm]?[jt]sx?$/.test(name))
    .map(name => join(path, name));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const files =
    args.length > 0
      ? args.flatMap(sourceFiles)
      : PROJECT_PATHS.flatMap(path => sourceFiles(join(REPO, path))).filter(file => !SKIPPED.test(relative(REPO, file)));
  const violations = [
    ...(args.length > 0 ? [] : checkConfiguration()),
    ...files.flatMap(file => checkSource(readFileSync(file, 'utf8'), relative(process.cwd(), file))),
  ];
  for (const { file, line, column, message } of violations) console.error(`${file}:${line}:${column} ${message}`);
  if (violations.length > 0) {
    console.error(`Solid check failed: ${violations.length} problem(s)`);
    process.exitCode = 1;
  } else {
    console.log(`Solid check passed: ${files.length} file(s)`);
  }
}
