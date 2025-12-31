import { toast } from 'vue3-toastify'
import i18n from '@/i18n'

export type AspectRatio = '1:1' | '16:9' | '3:4'

/**
 * Determine best-fitting aspect ratio for given dimensions
 */
export function getBestAspectRatio(width: number, height: number): AspectRatio {
  const ratio = width / height

  const ratios: { name: AspectRatio; value: number; diff: number }[] = [
    { name: '1:1', value: 1, diff: Math.abs(ratio - 1) },
    { name: '16:9', value: 16 / 9, diff: Math.abs(ratio - 16 / 9) },
    { name: '3:4', value: 3 / 4, diff: Math.abs(ratio - 3 / 4) },
  ]

  // Find the closest ratio
  ratios.sort((a, b) => a.diff - b.diff)
  return ratios[0].name
}

/**
 * Helper to load image from blob
 */
export function createImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = URL.createObjectURL(blob)
  })
}

/**
 * Crop image to best-fitting aspect ratio
 */
export async function cropImageToRatio(
  blob: Blob,
  fileType: string = 'image/jpeg',
): Promise<{
  croppedBlob: Blob
  aspectRatio: AspectRatio
  originalWidth: number
  originalHeight: number
  croppedWidth: number
  croppedHeight: number
}> {
  try {
    const img = await createImage(blob)

    const bestRatio = getBestAspectRatio(img.width, img.height)
    const targetRatio = bestRatio === '1:1' ? 1 : bestRatio === '16:9' ? 16 / 9 : 3 / 4

    // Calculate crop dimensions (largest possible crop with target ratio)
    let cropWidth: number
    let cropHeight: number

    const currentRatio = img.width / img.height

    if (currentRatio > targetRatio) {
      // Image is wider than target ratio
      cropHeight = img.height
      cropWidth = Math.floor(cropHeight * targetRatio)
    } else {
      // Image is taller than target ratio
      cropWidth = img.width
      cropHeight = Math.floor(cropWidth / targetRatio)
    }

    // Center the crop
    const cropX = Math.floor((img.width - cropWidth) / 2)
    const cropY = Math.floor((img.height - cropHeight) / 2)

    // Create canvas and crop
    const canvas = document.createElement('canvas')
    canvas.width = cropWidth
    canvas.height = cropHeight

    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error(i18n.global.t('imageupload.error.canvas_context_failed'))

    ctx.drawImage(img, cropX, cropY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight)

    // Convert to blob
    const croppedBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob)
          else reject(new Error(i18n.global.t('imageupload.error.blob_creation_failed')))
        },
        fileType,
        0.65,
      )
    })

    return {
      croppedBlob,
      aspectRatio: bestRatio,
      originalWidth: img.width,
      originalHeight: img.height,
      croppedWidth: cropWidth,
      croppedHeight: cropHeight,
    }
  } catch (error) {
    console.error('Crop failed:', error)
    toast.error(
      i18n.global.t('imageupload.crop.error.auto_crop_failed', {
        message: (error as Error).message,
      }),
      { autoClose: 10000 },
    )
    throw error
  }
}
