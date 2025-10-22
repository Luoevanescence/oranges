import { BrowserRouter } from "react-router-dom";
import Home from "./pages/Home";
import "./styles/global.scss";

function App() {
  return (
    <BrowserRouter>
      <Home />
    </BrowserRouter>
  );
}
export default App;