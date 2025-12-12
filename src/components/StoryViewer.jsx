import { BadgeCheck } from 'lucide-react'
import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { createPortal } from 'react-dom'

const StoryViewer = ({viewStory, setViewStory}) => {

    const [progress, setProress] = useState(0);

    useEffect(() => {
        // Lock body scroll when story is open
        document.body.style.overflow = 'hidden';
        
        let timer, progressInterval;

        const duration = 10000;
        const setTime = 100;
        let elapsed = 0;

        progressInterval = setInterval(() => {
            elapsed += setTime;
            setProress((elapsed / duration) * 100);
        }, setTime);

        // close story after duration(10sec)
        timer = setTimeout(() => {
            setViewStory(null);
        }, duration);

        return () => {
            // Restore body scroll when story is closed
            document.body.style.overflow = 'unset';
            clearTimeout(timer);
            clearInterval(progressInterval);
        };
    },[viewStory, setViewStory]);

    const handleClose = () => {
        setViewStory(null)
    }

    const renderContent = () => {
        switch(viewStory.media_type) {
            case 'image':
                return (
                    <img src={viewStory.media_url} alt='' className='w-full h-full
                    object-contain'/>
                );
                case 'video':
                    return (
                        <video onEnded={()=>setViewStory(null)} src={viewStory.media_url} alt='' 
                        className='w-full h-full object-contain' controls autoPlay />
                );
                case 'text':
                    return (
                        <div className='w-full h-full flex items-center justify-center p-8 
                        text-white text-2xl text-center'>
                            {viewStory.content}
                        </div>
                );

                default:
                    return null;
            }
    }

  const storyContent = (
    <div 
      className='fixed inset-0 w-screen h-screen z-[9999] flex
      items-center justify-center overflow-hidden pointer-events-auto' 
      style={{
        backgroundColor: viewStory.media_type === 'text' ? viewStory.background_color : '#000000',
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: '100vw',
        height: '100vh'
      }}
    >

            {/* Progress Bar */}
            <div className='absolute top-0 left-0 w-full h-1 bg-gray-700 z-20'>
                <div className='h-full bg-white transition-all duration-100 linear' style={{width:`${progress}%`}}>

                </div>
            </div>
            {/* User Info - Top Left */}
            <div className='absolute top-4 left-4 flex items-center space-x-3 p-2 px-4
            sm:p-4 sm:px-8 backdrop-blur-xl rounded bg-black/50 z-10'>
                <img src={viewStory.user?.profile_picture} alt='' className='size-7
                sm:size-8 rounded-full object-cover border border-white' />
                <div className='text-white font-medium flex items-center gap-1.5'>
                    <span>{viewStory.user?.full_name}</span>
                    <BadgeCheck size={18} />
                </div>
            </div>

            {/*Close Button - Top Right */}
            <button onClick={handleClose} className='absolute top-4 right-4 text-white text-3xl
            font-bold focus:outline-none z-10'>
                <X className='w-8 h-8 hover:scale-110 transition cursor-pointer' />
            </button>

            {/* Content Wrapper */}
            <div className='w-full h-full flex items-center justify-center p-4'>
                {renderContent()}
            </div>
    </div>
  )

  return createPortal(storyContent, document.body)
}

export default StoryViewer