import { Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import ScrollToTop from './components/ScrollToTop'
import Home from './pages/Home'
import Instruments from './pages/Instruments'
import InstrumentDetail from './pages/InstrumentDetail'
import Cart from './pages/Cart'
import Order from './pages/Order'
import Auth from './pages/Auth'
import Info from './pages/Info'

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/instruments" element={<Instruments />} />
          <Route path="/instruments/:slug" element={<InstrumentDetail />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/order" element={<Order />} />
          <Route path="/info/:slug" element={<Info />} />
          <Route path="*" element={<Info />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
