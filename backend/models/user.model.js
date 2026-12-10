import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
     name:{type:String, required:true},
     email:{type:String, unique:true ,required:true},
     password:{type:String, required:true},
     role:{type:String, enum:["buyer", "seller", "admin"] ,default:'buyer', required:true},
     phone:{type:String, required:true},
     isBlocked:{type:Boolean, default:false},
     profileImage:{type:String, },
     address:{type:String, },
     isApproved:{type:Boolean, default:true},
     isVerified:{type:Boolean, default:false},
     verificationToken:{type:String, },
     resetPasswordToken:{type:String, },
     resetPasswordExpire:{type:Date, },
},{
     timestamps:true
});

const User = mongoose.model('User', userSchema);
export default User;