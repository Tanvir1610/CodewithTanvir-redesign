/**
 * Minimal typings for WebMCP (https://developer.chrome.com/docs/ai/webmcp), covering only what
 * this site uses. Chrome exposes the API as document.modelContext (navigator.modelContext was
 * removed in Chrome 152); both are optional because most browsers don't have it yet.
 */
import 'react'

declare global {
  interface WebMcpTool {
    name: string
    description: string
    inputSchema: Record<string, unknown>
    annotations?: { readOnlyHint?: boolean; untrustedContentHint?: boolean; consequentialHint?: boolean }
    execute: (input: Record<string, unknown>, ctx?: { signal?: AbortSignal }) => unknown
  }

  interface WebMcpModelContext {
    registerTool(tool: WebMcpTool, options?: { signal?: AbortSignal }): unknown
  }

  interface Document {
    modelContext?: WebMcpModelContext
  }
  interface Navigator {
    modelContext?: WebMcpModelContext
  }
}

// Declarative WebMCP attributes on forms and fields. (<T> must match React's declarations.)
/* eslint-disable @typescript-eslint/no-unused-vars */
declare module 'react' {
  interface FormHTMLAttributes<T> {
    toolname?: string
    tooldescription?: string
    toolautosubmit?: boolean
  }
  interface InputHTMLAttributes<T> {
    toolparamdescription?: string
  }
  interface SelectHTMLAttributes<T> {
    toolparamdescription?: string
  }
  interface TextareaHTMLAttributes<T> {
    toolparamdescription?: string
  }
}
