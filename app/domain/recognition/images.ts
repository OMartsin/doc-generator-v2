const MAX_SIDE = 1600
const JPEG_QUALITY = 0.75

export function scaleToFit(width: number, height: number): number {
  return Math.min(1, MAX_SIDE / Math.max(width, height))
}

export function canvasToBase64(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL('image/jpeg', JPEG_QUALITY).split(',')[1]!
}

export async function compressImage(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = scaleToFit(bitmap.width, bitmap.height)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext('2d')!
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvasToBase64(canvas)
}

export async function renderPdfPages(file: File, maxPages: number): Promise<string[]> {
  const pdfjs = await import('pdfjs-dist')
  const { default: workerUrl } = await import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl
  const task = pdfjs.getDocument({ data: await file.arrayBuffer() })
  const pdf = await task.promise
  if (pdf.numPages > maxPages) throw new Error(`Забагато сторінок у ${file.name}: залиште лише сторінки з реквізитами`)
  const pages: string[] = []
  for (let number = 1; number <= pdf.numPages; number++) {
    const page = await pdf.getPage(number)
    const base = page.getViewport({ scale: 1 })
    const viewport = page.getViewport({ scale: 2 * scaleToFit(base.width * 2, base.height * 2) })
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(viewport.width)
    canvas.height = Math.round(viewport.height)
    await page.render({ canvas, viewport }).promise
    pages.push(canvasToBase64(canvas))
  }
  await task.destroy()
  return pages
}
