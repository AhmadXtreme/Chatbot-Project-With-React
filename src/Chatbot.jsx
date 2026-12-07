import { useEffect, useState, useRef } from "react";
// import { Chatbot as ChatbotAPI } from "./ChatbotAPI";
import { StoryBot as ChatbotAPI } from "../public/StoryBot";
import './Chatbot.css'

function Chatbot(){
    const[chatMessages,setChatMessages]=useState([
  //   { message:"hello",
  //     sender:"user",
  //     id:1,
  //   },
  //   { 
  //   message:"Hello! How can I help you?",
  //   sender:"robot",
  //   id:2,

  //   },
  //   {
  //   message:"what is date today?",
  //   sender:"user",
  //   id:3,
  // },
  // {
  //   message:"Today is October 28" ,
  //   sender:"robot",
  //   id:4,
  // },
  ])
   
 
    return( <div className="app-container">
           
            <AllMessages chatMessages={chatMessages}/>
              
               <SearchMessage 
            chatMessages={chatMessages}
            setChatMessages={setChatMessages}
            /> 

            </div>

          );
}

function AllMessages({chatMessages}){

    const messagesRef=useRef();

    useEffect(()=>{
      const MessageContainerElem= messagesRef.current;
      MessageContainerElem.scrollTop = MessageContainerElem.scrollHeight;
    },[chatMessages]);
 
    return(<div className="message-container" ref={messagesRef}>
      {chatMessages.length=== 0 && 
      <div className="welcome-message">Welcome to Horror Story Chatbot[Hindi]</div>
      }

      {chatMessages.map((messages)=>{
                  return <ChatMessage
                            message={messages.message}
                            sender= {messages.sender}
                            key= {messages.id}
                          />
                          })
 } </div>);
       
        
}

    
function SearchMessage({chatMessages,setChatMessages}){

  const[inputText,setInputText]=useState('')
  const[isLoading,setIsLoading]=useState(false)   // bot jawab de raha hai ya nahi

  function saveInputText(event){
    setInputText(event.target.value)
  }

  function handleKeyDown(event){
    if(event.key === "Enter" && !event.nativeEvent.isComposing){
      sendMessage();
    }
  }

  async function sendMessage(){
    // guard clause: khaali text ya loading ke time kuch mat karo
    if(inputText.trim() === "" || isLoading) return;

    setIsLoading(true);

    const newChatMessages=[...chatMessages,
      {
        message:inputText,
        sender:"user",
        id:crypto.randomUUID(),
      }
    ];

    setChatMessages([...newChatMessages,
      {
        message:<img src="loading-spinner.gif" className="loading"></img>,
        sender:"robot",
        id:crypto.randomUUID(),
      }
    ]);
    setInputText('');

    try{
      const response = await ChatbotAPI.getResponseAsync(inputText);
      setChatMessages([...newChatMessages,
        {
          message:response,
          sender:"robot",
          id:crypto.randomUUID(),
        }
      ]);
    } finally {
      setIsLoading(false);   // jawab aaye ya error, loading band honi hi chahiye
    }
  }

  return( <div className="input-container">
    <input
      className="input"
      placeholder="Send a message to a Chatbot"
      size={30}
      onChange={saveInputText}
      onKeyDown={handleKeyDown}
      value={inputText}
    />
    <button
      className="send-button"
      onClick={sendMessage}
      disabled={isLoading}
    >Send</button>
  </div>);
}


function ChatMessage({message,sender}){
  // const {message}=props;
     return(
      <div className={sender=== "user" ? "user-message" :"robot-message"}>
         { sender === "robot" && ( <img src="robot.png" width="50"></img>)}
        <div className="messages"> {message}</div>
       { sender==="user" && (<img src="user.png" width="50"></img>)}
      
     
      </div>

     );    


     /*  for basic idea if to guard operator
      if(sender==="robot"){
            return( <div>
                 <img src="robot.png" width="50"></img>
                {message}
                </div>
           )
         } 
     return (<div>

                {message}
                <img src="user.png" width="50"></img>
                 </div>) */

}
export default Chatbot