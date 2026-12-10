import User from "../models/user.model.js";
import {uploadToCloudinary} from '../utils/uploadToCloudinary.js'



// get Profile
export const getProfile = async (req,res) =>{
     try {
          

          const userProfile = await User.findById(req.user.id).select('-password');
          res.status(200).json({success:true, userProfile });

          if(!userProfile){
               return res.status(404).json({ message: 'User not found' });
          }



     }catch (error) {
          res.status(500).json({ message: 'Server Error' });
     }
}
// To get public profile of user by id


// Get Public User Profile
export const getPublicProfile = async (req, res) => {
    try {
        const user = await User.findById(req.params.id)
            .select("name profileImage role createdAt");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error("Get Public Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
};
// To update  profile

export const updateProfile = async (req,res) =>{
          try {

          const {name, phone, address, removeProfileImage} = req.body;
          const user = await User.findById(req.user._id);
  
          
          if(!user){
               return res.status(404).json({
                    success:false,
                    message:'User not found'
               });
          }
          // image handling

          if(req.file){
          const result = await uploadToCloudinary(req.file.buffer, "profiles");
               user.profileImage = result.secure_url;
          }else if(removeProfileImage === "true"){
               user.profileImage = null;
          }

          if(name !== undefined) user.name = name;
          if(phone !== undefined) user.phone = phone;
          if(address !== undefined) user.address = address;

          const updatedUser = await user.save();
          res.json({
               success:true,
               message:"Profile Updated Successfully...",
               user:updatedUser
          })
               
          } catch (error) {
                res.status(500).json({ message: 'Server Error',success:false });
          }
}