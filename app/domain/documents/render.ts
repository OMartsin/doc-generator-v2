import Docxtemplater from 'docxtemplater'
import PizZip from 'pizzip'
import type { DocumentKind, DocumentSet, Draft } from '#shared/types/draft'
import type { Calculation } from '../money/calculation'
import { yearOf } from '../dates'
import { buildContext } from './context'

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'

const FILE_PREFIX: Record<DocumentKind, string> = {
  rakhunok: 'рахунок',
  akt: 'акт',
  invoice: 'invoice',
}

export function documentsOf(set: DocumentSet): DocumentKind[] {
  return { 'rakhunok': ['rakhunok'], 'rakhunok-akt': ['rakhunok', 'akt'], 'invoice': ['invoice'] }[set] as DocumentKind[]
}

async function loadTemplate(kind: DocumentKind): Promise<ArrayBuffer> {
  const response = await fetch(`/templates/${kind}.docx`)
  if (!response.ok) throw new Error(`Не вдалося завантажити шаблон ${kind}`)
  return response.arrayBuffer()
}

export async function renderDocument(kind: DocumentKind, draft: Draft, calc: Calculation): Promise<Blob> {
  const zip = new PizZip(await loadTemplate(kind))
  const doc = new Docxtemplater(zip, { paragraphLoop: true, linebreaks: true })
  doc.render(buildContext(kind, draft, calc))
  return doc.getZip().generate({ type: 'blob', mimeType: DOCX_MIME }) as Blob
}

export function fileNameOf(kind: DocumentKind, draft: Draft): string {
  return `${FILE_PREFIX[kind]}-${draft.number}-${yearOf(draft.date)}.docx`
}

export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
