import { MessageSquare, Eye } from 'lucide-react';
import { dummyConnectionsData } from '../assets/assets';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react'
import ProfileModal from '../components/ProfileModal'

const Messages = () => {

  const navigate = useNavigate();
  const [showProfile, setShowProfile] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  return (
    <div className='h-screen relative bg-slate-50'>
      <div className='h-full flex flex-col'>
        
        {/*Title*/}
        <div className='px-6 pt-6 pb-4 border-b border-gray-200'>
          <h1 className='text-3xl font-bold text-slate-900 mb-2'>Messages</h1>
          <p className='text-slate-600'> Talk to your friends and family</p>
        </div>

        {/*Connected Users*/}
        <div className='flex-1 overflow-y-auto px-6 pt-4'>
          <div className='flex flex-col gap-4'>
            {dummyConnectionsData.map((user)=>(
              <div key={user._id} className='max-w-xl flex flex-wrap gap-5 p-6 bg-white shadow rounded-md'>
                <img src={user.profile_picture} alt='' className='rounded-full size-12 mx-auto' />
                <div className='flex-1'>
                  <p className='font-medium text-slate-700'>{user.full_name}</p>
                  <p className='text-slate-500'>@{user.username}</p>
                  <p className='text-sm text-gray-600'>{user.bio}</p>
                </div>

                <div className='flex flex-col gap-2 mt-4'>
                  <button onClick={() => navigate(`/messages/${user._id}`)} className='size-10 flex items-center justify-center text-sm 
                  rounded bg-slate-100 hover:bg-slate-200 text-slate-800 
                  active:scale-95 transition cursor-pointer gap-1'>
                    <MessageSquare className='w-3 h-4'/>
                  </button>

                  <button onClick={() => { setSelectedUser(user); setShowProfile(true) }} className='size-10 flex items-center justify-center text-sm 
                  rounded bg-slate-100 hover:bg-slate-200 text-slate-800 
                  active:scale-95 transition cursor-pointer'>
                    <Eye className='w-3 h-4'/>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {showProfile && (
        <ProfileModal user={selectedUser} onClose={() => setShowProfile(false)} />
      )}
    </div>
  )
}

export default Messages