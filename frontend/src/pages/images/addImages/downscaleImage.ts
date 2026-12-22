const MAX_SIDE = 2000
const MIN_SIDE = 600
const TARGET_BYTES = 800 * 1024 // under nginx's default 1 MB body limit, with room for the form fields
const START_QUALITY = 0.85
const MIN_QUALITY = 0.5
const SKIPPED_TYPES = ['image/gif', 'image/svg+xml'] // re-encoding would break animation / vectors

const toJpeg = (canvas: HTMLCanvasElement, quality: number) =>
    new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', quality))

// Shrinks photos in the browser so the upload stays under TARGET_BYTES: first lower quality,
// then lower resolution. Anything it can't decode is returned unchanged.
export async function downscaleImage(file: File): Promise<File> {
    if (SKIPPED_TYPES.includes(file.type)) return file

    try {
        const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
        const longest = Math.max(bitmap.width, bitmap.height)

        if (longest <= MAX_SIDE && file.size <= TARGET_BYTES) {
            bitmap.close()
            return file
        }

        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        if (!ctx) {
            bitmap.close()
            return file
        }

        let side = Math.min(longest, MAX_SIDE)
        let quality = START_QUALITY
        let best: Blob | null = null

        for (;;) {
            const scale = side / longest
            canvas.width = Math.round(bitmap.width * scale)
            canvas.height = Math.round(bitmap.height * scale)

            ctx.fillStyle = '#fff' // JPEG has no transparency
            ctx.fillRect(0, 0, canvas.width, canvas.height)
            ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)

            const blob = await toJpeg(canvas, quality)
            if (!blob) break

            best = blob
            if (blob.size <= TARGET_BYTES) break

            if (quality > MIN_QUALITY) quality = Math.max(MIN_QUALITY, quality - 0.15)
            else if (side > MIN_SIDE) side = Math.max(MIN_SIDE, Math.round(side * 0.8))
            else break
        }

        bitmap.close()
        if (!best || best.size >= file.size) return file

        return new File([best], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' })
    } catch {
        return file
    }
}
