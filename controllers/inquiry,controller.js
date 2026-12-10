import Inquiry from '../models/inquiry.model.js';
import Property from '../models/property.model.js';

// buyer send inquiry 
export const sendInquiry = async (req,res) =>{
     try {
 
     const {propertyId, message} = req.body;
     const property  = await Property.findById(propertyId).populate("seller");

     if(!property){
          return res.status(404).json({
               message:"Property Not Found",
               success:false,
          });
     }

     const inquiry = await Inquiry.create({
          property:property._id,
          buyer:req.user._id,
          seller:property.seller._id,
          message
     });

     res.status(201).json({
          success:true,
          message:"Inquiry Send Successfully",
          inquiry
     });


          
     } catch (error) {
          res.status(500).json({
               success:false,
               message:"Server Error",
               error:error.message
          })
     }
}
// seller view inquiry 
export const getSellerInquiries = async (req,res) =>{
     try {
     
     const inquiries = await Inquiry.find({
          seller:req.user._id
     }).populate("buyer","name email phone").populate("property", "title price images city ").sort({createdAt: -1});

     res.status(200).json({
          success:true,
          count:inquiries.length,
          inquiries
     })

     } catch (error) {
          res.status(500).json({
               success:false,
               message:"Server Error",
               error:error.message
          });  
     }
}
// Mark inquiries read
export const markAsRead = async (req,res) =>{
     try {

     const inquiry = await Inquiry.findById(req.params.id);
     if(!inquiry){
          return res.json(404).json({
               success:false,
               message:"Inquiry Not Found"
          })
     }

     inquiry.isRead = true;
     await inquiry.save();

     res.status(200).json({
          success:true,
          message:"Mark as Read"

     });

          
     } catch (error) {
          res.status(500).json({
               success:false,
               message:"Server Error",
               error:error.message
          })
     }
}
