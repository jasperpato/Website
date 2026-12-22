const MAX_SIDE = 2000
const QUALITY = 0.85
const RESIZABLE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

// Shrinks big photos in the browser before upload. Anything it can't handle is returned unchanged.
export async function downscaleImage(file: File, maxBytes: number): Promise<File> {
    if (!RESIZABLE_TYPES.includes(file.type)) return file

    try {
        const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
        const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))

        if (scale === 1 && file.size <= maxBytes) {
            bitmap.close()
            return file
        }

        const canvas = document.createElement('canvas')
        canvas.width = Math.round(bitmap.width * scale)
        canvas.height = Math.round(bitmap.height * scale)

        const ctx = canvas.getContext('2d')
        if (!ctx) {
            bitmap.close()
            return file
        }

        ctx.fillStyle = '#fff' // JPEG has no transparency
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
        bitmap.close()

        const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', QUALITY))
        if (!blob || blob.size >= file.size) return file

        return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' })
    } catch {
        return file
    }
}
