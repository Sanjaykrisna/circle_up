import {useState, useRef, useEffect} from 'react'
import { BadgeCheck, Heart, MoreVertical, Trash2, Edit3, Check, X } from 'lucide-react'
import moment from 'moment'
import { dummyUserData, dummyPostsData } from '../assets/assets'
import { MessageCircle, Share2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import ProfileModal from './ProfileModal'
import { toast } from 'react-hot-toast'

const PostCard = ({post}) => {

    const postWithHashtags = post.content.replace(/#(\w+)/g, 
        '<span class="text-indigo-600">$1</span>')

    const [likes, setLikes] = useState(post.likes_count || [])
    const [comments, setComments] = useState(0)
    const [shares, setShares] = useState(0)
    const [isLiked, setIsLiked] = useState((post.likes_count || []).includes(dummyUserData._id))
    const [showMenu, setShowMenu] = useState(false)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
    const currentUser = dummyUserData
    const [showComments, setShowComments] = useState(false)
    const [newComment, setNewComment] = useState('')
    const [editingCommentId, setEditingCommentId] = useState(null)
    const [editingText, setEditingText] = useState('')

    // initialize comments from post data
    const initialComments = post.comments || []
    const [commentsList, setCommentsList] = useState(initialComments)

    useEffect(() => {
        const handleDocClick = (event) => {
            // close menu if clicked outside any .post-menu element
            if (!event.target.closest('.post-menu')) {
                setShowMenu(false)
            }
        }
        document.addEventListener('mousedown', handleDocClick)
        return () => document.removeEventListener('mousedown', handleDocClick)
    }, [])

    const confirmDelete = () => {
        setShowDeleteConfirm(true)
        setShowMenu(false)
    }

    const handleDeletePost = () => {
        const index = dummyPostsData.findIndex(p => p._id === post._id)
        if (index > -1) {
            dummyPostsData.splice(index, 1)
            toast.success('Post deleted successfully')
            setShowDeleteConfirm(false)
            window.location.reload()
        }
    } 
    
    const handleLike = () => {
        if (isLiked) {
            // Unlike: remove user ID from likes array
            setLikes(prev => prev.filter(id => id !== currentUser._id))
            setIsLiked(false)
        } else {
            // Like: add user ID to likes array
            setLikes(prev => [...prev, currentUser._id])
            setIsLiked(true)
        }
    }

    const handleComment = () => {
        setShowComments(prev => !prev)
    }

    const handleCopyLink = () => {
        navigator.clipboard.writeText(window.location.href)
        setShares(prev => prev + 1)
        toast.success('Link copied to clipboard!')
    }

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: `${post.user.full_name}'s Post`,
                    text: post.content || 'Check out this post!',
                    url: window.location.href
                })
                setShares(prev => prev + 1)
                toast.success('Shared successfully!')
            } catch (err) {
                if (err.name !== 'AbortError') {
                    // Copy to clipboard as fallback
                    handleCopyLink()
                }
            }
        } else {
            // Fallback: Copy link to clipboard
            handleCopyLink()
        }
    }

    const navigate = useNavigate();
    const [showProfile, setShowProfile] = useState(false)
    const [selectedUser, setSelectedUser] = useState(null)

    const saveCommentsToDummy = (updatedComments) => {
        // keep dummyPostsData in sync so comments persist across navigation (in this dev setup)
        const idx = dummyPostsData.findIndex(p => p._id === post._id)
        if (idx > -1) {
            dummyPostsData[idx] = { ...dummyPostsData[idx], comments: updatedComments }
        }
    }

    const handleAddComment = () => {
        const text = newComment.trim()
        if (!text) return
        const comment = {
            _id: `c_${post._id}_${Date.now()}`,
            user: currentUser,
            text,
            createdAt: new Date().toISOString()
        }
        const updated = [...commentsList, comment]
        setCommentsList(updated)
        saveCommentsToDummy(updated)
        setNewComment('')
        setShowComments(true)
    }

    const startEditComment = (c) => {
        setEditingCommentId(c._id)
        setEditingText(c.text)
    }

    const cancelEdit = () => {
        setEditingCommentId(null)
        setEditingText('')
    }

    const saveEditedComment = () => {
        const updated = commentsList.map(c => c._id === editingCommentId ? { ...c, text: editingText, updatedAt: new Date().toISOString() } : c)
        setCommentsList(updated)
        saveCommentsToDummy(updated)
        setEditingCommentId(null)
        setEditingText('')
    }

  return (
    <div className='bg-white rounded-xl shadow p-4 space-y-4 w-full max-w-2xl'>
        
        {/* User Info */}
        <div className='flex items-center justify-between'>
            <div onClick={()=> { setSelectedUser(post.user); setShowProfile(true) }} className='inline-flex items-center gap-3 cursor-pointer'>
                <img src={post.user.profile_picture} alt='' className='w-10 h-10 rounded-full
                shadow' />
                <div>
                    <div className='flex items-center space-x-1'>
                        <span>{post.user.full_name}</span>
                        <BadgeCheck className='w-4 h-4 text-blue-500' />
                    </div>
                    <div className='text-gray-500 text-sm'>@{post.user.username} • 
                        {moment(post.createdAt).fromNow()} </div>
                </div>
            </div>
            <div className='relative post-menu'>
                <button onClick={() => setShowMenu(!showMenu)} className='p-2 hover:bg-gray-100 rounded-full transition cursor-pointer'>
                    <MoreVertical className='w-5 h-5 text-gray-600' />
                </button>
                {showMenu && (
                    <div className={`absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded-lg shadow-lg z-20 overflow-hidden origin-top-right transform transition-all duration-150`}>
                        <button 
                            onClick={() => { setShowDeleteConfirm(true); setShowMenu(false); }}
                            className='w-full flex items-center gap-3 px-2 py-2 text-red-600 hover:bg-red-200 transition'
                        >
                            <Trash2 className='w-4 h-4' />
                            <span>Delete Post</span>
                        </button>
                    </div>
                )}
            </div>
        </div>
        {showProfile && selectedUser && (
            <ProfileModal user={selectedUser} onClose={() => setShowProfile(false)} />
        )}

        {/*Content*/}
        {post.content && <div className='text-gray-800 text-sm
        whitespace-pre-line' dangerouslySetInnerHTML={{__html: postWithHashtags}}/>}

         {/*Image*/}
         {post.image_urls && post.image_urls.length > 0 && (
            <div className='grid grid-cols-2 gap-2'>
                {post.image_urls.map((img, index)=>(
                    <img src={img} key={index} className={`w-full h-48 object-cover rounded-lg
                        ${post.image_urls.length === 1 && 'col-span-2 h-auto'}`} alt=''/>
                ))}
            </div>
         )}

        {/*Actions*/}
        <div className='flex items-center gap-4 text-gray-600 text-sm pt-2 border-t
        border-gray-300'>
            <button 
                onClick={handleLike}
                className='flex items-center gap-1 hover:text-red-500 transition-colors cursor-pointer active:scale-95'
            >
                <Heart className={`w-5 h-5 transition-all ${isLiked ? 'text-red-500 fill-red-500' : ''} hover:scale-110`}/>
                <span className='min-w-[20px]'>{likes.length}</span>
            </button>
            <button 
                onClick={handleComment}
                className='flex items-center gap-1 hover:text-indigo-500 transition-colors cursor-pointer active:scale-95'
            >
                <MessageCircle className='w-5 h-5 hover:scale-110 transition-transform'/>
                <span className='min-w-[20px]'>{commentsList.length}</span>
            </button>
            <button 
                onClick={handleShare}
                className='flex items-center gap-1 hover:text-indigo-500 transition-colors cursor-pointer active:scale-95'
            >
                <Share2 className='w-5 h-5 hover:scale-110 transition-transform'/>
                <span className='min-w-[20px]'>{shares}</span>
            </button>
        </div>   

        {/* Delete Confirmation Dialog */}
        {showDeleteConfirm && (
            <div className='fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4'>
                <div className='bg-white rounded-lg shadow-lg max-w-sm w-full p-6'>
                    <h2 className='text-lg font-semibold text-gray-900 mb-2'>Delete Post?</h2>
                    <p className='text-gray-600 mb-6'>Are you sure you want to delete this post? This action cannot be undone.</p>
                    <div className='flex gap-3 justify-end'>
                        <button 
                            onClick={() => setShowDeleteConfirm(false)}
                            className='px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition'
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={handleDeletePost}
                            className='px-4 py-2 text-white bg-red-600 hover:bg-red-700 rounded-lg transition'
                        >
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        )}

        {/* Comments Section Toggle */}
        <div className='mt-2'>
            <button onClick={() => setShowComments(prev => !prev)} className='text-sm text-gray-500 hover:text-gray-700'>
                {showComments ? 'Hide comments' : `Comments (${commentsList.length})`}
            </button>
        </div>

        {showComments && (
            <div className='mt-3 space-y-3'>
                {/* list comments */}
                {commentsList.map((c) => (
                    <div key={c._id} className='flex gap-3 items-start bg-gray-50 p-3 rounded-md'>
                        <img src={c.user.profile_picture} alt='' className='w-8 h-8 rounded-full' />
                        <div className='flex-1'>
                            <div className='flex items-center justify-between'>
                                <div>
                                    <div className='text-sm font-medium'>{c.user.full_name}</div>
                                    <div className='text-xs text-gray-400'>{moment(c.createdAt).fromNow()}</div>
                                </div>
                                <div className='flex items-center gap-2'>
                                    {editingCommentId === c._id ? (
                                        <>
                                            <button onClick={saveEditedComment} className='p-1 rounded hover:bg-gray-200'><Check className='w-4 h-4' /></button>
                                            <button onClick={cancelEdit} className='p-1 rounded hover:bg-gray-200'><X className='w-4 h-4' /></button>
                                        </>
                                    ) : (
                                        <button onClick={() => startEditComment(c)} className='p-1 rounded hover:bg-gray-200'><Edit3 className='w-4 h-4' /></button>
                                    )}
                                </div>
                            </div>
                            <div className='mt-2 text-sm text-gray-800'>
                                {editingCommentId === c._id ? (
                                    <textarea value={editingText} onChange={(e) => setEditingText(e.target.value)} className='w-full p-2 rounded border' />
                                ) : (
                                    <div className='whitespace-pre-line'>{c.text}</div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}

                {/* add comment input */}
                <div className='flex gap-2'>
                    <img src={currentUser.profile_picture} alt='' className='w-8 h-8 rounded-full' />
                    <div className='flex-1'>
                        <textarea value={newComment} onChange={(e) => setNewComment(e.target.value)} placeholder='Write a comment...' className='w-full p-2 rounded border resize-none' rows={2} />
                        <div className='flex justify-end mt-2'>
                            <button onClick={handleAddComment} className='px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700'>Comment</button>
                        </div>
                    </div>
                </div>
            </div>
        )}

    
        </div>
    )
}

export default PostCard