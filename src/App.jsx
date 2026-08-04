import { BrowserRouter } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { RequestsProvider } from "./context/RequestsContext.jsx";
import AppRoutes from "./routes/appRoutes.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RequestsProvider>
          <AppRoutes />
        </RequestsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
