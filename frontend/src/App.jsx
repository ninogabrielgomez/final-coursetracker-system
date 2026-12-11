import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import SignIn from "./pages/SignIn.jsx";
import SignUp from "./pages/SignUp.jsx";
import Courses from "./pages/Courses.jsx";
import "./App.css";


// Only lets signed-in students open the page; everyone else goes to Sign In
function RequireAuth({ children }) {
    if (!localStorage.getItem("token")) {
        return <Navigate to="/signin" replace />;
    }
    return children;
}


function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/signin" element={<SignIn />} />
                <Route path="/signup" element={<SignUp />} />
                <Route
                    path="/courses"
                    element={
                        <RequireAuth>
                            <Courses />
                        </RequireAuth>
                    }
                />
                {/* Any other address opens Sign In */}
                <Route path="*" element={<Navigate to="/signin" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
