import React, { useEffect, useRef, useState } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import { dummyMessagesData, dummyUserData } from '../assets/assets'
import { dummyConnectionsData } from '../assets/assets'
import { Image, SendHorizontal } from 'lucide-react'

const ChatBox = () => {
  const location = useLocation();
  const allMessages = dummyMessagesData
  const [text, setText] = useState('')
  const [image, setImage] = useState(null)
  const { userId } = useParams();
  const [user, setUser] = useState(() => {
    // Prefer navigation state, then route param lookup, then fallback
    if (location.state?.user) return location.state.user
    if (userId) {
      const found = dummyConnectionsData.find(u => u._id === userId)
      if (found) return found
    }
    return dummyUserData
  })
  const messagesEndRef = useRef(null)

  const sendMessage = async () => {
    // Send message logic
  }
  // derive conversation messages between current user and selected user
  const currentUserId = dummyUserData._id
  const conversation = allMessages.filter(m => (
    (m.from_user_id === currentUserId && m.to_user_id === user._id) ||
    (m.from_user_id === user._id && m.to_user_id === currentUserId)
  ))

  useEffect(()=>{
    messagesEndRef.current?.scrollIntoView({behavior:"smooth"})
  },[conversation])
  return user && (
    <div className='flex flex-col h-full w-full bg-white'>
      <div className='flex items-center gap-2 px-4 py-2 pb-4.5 md:px-6 
      bg-gradient-to-r from-indigo-50 to-purple-50 border-b border-gray-300 flex-shrink-0'>
        <img src={user.profile_picture} alt='' className='size-8 rounded-full' />
        <div>
          <p className='font-medium'>{user.full_name}</p>
          <p className='text-sm text-gray-500 -mt-1.5'>@{user.username}</p>
        </div>
      </div>
      <div className='flex-1 overflow-y-auto px-4 py-5 md:px-6'>
        <div className='space-y-4 max-w-4xl mx-auto'>
          {
            conversation.slice().sort((a,b)=> new Date(a.createdAt) - new Date(b.createdAt)).map((message, index)=>(
              <div key={index} className={`flex flex-col ${message.to_user_id !== 
                user._id ? 'items-start' : 'items-end'
              }`}>
                <div className={`p-2 text-sm max-w-sm bg-white text-slate-700 
                  rounded-lg shadow ${message.to_user_id !== user._id ? 
                    'rounded-bl-none' : 'rounded-br-none'}`}>
                  {
                    message.message_type === 'image' && <img src={message.media_url} 
                    className='w-full max-w-sm rounded-lg mb-1' alt='' />
                  }
                  <p>{message.text}</p>
                </div>
              </div>
            ))
          }
          <div ref={messagesEndRef} />
        </div>
      </div>
      
      <div className='px-8 py-2 shrink-0 bg-white'>
        <div className='flex items-center gap-3 px-4 py-2 bg-white w-full 
        max-w-2xl mx-auto border border-gray-200 rounded-full shadow'>
          <input type='text' className='flex-1 outline-none text-slate-700' placeholder='Type a message ... '
          onKeyDown={e=>e.key === 'Enter' && sendMessage()} onChange={(e)=>setText(e.target.value)} value={text}
          />

          <label htmlFor='image'>
            {
              image
              ? <img src={URL.createObjectURL(image)} alt='' className='h-8 rounded'/>
              : <Image className='h-6 text-gray-400 cursor-pointer' />
            }
            <input type='file' id='image' accept='image/*' hidden onChange={(e)=>
              setImage(e.target.files[0])
            }/>
          </label>

          <button onClick={sendMessage} className='bg-gradient-to-br from-indigo-500 to-purple-600 
          hover:from-indigo-700 hover:to-purple-800 active:scale-95 
          cursor-pointer text-white p-2 rounded-full'>
            <SendHorizontal size={18}/>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ChatBox