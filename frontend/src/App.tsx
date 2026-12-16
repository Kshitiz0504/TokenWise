import {
  BrowserRouter,
  Routes,
  Route,
} from "react-router-dom";

import Home from "./pages/Home";
import Optimizer from "./pages/Optimizer";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route
          path="/optimizer"
          element={<Optimizer />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;