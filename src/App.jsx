import './App.css'
import BarPlot from './BarPlot'
import { data } from './Data'

function App() {

  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      minHeight: "100vh"}} >
      <BarPlot data = {data} />
    </div>

  )
}

export default App
