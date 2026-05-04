/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as acorn from 'acorn';
import * as walk from 'acorn-walk';

export type CodeConstruct = 'loop' | 'condition' | 'function' | 'variable' | 'async' | 'object' | 'class' | 'comment';

export interface ExplanationNode {
  type: CodeConstruct;
  lineStart: number;
  lineEnd?: number;
  explanation: string;
  suggestion?: string;
  complexity?: string;
  identifier?: string;
  match?: string;
  codeSnippet?: string;
}

export interface AnalysisResult {
  summary: string;
  nodes: ExplanationNode[];
  language: string;
  totalComplexity: string;
}

export const SUPPORTED_LANGUAGES = [
  'Auto-detect',
  'JavaScript',
  'TypeScript',
  'Python',
  'Java',
  'C++',
  'C#',
  'PHP',
  'Ruby',
  'Go',
  'Swift'
];

const TEMPLATES: Record<CodeConstruct, (id?: string) => string> = {
  loop: () => `This is a loop that repeats instructions. It helps process multiple items or run code multiple times until a goal is met.`,
  condition: () => `This is a decision-making block. It checks if a condition is true before deciding which path the code should follow.`,
  function: (id) => `This defines a reusable block of logic${id ? ` named "${id}"` : ''}. It can be "called" later from other parts of the program.`,
  variable: (id) => `This creates a storage container${id ? ` named "${id}"` : ''} to keep track of information for later use.`,
  async: () => `This handles "wait time". It allows the program to do other things while waiting for a task to finish.`,
  object: () => `This groups related data together into a single structured entity.`,
  class: (id) => `This is a blueprint for creating objects${id ? ` of type "${id}"` : ''}. It defines structure and behavior.`,
  comment: () => `This is a note for humans explaining why the code does what it does. The computer ignores this.`,
};

const PATTERNS: Record<string, Array<{ type: CodeConstruct; regex: RegExp; explanation: string }>> = {
  universal: [
    { type: 'loop', regex: /\b(for|while|foreach|do)\b/g, explanation: TEMPLATES.loop() },
    { type: 'condition', regex: /\b(if|else if|elsif|elif|switch|else)\b/g, explanation: TEMPLATES.condition() },
    { type: 'function', regex: /\b(def|function|func|fn)\b\s+([a-zA-Z_]\w*)/g, explanation: TEMPLATES.function() },
    { type: 'class', regex: /\b(class)\b\s+([a-zA-Z_]\w*)/g, explanation: TEMPLATES.class() },
    { type: 'variable', regex: /\b(let|const|var|my|local)\b\s+([a-zA-Z_]\w*)/g, explanation: TEMPLATES.variable() },
  ],
  python: [
    { type: 'function', regex: /def\s+([a-zA-Z_]\w*)/g, explanation: TEMPLATES.function() },
    { type: 'loop', regex: /for\s+.*\s+in\s+.*:|while\s+.*:/g, explanation: TEMPLATES.loop() },
    { type: 'condition', regex: /if\s+.*:|elif\s+.*:|else:/g, explanation: TEMPLATES.condition() },
  ],
  java: [
    { type: 'function', regex: /\b(public|private|protected|static|\s) +[\w\<\>\[\]]+\s+(\w+)\s*\([^\)]*\)\s*(\{?|throws)/g, explanation: TEMPLATES.function() },
    { type: 'loop', regex: /\b(for|while|do)\b/g, explanation: TEMPLATES.loop() },
  ]
};

export function analyzeCode(code: string, language: string = 'Auto-detect'): AnalysisResult {
  const codeLines = code.split('\n');
  
  if (language === 'JavaScript' || language === 'TypeScript' || language === 'Auto-detect') {
    try {
      const ast = acorn.parse(code, {
        ecmaVersion: 'latest',
        sourceType: 'module',
        locations: true,
      });

      const nodes: ExplanationNode[] = [];
      const counts = { loops: 0, ifs: 0, funcs: 0, vars: 0 };

      walk.ancestor(ast, {
        VariableDeclaration(node: any) {
          counts.vars++;
          nodes.push({
            type: 'variable',
            lineStart: node.loc.start.line,
            lineEnd: node.loc.end.line,
            explanation: TEMPLATES.variable(node.declarations[0]?.id?.name),
            identifier: node.declarations[0]?.id?.name,
            codeSnippet: codeLines.slice(node.loc.start.line - 1, node.loc.end.line).join('\n')
          });
        },
        FunctionDeclaration(node: any) {
          counts.funcs++;
          nodes.push({
            type: 'function',
            lineStart: node.loc.start.line,
            lineEnd: node.loc.end.line,
            explanation: TEMPLATES.function(node.id?.name),
            identifier: node.id?.name,
            complexity: 'O(1) base complexity',
            codeSnippet: codeLines.slice(node.loc.start.line - 1, node.loc.end.line).join('\n')
          });
        },
        ForStatement(node: any) {
          counts.loops++;
          nodes.push({
            type: 'loop',
            lineStart: node.loc.start.line,
            lineEnd: node.loc.end.line,
            explanation: TEMPLATES.loop(),
            complexity: 'O(n) typical',
            codeSnippet: codeLines.slice(node.loc.start.line - 1, node.loc.end.line).join('\n')
          });
        },
        IfStatement(node: any) {
          counts.ifs++;
          nodes.push({
            type: 'condition',
            lineStart: node.loc.start.line,
            lineEnd: node.loc.end.line,
            explanation: TEMPLATES.condition(),
            codeSnippet: codeLines.slice(node.loc.start.line - 1, node.loc.end.line).join('\n')
          });
        }
      });

      if (nodes.length > 0) {
        return {
          summary: `Found ${counts.funcs} functions, ${counts.loops} loops, and ${counts.ifs} decision points using AST analysis.`,
          nodes: nodes.sort((a, b) => a.lineStart - b.lineStart),
          language: language === 'Auto-detect' ? 'JavaScript' : language,
          totalComplexity: counts.loops > 0 ? 'O(n)' : 'O(1)'
        };
      }
    } catch {
      // Fallback to pattern detection if AST fails
    }
  }

  const resultNodes: ExplanationNode[] = [];
  const selectedPatterns = PATTERNS[language.toLowerCase()] || PATTERNS.universal;

  codeLines.forEach((line, index) => {
    selectedPatterns.forEach(pattern => {
      pattern.regex.lastIndex = 0;
      const matches = [...line.matchAll(pattern.regex)];
      matches.forEach(match => {
        const id = match[2];
        resultNodes.push({
          type: pattern.type,
          lineStart: index + 1,
          explanation: pattern.explanation,
          identifier: id,
          match: match[0],
          codeSnippet: line.trim()
        });
      });
    });
  });

  const uniqueNodes = resultNodes.reduce((acc: ExplanationNode[], current) => {
    const exists = acc.find(item => item.lineStart === current.lineStart && item.type === current.type);
    if (!exists) acc.push(current);
    return acc;
  }, []);

  let detectedLang = language;
  if (language === 'Auto-detect') {
    if (code.includes('def ') && code.includes(':')) detectedLang = 'Python';
    else if (code.includes('public class ')) detectedLang = 'Java';
    else detectedLang = 'Universal Pattern';
  }

  return {
    summary: `Identified ${uniqueNodes.filter(n => n.type === 'function').length} functions and ${uniqueNodes.filter(n => n.type === 'loop').length} loops using pattern detection.`,
    nodes: uniqueNodes.sort((a, b) => a.lineStart - b.lineStart),
    language: detectedLang,
    totalComplexity: uniqueNodes.some(n => n.type === 'loop') ? 'Variable' : 'Static'
  };
}

