import React from 'react'

import { Route, Routes } from 'react-router-dom'
import Dashboard from '../pages/dashboard'
// import Login from '../pages/Login.jsx'
import GreenCycleLogin from '../pages/GreenCycleLogin.jsx'
import Profile from '../pages/profile'
const AppRoutes = () => {
    return (
        <>
            <Routes>
                {/* <Route path='/login' Component={Login} /> */}
                <Route path='/dashboard' Component={Dashboard} />
                <Route path='/profile' Component={Profile} />
                <Route path='/login' Component={GreenCycleLogin} />
            </Routes>
        </>
    )
}
export default AppRoutes

