import { useContext } from "react";
import { useState } from "react";
import { createContext } from "react"
import { AuthContext } from "./AuthContext";
import toast, { Toaster } from "react-hot-toast"; // NOT Toast
import { useEffect } from "react";


export const ChatContext = createContext(AuthContext);

export const ChatProvider = ({children}) =>{
    const { authUser } = useContext(AuthContext);


    const [messages,setMessages] = useState([]);
    const [users,setUsers] = useState([]);
    const [selectedUser,setSelectedUser] = useState(null);
    const [unseenMessages,setUnseenMessages] = useState({});

    const {socket, axios} = useContext(AuthContext);

    // function to get all user for sidebark

    const getUsers = async()=>{
        try {
            const {data} = await axios.get("/api/messages/users");
            if(data.success){
                setUsers(data.users)
                setUnseenMessages(data.unseenMessages)
            }
            
        } catch (error) {
            toast.error( error.message)
        }
    }
    // function to get message for selected user
    const getMessages = async (userId) => {
        try {
           const {data} = await axios.get(`/api/messages/${userId}`);
           if(data.success){
            setMessages(data.messages)
           }
        } catch (error) {
            toast.error( error.message)
            
        }
    }

    // function to send message to selected user

    const sendMessage = async(messageData)=>{

        if(!selectedUser?._id){
        toast.error("Select a user first!");
        return;
    }
     if (!authUser?._id) {
        toast.error("User not authenticated!");
        return;
    }
        try {
            const {data} = await axios.post(`/api/messages/send/${selectedUser._id}`,messageData);
           if(data.success){

        const newMsg = {
        _id: data.newMessage._id,
        text: data.newMessage.text || messageData.text,
        image: data.newMessage.image || messageData.image,
        senderId: authUser._id,          // ✅ hum khud set kar rahe
        receiverId: selectedUser._id,    // ✅ jis user ko bheja
        createdAt: data.newMessage.createdAt || new Date().toISOString()
      };
            setMessages((prevMessages)=>[...prevMessages,newMsg])
            socket.emit("sendMessage", newMsg);
           }
           else{
            toast.error(data.message);
           }
            
        } catch (error) {
            toast.error(error.message);
            
        }

    }

    // function to subscribe to message for selected user
   const subscribeToMessages = async () => {
  if (!socket) return;

  socket.on("newMessage", (newMessage) => {
    if (!newMessage) return;

    const senderId = newMessage?.senderId?._id || newMessage?.senderId;
    if (!senderId ||!selectedUser?._id ) return; // agar senderId undefined hai to ignore

    if (selectedUser && senderId === selectedUser._id) {
      // Selected chat open hai → show message
      newMessage.seen = true;
      setMessages((prevMessages) => [...prevMessages, newMessage]);
      if (newMessage._id) {
        axios.put(`/api/messages/mark/${newMessage._id}`);
      }
    } else {
      // Chat open nahi → unseen count update
      setUnseenMessages((prevUnseenMessages) => ({
        ...prevUnseenMessages,
        [senderId]: prevUnseenMessages[senderId]
          ? prevUnseenMessages[senderId] + 1
          : 1,
      }));
    }
  });
};


    // function to unsubscribe from messages
    const unsubscribeFromMessage = () => {
        if(socket) socket.off("newMessage");
    };

    useEffect(()=>{
        subscribeToMessages();
        return()=> unsubscribeFromMessage();
    },[socket,selectedUser])
 

const value = {
    messages,
    users,
    selectedUser,
    getUsers,
    sendMessage,
    setSelectedUser,
    unseenMessages,
    setUnseenMessages,
    getMessages,
    ChatContext,
    setMessages,
    
}

    return( 
    <ChatContext.Provider value={value}>
    {children }
    </ChatContext.Provider>
    )
}