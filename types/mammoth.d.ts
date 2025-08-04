declare module 'mammoth' {
  interface ExtractRawTextResult {
    value: string
    messages: any[]
  }

  interface ExtractHtmlResult {
    value: string
    messages: any[]
  }

  interface ConvertToHtmlOptions {
    styleMap?: string[]
    includeDefaultStyleMap?: boolean
    convertImage?: (image: any) => any
    ignoreEmptyParagraphs?: boolean
    idPrefix?: string
    includeEmbeddedStyleMap?: boolean
  }

  interface ConvertToMarkdownOptions {
    styleMap?: string[]
    includeDefaultStyleMap?: boolean
    convertImage?: (image: any) => any
    ignoreEmptyParagraphs?: boolean
  }

  export function extractRawText(options: { buffer: Buffer } | { path: string }): Promise<ExtractRawTextResult>
  export function convertToHtml(options: { buffer: Buffer } | { path: string }, convertOptions?: ConvertToHtmlOptions): Promise<ExtractHtmlResult>
  export function convertToMarkdown(options: { buffer: Buffer } | { path: string }, convertOptions?: ConvertToMarkdownOptions): Promise<ExtractRawTextResult>
}