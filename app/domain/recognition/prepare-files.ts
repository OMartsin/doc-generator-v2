import type { RecognitionFile, RecognitionPart } from '#shared/types/recognition'
import { compressImage, renderPdfPages } from './images'

export const MAX_PAGES = 20

const MAX_PAYLOAD_BYTES = 4 * 1024 * 1024

export const ACCEPTED_FILES = '.pdf,.jpg,.jpeg,.png,.webp,.docx'

async function docxToHtml(file: File): Promise<string> {
  const mammoth = await import('mammoth')
  const result = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() })
  return result.value
}

async function toParts(file: File, pagesLeft: number): Promise<RecognitionPart[]> {
  const name = file.name.toLowerCase()
  if (name.endsWith('.pdf')) {
    const pages = await renderPdfPages(file, pagesLeft)
    return pages.map(data => ({ kind: 'image', data }))
  }
  if (name.endsWith('.docx')) return [{ kind: 'text', text: await docxToHtml(file) }]
  if (file.type.startsWith('image/')) return [{ kind: 'image', data: await compressImage(file) }]
  throw new Error(`Непідтримуваний формат файлу: ${file.name}`)
}

export function payloadSizeOf(body: unknown): number {
  return new Blob([JSON.stringify(body)]).size
}

export function assertPayloadFits(bytes: number): void {
  if (bytes <= MAX_PAYLOAD_BYTES) return
  const megabytes = (bytes / 1024 / 1024).toFixed(1)
  throw new Error(`Файли завеликі для розпізнавання: ${megabytes} МБ, максимум 4 МБ. Залиште менше сторінок`)
}

export async function prepareFiles(files: File[]): Promise<RecognitionFile[]> {
  const prepared: RecognitionFile[] = []
  let pagesLeft = MAX_PAGES
  for (const file of files) {
    if (pagesLeft <= 0) throw new Error(`Забагато сторінок: залиште до ${MAX_PAGES} сторінок з реквізитами`)
    const parts = await toParts(file, pagesLeft)
    pagesLeft -= parts.length
    prepared.push({ name: file.name, parts })
  }
  return prepared
}
