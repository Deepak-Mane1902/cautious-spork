import express from "express";
import Chat from '../models/chat.model.js'
import {protect} from '../middlewares/auth.middleware.js';


const chatRouter = express.Router();

chatRouter.use(protect);

// To create a Chat
chatRouter.post("/start", async(req,res) =>{
     try {

     const {propertyId, sellerId, buyerId: providedBuyerId} = req.body;
     let buyerId, finalSellerId;
     if(req.user.role === "seller"){
          buyerId = providedBuyerId,
          finalSellerId = req.user._id;
     }else{
          buyerId = req.user._id;
          finalSellerId = sellerId
     }

     if(!buyerId || !finalSellerId){
          return res.status(404).json({
               message:"Missing buyer or seller Id"
          });
     }

     // check for an existing chat btw this buyer and seller
     let chat = await Chat.findOne({
          buyer : buyerId,
          seller: finalSellerId
     });

     if(!chat){
          chat  = await Chat.create({
               property:propertyId,
               buyer: buyerId,
               seller: finalSellerId,
               messages:[]
          });
     }

     chat = await Chat.findById(chat._id).populate("buyer", "name email profileImage").populate("seller", "name email profileImage").populate("property", "title price images");

     res.status(201).json(chat);
          
     } catch (error) {
     res.status(500).json({
          message:"Error while creating a chat or getting previous one",
          error:error.message
     });  
     }
});
// To send a message
chatRouter.post("/send", async(req,res)=>{
     try {
          
     const {chatId, text, image} = req.body;
     const userId = req.user.id;

     const chat = await Chat.findById(chatId);
     if(!chat){
          return res.status(404).json({
               message:"Chat not found"
          });     
     }
     // ensure sender is the part of the chat
     if(chat.buyer.toString() !== userId && chat.seller.toString() !== userId){
     return res.status(403).json({
          message:"Not Authorized to send messages in this chat"
     });  
     }

     const newMessage = {
          sender : userId,
          text,
          image,
          createdAt: new Data()
     };

     chat.messages.push(newMessage);
     await chat.save();

     const savedMessage = chat.message[chat.messages.length -1];

     res.status(201).json({
          chat,
          newMessage:savedMessage
     })



     } catch (error) {
          res.status(500).json({
               message:"Error sending message",
               error:error.message
          })
     }
});
// To get chat for user
chatRouter.get("/user", async(req,res)=>{
     try {

     const userId = req.user._id;
     const chats = await Chat.find({
          $or:[{buyer:userId},{seller:userId}]
     }).populate("buyer", "name email profileImage").populate("seller", "name email profileImage").populate("property", "title price images").sort({updatedAt: -1 });

     res.json(chats);
          
     } catch (error) {
          res.status(500).json({
               message:"Error fetching message",
               error:error.message
          })     
     }
});
// To get chat messages
chatRouter.get("/:chatId", async(req,res)=>{
     try {

     const chat = await Chat.findById(req.params.chatId).populate(
          "messages.sender" ,
          "name profileImage"
     );

     if(!chat){
          return res.status(404).json({
               message:"Chat not found"
          });
     }

     const userId = req.user._id.toString();
     if(chat.buyer.toString() !== userId && chat.seller.toString() !== userId){
          return res.status(403).json({
               message:"You are not authorized"
          })
     }

     res.json(chat);

     } catch (error) {
          res.status(500).json({
               message:"Error fetching chat message",
               error:error.message
          })     
     }
});
// To delete an entire message
chatRouter.delete("/:chatId", async (req,res)=>{
     try {

          const userId = req.user._id;
          const chat = await Chat.findById(req.params.chatId);
      
          if(!chat){
          return res.status(404).json({
               message:"Chat not found"
               });
          }

          // now ensure the user is part of the chat
          if(chat.buyer.toString() !== userId.toString() &&
               chat.seller.toString() !== userId.toString()){
           return res.status(403).json({
               message:"You are not Authorized"
           })
          }

          await Chat.findByIdAndDelete(req.params.chatId);
          res.status(201).json({message:"Chat deleted successfully"})
          
     } catch (error) {
          res.status(500).json({
               message:"Error while deleting messages...",
               error:error.message
          })
     }
});
// To delete a particular chat message
chatRouter.delete("/:chatId/message/:messageId", async(req,res)=>{
     try {

          const userId = req.user._id;
          const chat = await Chat.findById(req.params.chatId);
      
          if(!chat){
          return res.status(404).json({
               message:"Chat not found"
               });
          }

          const message = chat.message.id(req.params.messageId);
          if(!message){
               return res.status(404).json({
                    message:"Message not found"
               });
          }

          // only sender can delete their message
          if(message.sender.toString() !== userId.toString()){
               return res.status(403).json({
                    message:"Not Authorized to delete this message"
               });
          }

          chat.message.pull(req.params.messageId); 
          await chat.save();

          res.status(201).json({
               message:"Message deleted successfully!",
               chat
          })


     } catch (error) {
          res.status(500).json({
               message:"Error while deleting specific message",
               error:error.message
          })
     }
})



export default chatRouter;