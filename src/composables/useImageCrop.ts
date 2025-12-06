export type AspectRatio = '4:3' | '3:4' | '1:1'

export function determineAspectRatio(width: number, height: number): AspectRatio {
  const ratio = width / height
  if (
    Math.abs(ratio - 1.333) < Math.abs(ratio - 0.75) &&
    Math.abs(ratio - 1.333) < Math.abs(ratio - 1)
  ) {
    return '4:3'
  }
  if (
    Math.abs(ratio - 0.75) < Math.abs(ratio - 1.333) &&
    Math.abs(ratio - 0.75) < Math.abs(ratio - 1)
  ) {
    return '3:4'
  }
  return '1:1'
}

export async function cropImage(
  file: File,
  aspectRatio: AspectRatio,
  cropPos: { x: number; y: number } = { x: 0, y: 0 },
): Promise<Blob> {
  return new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')!
        const { width, height } = img

        let targetWidth = width
        let targetHeight = height
        let startX = 0
        let startY = 0

        const ratios: Record<AspectRatio, number> = { '4:3': 4 / 3, '3:4': 3 / 4, '1:1': 1 }
        const targetRatio = ratios[aspectRatio]
        const currentRatio = width / height

        if (currentRatio > targetRatio) {
          targetWidth = Math.round(height * targetRatio)
          const maxOffset = width - targetWidth
          startX = Math.round(maxOffset * cropPos.x)
        } else {
          targetHeight = Math.round(width / targetRatio)
          const maxOffset = height - targetHeight
          startY = Math.round(maxOffset * cropPos.y)
        }

        canvas.width = targetWidth
        canvas.height = targetHeight
        ctx.drawImage(
          img,
          startX,
          startY,
          targetWidth,
          targetHeight,
          0,
          0,
          targetWidth,
          targetHeight,
        )
        canvas.toBlob((blob) => resolve(blob!), 'image/jpeg', 0.9)
      }
      img.src = e.target?.result as string
    }
    reader.readAsDataURL(file)
  })
}

export function createObjectURL(blob: Blob | File): string {
  return URL.createObjectURL(blob)
}
