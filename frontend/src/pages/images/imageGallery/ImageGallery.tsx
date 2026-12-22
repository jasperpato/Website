import { useMemo, useState } from 'react'
import { Image, User } from '../../../api'
import PanelBox from '../../../components/PanelBox'
import TextInput from '../../../components/TextInput'

interface ImageGalleryProps {
    images: Image[],
    user: User | null
    loggedIn: boolean
}

export default function ImageGallery({ images }: ImageGalleryProps) {
    const [searchText, setSearchText] = useState('')

    const visibleImages = useMemo(() => {
        const q = searchText.trim().toLowerCase()
        if (!q) return images
        return images.filter(i => i.name.toLowerCase().includes(q) || i.description.toLowerCase().includes(q))
    }, [images, searchText])

    return (
        <PanelBox title="Image Gallery">
            <TextInput value={searchText} onChange={setSearchText} placeholder="Search" />
            {visibleImages.length === 0 ? (
                <p className="text-muted text-center py-6">{images.length === 0 ? 'No images yet' : 'No results'}</p>
            ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-2">
                    {visibleImages.map(image => (
                        <figure key={image.id} tabIndex={0} className="group relative overflow-hidden rounded border border-border">
                            <img
                                src={image.url}
                                alt={image.name}
                                loading="lazy"
                                className="w-full aspect-square object-cover"
                            />
                            <figcaption className="absolute inset-0 flex items-center justify-center p-2 bg-black/60 text-white text-sm font-semibold text-center opacity-0 transition-opacity group-hover:opacity-100 group-focus:opacity-100">
                                <span className="line-clamp-3 break-words">{image.name}</span>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            )}
        </PanelBox>
    )
}
