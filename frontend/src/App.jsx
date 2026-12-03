import React from 'react'
import { Route, Routes,Navigate } from 'react-router-dom'
import SignUp from './pages/SignUp'
import SignIn from './pages/SignIn'
import Customize from './pages/Customize.jsx'
import { useContext } from 'react'
import { userDataContext } from './context/userContext.jsx'
import Home from './pages/Home.jsx'
import Customize2 from './pages/Customize2.jsx'
function App(){
const {userData,setUserData}=useContext(userDataContext)
  return (
    <Routes>
      
      <Route path='/' element={( userData?.assistantImage && userData?.assistantName)?<Home/>:<Navigate to={"/customize"}/>}/>
<Route path='/signup' element={!userData?<SignUp/>:<Navigate to={"/"}/>}/>
<Route path='/signin' element={!userData?<SignIn/>:<Navigate to={"/"}/>}/>
<Route path='/Customize' element={userData?<Customize/>:<Navigate to={"/signup"}/>}/>
<Route path='/Customize2' element={userData?<Customize2/>:<Navigate to={"/signup"}/>}/>
    </Routes>
  )
}
export default App