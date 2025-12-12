import React from 'react'
import UserProfileInfo from './UserProfileInfo'
import PostCard from './PostCard'
import { dummyPostsData } from '../assets/assets'

const ProfileModal = ({ user, onClose }) => {
  if (!user) return null

  const posts = dummyPostsData.filter(p => p.user?._id === user._id || p.user === user)

  return (
    <div className='fixed inset-0 z-50 flex items-start justify-center p-6'>
      <div className='absolute inset-0 bg-black/50 backdrop-blur-sm' onClick={onClose} />

      <div className='relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-lg z-10 scrollbar-hide' style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
        <style>{`
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
        `}</style>

        <div className='h-40 md:h-56 bg-linear-to-r from-indigo-200 via-purple-200 to-pink-200'>
          {user.cover_photo && <img src={user.cover_photo} alt='' className='w-full h-full object-cover rounded-t-2xl' />}
        </div>
        
        <UserProfileInfo user={user} posts={posts} profileId={user._id} />

        <div className='p-6'>
          <h3 className='text-lg font-semibold mb-4'>Posts</h3>
          <div className='flex flex-col gap-4'>
            {posts.length ? posts.map(p => <PostCard key={p._id} post={p} />) : <p className='text-gray-500'>No posts yet.</p>}
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileModal