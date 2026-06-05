import { Navigate } from "react-router-dom";
import { checkAuthStatus } from "../utils/authStorage";

function ProtectedRoute({ children }) {
  const isValid = checkAuthStatus();

  if (!isValid) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;