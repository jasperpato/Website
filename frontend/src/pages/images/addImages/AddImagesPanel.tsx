import { useRef, useState } from 'react'
import { Camera, FileImage } from 'lucide-react'
import { addImage, ApiError } from '../../../api'
import PanelBox from '../../../components/PanelBox'
import Button from '../../../components/Button'
import { BannerProps, BannerType } from '../../../components/Banner'
import { downscaleImage } from './downscaleImage'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024

interface AddImagesPanelProps {
    loggedIn: boolean
    onImageAdded: (name: string) => void
    openAccountModal: (msg: string) => void
    setGlobalBanner: (b: BannerProps) => void
}

const ImageSource = Object.freeze({
    UPLOAD: 'upload',
    CAMERA: 'camera',
} as const)

type ImageSource = typeof ImageSource[keyof typeof ImageSource]  // 'upload' | 'camera'


export default function AddImagesPanel({ loggedIn, onImageAdded, openAccountModal, setGlobalBanner }: AddImagesPanelProps) {
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')

    const [imageSource, setImageSource] = useState<ImageSource | null>(null)

    const [file, setFile] = useState<File | null>(null)
    const fileInput = useRef<HTMLInputElement>(null)
    const cameraInput = useRef<HTMLInputElement>(null)

    // `capture` only opens the camera on touch devices; desktop browsers just show the file picker
    const [cameraAvailable] = useState(() => window.matchMedia?.('(pointer: coarse)').matches ?? false)

    // true while shrinking a picked photo or uploading it
    const [busy, setBusy] = useState(false)

    const canAdd = name.trim().length > 0 && file !== null && !busy

    const showError = (text: string) => setGlobalBanner({
        text: `Error: ${text}`,
        type: BannerType.ERROR,
        duration: 3000,
        bannerKey: Date.now()
    } as BannerProps)

    const clearFile = () => {
        setFile(null)
        setImageSource(null)
        if (fileInput.current) fileInput.current.value = ''
        if (cameraInput.current) cameraInput.current.value = ''
    }

    const handleFile = async (f: File | null, imageSource: ImageSource) => {
        if (!f) {
            setFile(null)
            return
        }

        setBusy(true)
        const resized = await downscaleImage(f, MAX_IMAGE_BYTES)
        setBusy(false)

        if (resized.size > MAX_IMAGE_BYTES) {
            showError('Image must be 5 MB or smaller.')
            clearFile()
            return
        }

        setImageSource(imageSource)
        setFile(resized)
    }

    const handleAdd = async () => {
        if (!canAdd || !file) return

        setBusy(true)
        try {
            const n = name.trim()
            await addImage(n, description.trim(), file)
            setName('')
            setDescription('')
            clearFile()
            onImageAdded(n)
        } catch (err) {
            showError(err instanceof ApiError ? err.message : 'Upload failed, please try again')
        } finally {
            setBusy(false)
        }
    }

    const inputClass = "border border-border rounded px-3 py-2 outline-none focus:border-secondary w-full"

    return (
        <PanelBox title="Add Image">
            <div className="flex flex-col gap-2">
                <input
                    ref={fileInput}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={e => handleFile(e.target.files?.[0] ?? null, ImageSource.UPLOAD)}
                />
                <input
                    ref={cameraInput}
                    type="file"
                    accept="image/*"
                    capture="environment"
                    hidden
                    onChange={e => handleFile(e.target.files?.[0] ?? null, ImageSource.CAMERA)}
                />
                <div className="flex gap-2">
                    <Button
                        label={file && imageSource == ImageSource.UPLOAD ? file.name : "Upload an image"}
                        icon={FileImage}
                        selected={imageSource == ImageSource.UPLOAD}
                        onClick={() => fileInput.current?.click()}
                        className="flex-1 min-w-0"
                    />
                    <Button
                        label="Take a photo"
                        icon={Camera}
                        selected={imageSource == ImageSource.CAMERA}
                        enabled={cameraAvailable}
                        onClick={() => cameraInput.current?.click()}
                        className="flex-1 min-w-0"
                    />
                </div>
                <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="Name"
                    className={inputClass}
                />
                {/* {file && <p className="text-muted text-sm truncate">{file.name}</p>} */}
                <textarea
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder="Description"
                    rows={3}
                    className={inputClass}
                />
                <button
                    onClick={loggedIn ? handleAdd : () => openAccountModal("Sign in or register to add images!")}
                    disabled={!canAdd}
                    className={`px-4 py-2 rounded bg-primary text-white w-full transition-opacity ${canAdd ? 'cursor-pointer' : 'opacity-40'}`}
                >
                    {busy ? 'Adding…' : 'Add'}
                </button>
            </div>
        </PanelBox>
    )
}
