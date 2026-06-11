import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom'
import './App.css'
import { Manager } from './components/Manager'
import Generate from './components/Generate'
import Profile from './components/Profile'
import { ToastContainer } from 'react-toastify'
import { useAuth } from './context/AuthContext'
import AuthPage from './components/AuthPage';


function App() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <p className='absolute top-1/3'
      style={{ "left": "45%" }}
    > <lord-icon
      src="https://cdn.lordicon.com/ktsahwvc.json"
      trigger="loop"
      delay="200"
      style={{ "width": "80px", "height": "80px", "paddingTop": "4px" }}
    >
      </lord-icon> </p>
  }

  return (
    <main>
      {/* Toast */}
      <ToastContainer
        position="top-center"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
        transition="colored"
      />
      <ToastContainer />

      <Routes>
        {isAuthenticated ? (
          <>
            <Route path="/" element={<Manager />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/generate" element={<Generate />} />
            <Route path='*' element={<Navigate to='/' />} />
          </>
        ) : (
          <>
            <Route path="/" element={<AuthPage />} />
            <Route path="/generate" element={<Generate />} />
            <Route path="*" element={<Navigate to="/" />} />
          </>
        )}
      </Routes>
    </main>
  );
}

export default App
