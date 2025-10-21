import React from "react";
import { Routes, Route } from "react-router-dom";
import Home from './components/home';
import Login from './components/login';
import Register from './components/register';
import Attendance from './components/attendance';
import Members from './components/members';
import JudoShop from './components/judoShop';
import ExcoBoard from './components/excoBoard';

const App = () => {
  return (
    <div>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/attendance" element={<Attendance />} />
        <Route path="/members" element={<Members />} />
        <Route path="/judoShop" element={<JudoShop />} />
        <Route path="/excoBoard" element={<ExcoBoard />} />
      </Routes>
    </div>
  );
};

export default App;
