import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useClientAuth } from '../../context/ClientAuthContext'
import { Menu, X, ArrowRight } from 'lucide-react'

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false)
  const [openDropdown, setOpenDropdown] = useState(null)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  // Get auth contexts
  const { isAuthenticated: isAdminAuth, user: adminUser, logout: adminLogout } = useAuth()
  const { isAuthenticated: isClientAuth, client, clientLogout } = useClientAuth()

  // Determine login state
  const isLoggedIn = isAdminAuth || isClientAuth
  
  // Get user info based on who's logged in
  const getUserInfo = () => {
    if (isAdminAuth && adminUser) {
      return { name: adminUser.name || 'Admin', role: 'Admin', type: 'admin' }
    }
    if (isClientAuth && client) {
      return { name: client.name || 'Client', role: 'Client', type: 'client' }
    }
    return null
  }

  const userInfo = getUserInfo()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.dropdown-container')) {
        setOpenDropdown(null)
      }
    }
    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  useEffect(() => {
    setIsMobileMenuOpen(false)
    setOpenDropdown(null)
  }, [location])

  const toggleDropdown = (dropdownName) => {
    setOpenDropdown(openDropdown === dropdownName ? null : dropdownName)
  }

  const handleLogout = async () => {
    if (isAdminAuth) {
      await adminLogout()
    } else if (isClientAuth) {
      await clientLogout()
    }
    setIsMobileMenuOpen(false)
    navigate('/')
  }

  const getDashboardLink = () => {
    if (isAdminAuth) return '/dashboard'
    if (isClientAuth) return '/client-dashboard'
    return '/'
  }

  // Base nav links (without auth-dependent ones)
  const baseNavLinks = [
    { name: 'Home', path: '/' },
    { name: 'About Us', path: '/about' },
    { 
      name: 'Retail', 
      hasDropdown: true,
      dropdownType: 'retail',
      items: [
        { name: 'Features', path: '/retail/features' },
        { name: 'Fees', path: '/retail/plan-fees' },
      ]
    },
    { 
      name: 'Corporate', 
      hasDropdown: true,
      dropdownType: 'corporate',
      items: [
        { name: 'Structure', path: '/corporate/structure' },
        { name: 'Fees', path: '/corporate/plans' }
      ]
    },
    { name: 'Testimonial', path: '/testimonial' },
  ]

  // Build navLinks based on auth state
  let navLinks = [...baseNavLinks]

  // Add Dashboard or Login based on auth
  if (isLoggedIn) {
    navLinks.push({ name: 'Dashboard', path: getDashboardLink() })
  } else {
    navLinks.push({ name: 'Login', path: '/login' })
  }

  // Determine if page is dark (not home)
  const isDarkPage = location.pathname !== '/'

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-[1000] transition-all duration-300 border-b ${
        isDarkPage
          ? 'bg-[#191919]/95 text-white border-neutral-800'
          : 'bg-[#F6F6F2]/95 text-[#191919] border-[#E5E5E5]'
      } backdrop-blur-md py-2 md:py-3`}
    >
      <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 text-left focus:outline-none group">
          <div className="w-9 h-9 flex items-center justify-center overflow-hidden">
            <img
              src="/Logo.png"
              alt="PlanPoseidon Logo"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <span className={`font-serif font-semibold text-xl tracking-tight block ${
              isDarkPage ? 'text-white' : 'text-[#191919]'
            }`}>
              PlanPoseidon
            </span>
            <span className="text-[10px] font-sans uppercase tracking-[0.15em] block text-[#4D5324] font-medium">
              Wealth Management
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-8 text-xs uppercase tracking-wider font-semibold">
          {navLinks.map((link) => (
            <div key={link.name} className="relative dropdown-container">
              {link.hasDropdown ? (
                <div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      toggleDropdown(link.dropdownType)
                    }}
                    className={`flex items-center gap-1 py-2 cursor-pointer hover:text-[#4D5324] transition-colors ${
                      openDropdown === link.dropdownType ? 'text-[#4D5324]' : ''
                    } ${
                      isDarkPage ? 'text-white' : 'text-[#191919]'
                    }`}
                  >
                    {link.name} <span>▾</span>
                  </button>
                  
                  {openDropdown === link.dropdownType && (
                    <div className={`absolute top-full left-1/2 -translate-x-1/2 w-48 mt-1 rounded-xl shadow-xl border overflow-hidden transition-all duration-200 bg-[#222222] border-neutral-800 text-white`}>
                      {link.items.map((item) => (
                        <Link
                          key={item.name}
                          to={item.path}
                          className={`w-full text-left px-5 py-3.5 text-xs hover:bg-[#4D5324] hover:text-white transition-colors cursor-pointer block ${
                            location.pathname === item.path ? 'text-[#4D5324] font-bold' : 'text-white'
                          }`}
                          onClick={() => setOpenDropdown(null)}
                        >
                          {item.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to={link.path}
                  className={`cursor-pointer hover:text-[#4D5324] transition-colors ${
                    location.pathname === link.path ? 'text-[#4D5324]' : ''
                  } ${
                    isDarkPage ? 'text-white' : 'text-[#191919]'
                  }`}
                >
                  {link.name}
                </Link>
              )}
            </div>
          ))}
          
          {/* User Info & Logout (Desktop) */}
          {isLoggedIn ? (
            <div className="flex items-center gap-4 ml-2">
              <span className={`text-sm ${isDarkPage ? 'text-white/80' : 'text-neutral-600'}`}>
                {userInfo?.name} ({userInfo?.role})
              </span>
              <button
                onClick={handleLogout}
                className="text-sm font-medium hover:text-red-400 transition-colors duration-300 cursor-pointer"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link
              to="/try-now"
              className={`px-6 py-2.5 rounded-full text-xs uppercase tracking-widest inline-flex items-center justify-center gap-1.5 transition-all duration-300 font-bold cursor-pointer border-2 ${
                isDarkPage
                  ? 'bg-[#4D5324] text-white border-[#4D5324] hover:bg-transparent hover:text-[#4D5324]'
                  : 'bg-[#4D5324] text-white border-[#4D5324] hover:bg-transparent hover:text-[#4D5324]'
              }`}
            >
              Contact Us <ArrowRight size={14} />
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="lg:hidden p-2 rounded-lg focus:outline-none cursor-pointer"
          aria-label="Toggle navigation menu"
        >
          {isMobileMenuOpen ? (
            <X size={24} className={isDarkPage ? 'text-white' : 'text-[#191919]'} />
          ) : (
            <Menu size={24} className={isDarkPage ? 'text-white' : 'text-[#191919]'} />
          )}
        </button>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div
          className={`lg:hidden w-full border-t border-b overflow-y-auto max-h-[85vh] py-6 px-6 ${
            isDarkPage
              ? 'bg-[#191919] text-white border-neutral-800'
              : 'bg-[#F6F6F2] text-[#191919] border-neutral-200'
          }`}
        >
          <div className="flex flex-col gap-5 text-sm uppercase tracking-wider font-semibold">
            {navLinks.map((link) => (
              <div key={link.name}>
                {link.hasDropdown ? (
                  <div>
                    <button
                      onClick={() => toggleDropdown(link.dropdownType)}
                      className="flex items-center justify-between w-full py-2 hover:text-[#4D5324] transition-colors text-left cursor-pointer"
                    >
                      {link.name}
                      <span className="ml-2">▾</span>
                    </button>
                    {openDropdown === link.dropdownType && (
                      <div className="border-l-2 border-[#4D5324]/40 pl-4 py-1 flex flex-col gap-3 mt-2">
                        {link.items.map((item) => (
                          <Link
                            key={item.name}
                            to={item.path}
                            className="text-left text-xs uppercase hover:text-[#4D5324] transition-colors cursor-pointer"
                            onClick={() => {
                              setIsMobileMenuOpen(false)
                              setOpenDropdown(null)
                            }}
                          >
                            • {item.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    to={link.path}
                    className="block py-2 hover:text-[#4D5324] transition-colors cursor-pointer"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                )}
              </div>
            ))}
            
            {/* User Info & Logout (Mobile) */}
            {isLoggedIn ? (
              <>
                <div className={`text-sm py-2 border-t pt-3 ${
                  isDarkPage ? 'text-white/80 border-white/10' : 'text-neutral-600 border-neutral-200'
                }`}>
                  {userInfo?.name} ({userInfo?.role})
                </div>
                <button
                  onClick={handleLogout}
                  className="text-left py-2 hover:text-red-400 transition-colors cursor-pointer"
                >
                  Logout
                </button>
              </>
            ) : (
              <Link
                to="/try-now"
                className="w-full text-center py-4 bg-[#4D5324] text-white rounded-xl font-bold tracking-widest text-xs cursor-pointer flex items-center justify-center gap-2 mt-2 shadow-md hover:bg-opacity-90 transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Contact Us <ArrowRight size={14} />
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

export default Navbar