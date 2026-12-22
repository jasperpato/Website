import Panel from '../../../components/Panel'
import { User, Image } from '../../../api'
import { BannerProps } from '../../../components/Banner'
import AddImagesPanel from './AddImagesPanel'
import ImageGallery from '../imageGallery/ImageGallery'


interface AddImagesPageProps {
    user: User | null
    loggedIn: boolean
    images: Image[]
    onImageAdded: (name: string) => void
    openAccountModal: (msg: string) => void
    setGlobalBanner: (b: BannerProps) => void
}

export default function AddImagesPage({ user, loggedIn, images, onImageAdded, openAccountModal, setGlobalBanner }: AddImagesPageProps) {
    return (
        <main className="flex flex-col lg:flex-row lg:items-start gap-4 p-4">
            <Panel>
                <AddImagesPanel
                    loggedIn={loggedIn}
                    onImageAdded={onImageAdded}
                    openAccountModal={openAccountModal}
                    setGlobalBanner={setGlobalBanner}
                />
            </Panel>
            <Panel>
                <ImageGallery user={user} loggedIn={loggedIn} images={images}/>
            </Panel>
        </main>
    )
}
