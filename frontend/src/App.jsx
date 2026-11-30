import { BrowserRouter, Routes, Route } from "react-router-dom";

import Header from "@/components/customer/Header";

import Home from "@/pages/customer/home/Home";
import Tours from "@/pages/customer/tours/Tours";

import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";

import "./App.css";

function App() {
    return (
        <BrowserRouter>
            <Header />

            <Routes>
                <Route path="/" element={<Home />} />

                <Route path="/tours" element={<Tours />} />

                <Route path="/login" element={<Login />} />

                <Route path="/register" element={<Register />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;