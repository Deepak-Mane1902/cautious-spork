import { useState } from "react";
import {verifyEmailStyles as s } from "../../../public/assets/dummyStyles.js";
import Navbar from "../../components/common/Navbar.jsx"
import { useLocation, useNavigate } from "react-router-dom";
import API_URL from "../../config.js";
import axios from "axios";

const VerifyEmail = () => {

     const [code , setCode] = useState("");
     const [error, setError] = useState("");
     const [success, setSuccess] = useState("");
     const [isLoading, setIsLoading] = useState(false);

     const navigate = useNavigate();
     const location = useLocation();

// To get email passed from registerPage

     const emailFromState = location.state?.email || "";
     const [email, setEmail] = useState(emailFromState);

// To submit the code 
 const handleSubmit = async (e) => {
     e.preventDefault();
     setIsLoading(true);
     setError("");
     setSuccess("");

     try {
          
          const res = await axios.post(`${API_URL}/api/auth/verify-email`,{
               email,
               code
          });
          if(res.data.success){
               setSuccess("Email verified successfully! Redireting to login...");
               setTimeout(()=> navigate("/login"),2000)
          }

     } catch (error) {
          setError(
               error.response?.data?.message || "Verification failed please try again.."
          )
     }finally{
          setIsLoading(false);
     }

  }

  return (
    <div className={s.pageContainer}> 
     <Navbar />
     <div className={s.containerCenter}>
          <div className={s.card}>
               <h2 className={s.title}>Verify Your Email</h2>
               <p className={s.subtitle}>Enter Your 6-digit code sent to your email</p>
               {error && <div className={s.errorAlert}>{error}</div> }
               {success && <div className={s.successAlert}>{success}</div> }

               <form  className={s.form} onSubmit={handleSubmit}>
                    {!emailFromState && (
                    <div>
                         <label className={s.label}>Email Address</label>
                         <input type="email" value={email} onChange={(e)=> setEmail(e.target.value)} placeholder="name@company.com" required className={s.input} />
                    </div>
                    )}
                    <div>
                   <label className={s.label}>Verification Code</label>
                   <input type="text" maxLength="6" placeholder="123456" value={code} onChange={(e)=> setCode(e.target.value)} className={s.codeInput} required />
                    </div>
                    <button type="submit" disabled={isLoading} className={s.submitButton}>
                         {isLoading ? "Verifying..." : "Verify Email"}
                    </button>
               </form>
          </div>
     </div>
     
    </div>
  )
}

export default VerifyEmail