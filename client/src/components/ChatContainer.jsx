import React, { useContext, useEffect, useRef, useState } from 'react'
import assets from '../assets/assets'
import { formatMessageTime } from '../lib/utils'
import { ChatContext } from '../../context/ChatContext'
import { AuthContext } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const ChatContainer = () => {
  const { messages, selectedUser, setSelectedUser, sendMessage, getMessages } = useContext(ChatContext)
  const { authUser, onlineUsers } = useContext(AuthContext)
  const scrollEnd = useRef()
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false);


  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (input.trim() === "") return null;
    await sendMessage({ text: input.trim() });
    setInput("");
  };

  // handle sending image 
  const handleSendImage = async (e) => {
    const file = e.target.files[0];
    if (!file || !file.type.startsWith("image/")) {
      toast.error("Select an image file")
      return;
    }
    const reader = new FileReader();
    reader.onloadend = async () => {
      await sendMessage({ image: reader.result })
      e.target.value = ""
    }
    reader.readAsDataURL(file);
  }

 useEffect(() => {
  const fetchMessages = async () => {
    if (!selectedUser) return;
    setLoading(true);
    await getMessages(selectedUser._id);
    setLoading(false);
  }
  fetchMessages();
}, [selectedUser]);


  useEffect(() => {
    if (scrollEnd.current && messages) {
      scrollEnd.current.scrollIntoView({ behavior: "smooth" })
    }
  }, [messages])

  return selectedUser ? (
    <div className='h-full overflow-scroll relative backdrop-blur-lg'>
      {/* Header */}
      <div className='flex items-center gap-3 py-3 mx-4 border-b border-stone-500'>
        <img src={selectedUser.profilePic || assets.avatar_icon} alt='' className='w-8 h-8 rounded-full object-cover' />
        <p className='flex-1 text-lg text-white flex items-center gap-2'>
          {selectedUser.fullName}
          {onlineUsers.includes(selectedUser._id) && <span className='w-2 h-2 rounded-full bg-green-500'></span>}
        </p>
        <img onClick={() => setSelectedUser(null)} src={assets.arrow_icon} alt=''
          className='md:hidden w-7 cursor-pointer'
        />
        <img src={assets.help_icon} alt='' className='max-md:hidden w-5 cursor-pointer' />
      </div>

      {/* Chat area */}
     <div className='flex flex-col h-[calc(100%-120px)] overflow-y-auto p-3 pb-6'>
  {loading ? (
    <p className='text-center text-white mt-5'>Loading messages...</p>
  ) : messages.length === 0 ? (
    <p className='text-center text-gray-400 mt-5'>No messages yet</p>
  ) : (
    messages.map((msg, index) => (
      <div key={index} className={`flex gap-2 mb-4 ${msg.senderId === authUser._id ? 'justify-end' : 'justify-start'}`}>
        
        {/* Other user's message (left side) */}
        {msg.senderId !== authUser._id && (
          <div className='flex items-end gap-2'>
            <img 
              src={selectedUser.profilePic || assets.avatar_icon} 
              alt='' 
              className='w-7 h-7 rounded-full object-cover flex-shrink-0'
            />
            <div className='flex flex-col'>
              {msg.image ? (
                <img src={msg.image} alt='' className='max-w-[230px] border border-gray-700 rounded-lg overflow-hidden' />
              ) : (
                <p className='p-3 max-w-[200px] text-sm font-light rounded-lg rounded-bl-none bg-gray-600/30 text-white break-words'>
                  {msg.text}
                </p>
              )}
              <p className='text-xs text-gray-400 mt-1 px-1'>
                {msg.createdAt ? formatMessageTime(msg.createdAt) : 'Just now'}
              </p>
            </div>
          </div>
        )}

        {/* Current user's message (right side) */}
        {msg.senderId === authUser._id && (
          <div className='flex items-end gap-2 justify-end'>
            <div className='flex flex-col items-end'>
              {msg.image ? (
                <img src={msg.image} alt='' className='max-w-[230px] border border-gray-700 rounded-lg overflow-hidden' />
              ) : (
                <p className='p-3 max-w-[200px] text-sm font-light rounded-lg rounded-br-none bg-violet-500/30 text-white break-words'>
                  {msg.text}
                </p>
              )}
              <p className='text-xs text-gray-400 mt-1 px-1'>
                {msg.createdAt ? formatMessageTime(msg.createdAt) : 'Just now'}
              </p>
            </div>
            <img 
              src={authUser?.profilePic || assets.avatar_icon} 
              alt='' 
              className='w-7 h-7 rounded-full object-cover flex-shrink-0'
            />
          </div>
        )}
      </div>
    ))
  )}
  <div ref={scrollEnd}></div>
</div>


      {/* Bottom input area */}
      <div className='absolute bottom-0 left-0 right-0 flex items-center gap-3 p-3 bg-transparent'>
        <div className='flex-1 flex items-center bg-gray-100/12 px-3 rounded-full'>
          <input 
            onChange={(e) => setInput(e.target.value)} 
            value={input}
            onKeyDown={(e) => e.key === "Enter" ? handleSendMessage(e) : null} 
            type='text' 
            placeholder='Send a message'
            className='flex-1 text-sm p-3 border-none rounded-lg outline-none text-white placeholder-gray-400 bg-transparent'
          />
          <input onChange={handleSendImage} type='file' id='image' accept='image/png, image/jpeg' hidden />
          <label htmlFor='image'>
            <img src={assets.gallery_icon} alt='' className='w-5 mr-2 cursor-pointer' />
          </label>
        </div>
        <img onClick={handleSendMessage} src={assets.send_button} alt='' className='w-7 cursor-pointer' />
      </div>
    </div>
  ) : (
    <div className='flex flex-col items-center justify-center gap-2 text-gray-500 bg-white/10 max-md:hidden h-full'>
      <img src={assets.logo_icon} className='w-16' alt="logo" />
      <p className='text-lg font-medium text-white'>Chat anytime, anywhere</p>
    </div>
  )
}

export default ChatContainer