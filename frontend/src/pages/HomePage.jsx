import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Layout/Navbar';
import Hero from '../components/Home/Hero';
import About from '../components/Home/About';
import Solutions from '../components/Home/Solutions';
import Process from '../components/Home/Process';
import Pricing from '../components/Home/Pricing';
import Testimonials from '../components/Home/Testimonials';
import Contact from '../components/Home/Contact';
import Faq from '../components/Home/Faq';
import Footer from '../components/Layout/Footer';

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <>
      <Navbar />
      <Hero />
      <About />
      <Solutions />
      <Process />
      <Testimonials />
      <Faq />
    </>
  );
};

export default HomePage;