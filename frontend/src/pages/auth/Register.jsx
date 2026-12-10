import { useState } from "react";
import {registerStyles as s } from "../../../public/assets/dummyStyles.js";
import Navbar from "../../components/common/Navbar.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { Link, useNavigate } from "react-router-dom";
import { HiEye, HiEyeOff } from "react-icons/hi";



const Register = () => {

     const [formData, setFormData] = useState({
          name:"",
          email:"",
          password:"",
          role:"buyer",
     });
     const [error, setError] = useState("");
     const [success, setSuccess] = useState("");
     const [isLoading, setIsLoading] = useState(false);
     const [showPassword, setShowPassword] = useState(false);

     const {register} = useAuth();
     const navigate = useNavigate();

     const handleChange = async (e)=>{
          setFormData({...formData,[e.target.name]: e.target.value});
          setError("");
          setSuccess("");
     };

     // To submit the data (ie. to create a user)
     const handleSubmit = async (e)=>{
          e.preventDefault();
          setIsLoading(true);
          setError("");
          setSuccess("");
     
     const result = await register(formData);
     if(result){
          setSuccess("Registration successful! Redirecting to verification...");
          setTimeout(()=> navigate("/verify-email",{state:{email:formData.email}})
     ,1500);
     }else{
          setError(result.message);
     }
     setIsLoading(false);
     };


     return (
    <div className={s.pageWrapper}>
     <Navbar/>
     <div className={s.container}>
          <div className={s.formCard}>
               <h2 className={s.heading}>Create Account</h2>
               <p className={s.subheading}>
                    Join our community to find or list properties
               </p>
               {error && <div className={s.errorMessage}>{error}</div> }
               {success && <div className={s.successMessage}>{success}</div> }
          
          <form onSubmit={handleSubmit} className={s.form}>
               <div>
               <lable className={s.label}>Full Name</lable>
               <input type="text" name="name" placeholder="Join Doe" value={formData.value} onChange={handleChange} required className={s.input} />
               </div>
               <div>
               <lable className={s.label}>Email Address</lable>
               <input type="email" name="email" placeholder="name@company.com" value={formData.email} onChange={handleChange} required className={s.input} />
               </div>
               <div>
               <lable className={s.label}>Password</lable>
               <div className={{position:"relative"}}>
               <input type={showPassword ? "text" : "password"} name="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required className={s.input} style={{paddingRight:"40px"}} />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "48px",
                    top: "62%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "#6b7280",
                    display: "flex",
                    alignItems: "center",
                    padding: 0
                  }}
                >
                  {showPassword ? <HiEyeOff size={20} /> : <HiEye size={20} />}
                </button>
               </div>
               </div>
               <div>

               <label className="block mb-3 font-medium">Select Role</label>
               <div className={s.roleContainer}>
                    <label className={`${s.roleLabelBase} ${
                         formData.role === "buyer" ? s.roleLabelActive : s.roleLabelInactive}`}>
                              <input type="radio" name="role" value="buyer" checked={formData.role === "buyer"}  onChange={handleChange} className={s.hiddenRadio} />
                              Buyer
                         </label>
                    <label className={`${s.roleLabelBase} ${
                         formData.role === "seller" ? s.roleLabelActive : s.roleLabelInactive}`}>
                              <input type="radio" name="role" value="seller" checked={formData.role === "seller"}  onChange={handleChange} className={s.hiddenRadio} />
                              Seller
                         </label>
               </div>
               </div>
               <button type="submit" className={s.submitButton} disabled={isLoading}>
                    {isLoading ? "Creating an Account..." : "Create Account"}
               </button>
          </form>
          <p className={s.footerText}>
               Aleady have an account?{" "}
               <Link to="/login" className={s.loginLink}>SignIn</Link>
          </p>
          </div>
     </div>
    </div>
  )
}

export default Register