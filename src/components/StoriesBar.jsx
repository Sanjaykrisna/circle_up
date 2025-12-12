import { useEffect , useState, useRef } from 'react'
import {dummyStoriesData } from '../assets/assets'
import { Plus, MoreVertical, Trash2 } from 'lucide-react'
import moment from 'moment'
import StoryModal from './StoryModal'
import StoryViewer from './StoryViewer'
import { toast } from 'react-hot-toast'


const StoriesBar = () => {
    const [stories, setStories] = useState([])
    const [showModal, setShowModal] = useState(false)
    const [viewStory, setViewStory] = useState(null)
    const [showMenu, setShowMenu] = useState(null)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(null)

    useEffect(() => {
        const handleDocClick = (event) => {
            // close menu if clicked outside any element with .story-menu
            if (!event.target.closest('.story-menu')) {
                setShowMenu(null)
            }
        }
        document.addEventListener('mousedown', handleDocClick)
        return () => document.removeEventListener('mousedown', handleDocClick)
    }, [])

    const handleDeleteStory = (storyId) => {
        const index = dummyStoriesData.findIndex(s => s._id === storyId)
        if (index > -1) {
            dummyStoriesData.splice(index, 1)
            fetchStories()
            toast.success('Story deleted successfully')
            setShowDeleteConfirm(null)
        }
    }

    const fetchStories = async () => {
        setStories(dummyStoriesData)
    }

    useEffect(()=>{
        fetchStories()
    },[])
    
  return (
    <div className='w-screen sm:w-[calc(100vw-240px)] lg:max-w-2xl no-scrollbar
    overflow-x-auto px-4 relative z-0'>
        <div className='flex gap-4 pb-5'>

            {/* Add Story Card */}
            <div onClick={()=>setShowModal(true)} className='rounded-lg shadow-sm min-w-30 max-w-30 max-h-40 aspect-[3/4] 
            cursor-poointer hover:shadow-lg transition-all duration-200 border-2 border-dashed border-indigo-300 bg-gradient-to-b 
            from-indigo-50 to-white'>
                <div className='h-full flex flex-col items-center justify-center
                p-4'>
                    <div className='size-10 bg-indigo-500 rounded-full flex
                    items-center justify-center mb-3'>
                        <Plus className='w-5 h-5 text-white'/>
                    </div>
                    <p className='text-sm font-medium text-slate-700 text-center'>
                        Create Story
                    </p>
                </div>
            </div>
            
            {/* Stories Cards */}
            {
                stories.map((story, index)=>(
                    <div key={index} className={`relative rounded-lg shadow
                    min-w-30 max-w-30 max-h-40 cursor-pointer hover:shadow-lg 
                    transition-all duration-200 bg-gradient-to-b from-indigo-500 
                    to-purple-600 hover:from-indigo-700 hover:to-purple-800 active:scale-95`}>
                        <div onClick={()=> setViewStory(story)} className='h-full w-full'>
                            <img src={story.user.profile_picture} alt='' className='absolute size-8 top-3 left-3 z-10 rounded-full
                            ring ring-gray-100 shadow'/>

                            <p className='absolute top-18 left-3 text-white/60 text-sm
                            truncate max-w-24'>{story.content}</p>

                            <p className='text-white absolute bottom-1 right-2 z-10 text-xs'>
                                {moment(story.createdAt).fromNow()}
                            </p>
                        </div>
                        
                        <div className='absolute top-2 right-2 z-20 story-menu'>
                            <button 
                                onClick={(e) => {
                                    e.stopPropagation()
                                    setShowMenu(showMenu === story._id ? null : story._id)
                                }} 
                                className='p-1.5 hover:bg-white/20 rounded transition'
                            >
                                <MoreVertical className='w-4 h-4 text-white' />
                            </button>
                            {showMenu === story._id && (
                                <div className={`absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-30 overflow-hidden origin-top-right transform transition-all duration-150`}>
                                    <button 
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            setShowDeleteConfirm(story._id)
                                            setShowMenu(null)
                                        }}
                                        className='w-full flex items-center gap-3 px-4 py-2 text-red-600 hover:bg-red-50 transition'
                                    >
                                        <Trash2 className='w-4 h-4' />
                                        <span>Delete Story</span>
                                    </button>
                                </div>
                            )}
                        </div>
                        
                        {
                            story.media_type !== 'text' && (
                                <div className='absolute inset-0 z-1 rounded-lg bg-back overflow-hidden'>
                                    {
                                        story.media_type === 'image' ?
                                        <img src={story.media_url} alt='' className='h-full
                                        w-full object-cover hover:scale-110 transition
                                        duration-500 opacity-70 hover:opacity-80' />
                                        :
                                        <video src={story.media_url} className='h-full w-full
                                        object-cover hover:scale-110 transition duration-500
                                        opacity-70 hover:opacity-80'/>
                                    }
                                </div>
                            )
                        }
                    </div>
                ))
            }

        </div>
        
        {/* Add Story Modal */}
        {showModal && <StoryModal setShowModal={setShowModal} fetchStories={fetchStories} />}

        {/* View Story Modal */}
        {viewStory && <StoryViewer viewStory={viewStory} setViewStory={setViewStory} />}

        {/* Delete Confirmation Dialog */}
        {showDeleteConfirm && (
            <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4'>
                <div className='bg-white rounded-lg shadow-lg max-w-sm w-full p-6'>
                    <h2 className='text-lg font-semibold text-gray-900 mb-2'>Delete Story?</h2>
                    <p className='text-gray-600 mb-6'>Are you sure you want to delete this story? This action cannot be undone.</p>
                    <div className='flex gap-3 justify-end'>
                        <button 
                            onClick={() => setShowDeleteConfirm(null)}
                            className='px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition'
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={() => handleDeleteStory(showDeleteConfirm)}
                            className='px-4 py-2 text-white bg-red-600 hover:bg-red-700 rounded-lg transition'
                        >
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        )}

    </div>
  )
}

export default StoriesBar
