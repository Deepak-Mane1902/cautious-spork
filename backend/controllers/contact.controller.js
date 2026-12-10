import Contact from '../models/contact.model.js';
import sendEmail from '../utils/sendEmail.js'

// To create a contact
export const createContact = async (req,res) =>{
     try {

     const {name, email, phone, role, message } = req.body;
     const contact = new Contact({name,email,phone,role,message});

     await contact.save();

     // Notify Admin via Brevo

     const adminEmail = process.env.EMAIL_USER;
     const adminMessage = `
     <div style="font-family:Arial, san-serif; max-width:600px; margin:0 auto; color:#1e293d;">
     <h2 style="color:#0d9488;"> New Contact Request</h2>
     <p>You have received a new message from the request.</p>
     <div style="background:#f8fafc; padding:20px; border-radius:10px; border: 1px solid #e2e8fo;">
     <p><Strong>Name:</Strong>${name}</p>
     <p><Strong>Email:</Strong>${email}</p>
     <p><Strong>Phone:</Strong>${phone}</p>
     <p><Strong>Role:</Strong>${role}</p>
     <p style="margin-top:15px; "><Strong>Message:</Strong></p>
     <p style="font-style:italic; color:#475569"><Strong>Role:</Strong>${message}</p>

     </div>
     </div>
     `;
     
     try {

          await sendEmail({
               email:adminEmail,
               subject:`New Contact Message from ${name}`,
               message:adminMessage
          })

          
     } catch (emailError) {
          console.error("Admin notification email failed :", emailError.message);
     }
     
     res.status(201).json({
          success:true,
          message:"Message Sent Successfully"
     });

          
     } catch (error) {
          res.status(500).json({
               success:false,
               message:"Contact Server Error",
               error:error.message || "Failed to send message..."
          });
     }
}
// To get all contact for (admin side)
export const getAllContacts= async (req,res) =>{
     try {

     const contacts = await Contact.find().sort({createdAt: -1});
     res.status(200).json({
          success:true,
          contacts
     })
          
     } catch (error) {
          res.status(500).json({
               success:false,
               message:"Failed to fetch messages...",
               error:error.message
          });
     }
}