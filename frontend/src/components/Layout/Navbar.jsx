// import React, { useState, useEffect } from 'react'
// import { Link, useLocation, useNavigate } from 'react-router-dom'
// import { useAuth } from '../../context/AuthContext'
// import { useClientAuth } from '../../context/ClientAuthContext'
// import { Menu, X, ArrowRight } from 'lucide-react'

// const Navbar = () => {
//   const [scrolled, setScrolled] = useState(false)
//   const [openDropdown, setOpenDropdown] = useState(null)
//   const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
//   const location = useLocation()
//   const navigate = useNavigate()

//   // Get auth contexts
//   const { isAuthenticated: isAdminAuth, user: adminUser, logout: adminLogout } = useAuth()
//   const { isAuthenticated: isClientAuth, client, clientLogout } = useClientAuth()

//   // Determine login state
//   const isLoggedIn = isAdminAuth || isClientAuth

//   // Get user info based on who's logged in
//   const getUserInfo = () => {
//     if (isAdminAuth && adminUser) {
//       return { name: adminUser.name || 'Admin', role: 'Admin', type: 'admin' }
//     }
//     if (isClientAuth && client) {
//       return { name: client.name || 'Client', role: 'Client', type: 'client' }
//     }
//     return null
//   }

//   const userInfo = getUserInfo()

//   useEffect(() => {
//     const handleScroll = () => {
//       setScrolled(window.scrollY > 50)
//     }
//     window.addEventListener('scroll', handleScroll)
//     return () => window.removeEventListener('scroll', handleScroll)
//   }, [])

//   useEffect(() => {
//     const handleClickOutside = (event) => {
//       if (!event.target.closest('.dropdown-container')) {
//         setOpenDropdown(null)
//       }
//     }
//     document.addEventListener('click', handleClickOutside)
//     return () => document.removeEventListener('click', handleClickOutside)
//   }, [])

//   useEffect(() => {
//     setIsMobileMenuOpen(false)
//     setOpenDropdown(null)
//   }, [location])

//   const toggleDropdown = (dropdownName) => {
//     setOpenDropdown(openDropdown === dropdownName ? null : dropdownName)
//   }

//   const handleLogout = async () => {
//     if (isAdminAuth) {
//       await adminLogout()
//     } else if (isClientAuth) {
//       await clientLogout()
//     }
//     setIsMobileMenuOpen(false)
//     navigate('/')
//   }

//   const getDashboardLink = () => {
//     if (isAdminAuth) return '/dashboard'
//     if (isClientAuth) return '/client-dashboard'
//     return '/'
//   }

//   // Base nav links (without auth-dependent ones)
//   const baseNavLinks = [
//     { name: 'Home', path: '/' },
//     { name: 'About Us', path: '/about' },
//     {
//       name: 'Retail',
//       hasDropdown: true,
//       dropdownType: 'retail',
//       items: [
//         { name: 'Features', path: '/retail/features' },
//         { name: 'Fees', path: '/retail/plan-fees' },
//       ]
//     },
//     {
//       name: 'Corporate',
//       hasDropdown: true,
//       dropdownType: 'corporate',
//       items: [
//         { name: 'Structure', path: '/corporate/structure' },
//         { name: 'Fees', path: '/corporate/plans' }
//       ]
//     },

//   ]

//   // Build navLinks based on auth state
//   let navLinks = [...baseNavLinks]

//   // Add Dashboard or Login based on auth
//   if (isLoggedIn) {
//     navLinks.push({ name: 'Dashboard', path: getDashboardLink() })
//   } else {
//     navLinks.push({ name: 'Login', path: '/login' })
//   }

//   // Determine if page is dark (not home)
//   const isDarkPage = location.pathname !== '/'

//   return (
//     <nav
//       className={`fixed top-0 left-0 w-full z-[1000] transition-all duration-300 border-b ${isDarkPage
//         ? 'bg-[#191919]/95 text-white border-neutral-800'
//         : 'bg-[#F6F6F2]/95 text-[#191919] border-[#E5E5E5]'
//         } backdrop-blur-md py-2 md:py-3`}
//     >
//       <div className="max-w-7xl mx-auto px-6 h-20 flex justify-between items-center">
//         {/* Logo */}
//         <Link to="/" className="flex items-center gap-3 text-left focus:outline-none group">
//           <div className="w-9 h-9 flex items-center justify-center overflow-hidden">
//             <img
//               src="/Logo.png"
//               alt="PlanPoseidon Logo"
//               className="w-full h-full object-contain"
//             />
//           </div>
//           <div>
//             <span className={`font-serif font-semibold text-xl tracking-tight block ${isDarkPage ? 'text-white' : 'text-[#191919]'
//               }`}>
//               Poseidon
//             </span>
//             <span className="text-[10px] font-sans uppercase tracking-[0.15em] block text-[#4D5324] font-medium">
//               Wealth Planners
//             </span>
//           </div>
//         </Link>

//         {/* Desktop Navigation */}
//         <div className="hidden lg:flex items-center gap-8 text-xs uppercase tracking-wider font-semibold">
//           {navLinks.map((link) => (
//             <div key={link.name} className="relative dropdown-container">
//               {link.hasDropdown ? (
//                 <div>
//                   <button
//                     onClick={(e) => {
//                       e.stopPropagation()
//                       toggleDropdown(link.dropdownType)
//                     }}
//                     className={`flex items-center gap-1 py-2 cursor-pointer hover:text-[#4D5324] transition-colors ${openDropdown === link.dropdownType ? 'text-[#4D5324]' : ''
//                       } ${isDarkPage ? 'text-white' : 'text-[#191919]'
//                       }`}
//                   >
//                     {link.name} <span>▾</span>
//                   </button>

//                   {openDropdown === link.dropdownType && (
//                     <div className={`absolute top-full left-1/2 -translate-x-1/2 w-48 mt-1 rounded-xl shadow-xl border overflow-hidden transition-all duration-200 bg-[#222222] border-neutral-800 text-white`}>
//                       {link.items.map((item) => (
//                         <Link
//                           key={item.name}
//                           to={item.path}
//                           className={`w-full text-left px-5 py-3.5 text-xs hover:bg-[#4D5324] hover:text-white transition-colors cursor-pointer block ${location.pathname === item.path ? 'text-[#4D5324] font-bold' : 'text-white'
//                             }`}
//                           onClick={() => setOpenDropdown(null)}
//                         >
//                           {item.name}
//                         </Link>
//                       ))}
//                     </div>
//                   )}
//                 </div>
//               ) : (
//                 <Link
//                   to={link.path}
//                   className={`cursor-pointer hover:text-[#4D5324] transition-colors ${location.pathname === link.path ? 'text-[#4D5324]' : ''
//                     } ${isDarkPage ? 'text-white' : 'text-[#191919]'
//                     }`}
//                 >
//                   {link.name}
//                 </Link>
//               )}
//             </div>
//           ))}

//           {/* User Info & Logout (Desktop) */}
//           {isLoggedIn ? (
//             <div className="flex items-center gap-4 ml-2">
//               <span className={`text-sm ${isDarkPage ? 'text-white/80' : 'text-neutral-600'}`}>
//                 {userInfo?.name} ({userInfo?.role})
//               </span>
//               <button
//                 onClick={handleLogout}
//                 className="text-sm font-medium hover:text-red-400 transition-colors duration-300 cursor-pointer"
//               >
//                 Logout
//               </button>
//             </div>
//           ) : (
//             <Link
//               to="/try-now"
//               className={`px-6 py-2.5 rounded-full text-xs uppercase tracking-widest inline-flex items-center justify-center gap-1.5 transition-all duration-300 font-bold cursor-pointer border-2 ${isDarkPage
//                 ? 'bg-[#4D5324] text-white border-[#4D5324] hover:bg-transparent hover:text-[#4D5324]'
//                 : 'bg-[#4D5324] text-white border-[#4D5324] hover:bg-transparent hover:text-[#4D5324]'
//                 }`}
//             >
//               Contact Us <ArrowRight size={14} />
//             </Link>
//           )}
//         </div>

//         {/* Mobile Menu Button */}
//         <button
//           onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
//           className="lg:hidden p-2 rounded-lg focus:outline-none cursor-pointer"
//           aria-label="Toggle navigation menu"
//         >
//           {isMobileMenuOpen ? (
//             <X size={24} className={isDarkPage ? 'text-white' : 'text-[#191919]'} />
//           ) : (
//             <Menu size={24} className={isDarkPage ? 'text-white' : 'text-[#191919]'} />
//           )}
//         </button>
//       </div>

//       {/* Mobile Drawer */}
//       {isMobileMenuOpen && (
//         <div
//           className={`lg:hidden w-full border-t border-b overflow-y-auto max-h-[85vh] py-6 px-6 ${isDarkPage
//             ? 'bg-[#191919] text-white border-neutral-800'
//             : 'bg-[#F6F6F2] text-[#191919] border-neutral-200'
//             }`}
//         >
//           <div className="flex flex-col gap-5 text-sm uppercase tracking-wider font-semibold">
//             {navLinks.map((link) => (
//               <div key={link.name}>
//                 {link.hasDropdown ? (
//                   <div>
//                     <button
//                       onClick={() => toggleDropdown(link.dropdownType)}
//                       className="flex items-center justify-between w-full py-2 hover:text-[#4D5324] transition-colors text-left cursor-pointer"
//                     >
//                       {link.name}
//                       <span className="ml-2">▾</span>
//                     </button>
//                     {openDropdown === link.dropdownType && (
//                       <div className="border-l-2 border-[#4D5324]/40 pl-4 py-1 flex flex-col gap-3 mt-2">
//                         {link.items.map((item) => (
//                           <Link
//                             key={item.name}
//                             to={item.path}
//                             className="text-left text-xs uppercase hover:text-[#4D5324] transition-colors cursor-pointer"
//                             onClick={() => {
//                               setIsMobileMenuOpen(false)
//                               setOpenDropdown(null)
//                             }}
//                           >
//                             • {item.name}
//                           </Link>
//                         ))}
//                       </div>
//                     )}
//                   </div>
//                 ) : (
//                   <Link
//                     to={link.path}
//                     className="block py-2 hover:text-[#4D5324] transition-colors cursor-pointer"
//                     onClick={() => setIsMobileMenuOpen(false)}
//                   >
//                     {link.name}
//                   </Link>
//                 )}
//               </div>
//             ))}

//             {/* User Info & Logout (Mobile) */}
//             {isLoggedIn ? (
//               <>
//                 <div className={`text-sm py-2 border-t pt-3 ${isDarkPage ? 'text-white/80 border-white/10' : 'text-neutral-600 border-neutral-200'
//                   }`}>
//                   {userInfo?.name} ({userInfo?.role})
//                 </div>
//                 <button
//                   onClick={handleLogout}
//                   className="text-left py-2 hover:text-red-400 transition-colors cursor-pointer"
//                 >
//                   Logout
//                 </button>
//               </>
//             ) : (
//               <Link
//                 to="/try-now"
//                 className="w-full text-center py-4 bg-[#4D5324] text-white rounded-xl font-bold tracking-widest text-xs cursor-pointer flex items-center justify-center gap-2 mt-2 shadow-md hover:bg-opacity-90 transition-colors"
//                 onClick={() => setIsMobileMenuOpen(false)}
//               >
//                 Contact Us <ArrowRight size={14} />
//               </Link>
//             )}
//           </div>
//         </div>
//       )}
//     </nav>
//   )
// }

// export default Navbar






import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useClientAuth } from '../../context/ClientAuthContext'
import { Menu, X, ArrowRight, ChevronDown, LogOut, UserRound } from 'lucide-react'

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false)
  const [openDropdown, setOpenDropdown] = useState(null)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false)

  const location = useLocation()
  const navigate = useNavigate()

  const {
    isAuthenticated: isAdminAuth,
    user: adminUser,
    logout: adminLogout,
  } = useAuth()

  const {
    isAuthenticated: isClientAuth,
    client,
    clientLogout,
  } = useClientAuth()

  const isLoggedIn = isAdminAuth || isClientAuth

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
  const userInitial = (userInfo?.name?.trim()?.charAt(0) || 'U').toUpperCase()

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 12)
    handleScroll()
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.dropdown-container')) {
        setOpenDropdown(null)
      }
      if (!event.target.closest('.profile-dropdown')) {
        setIsProfileMenuOpen(false)
      }
    }

    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  useEffect(() => {
    setIsMobileMenuOpen(false)
    setOpenDropdown(null)
    setIsProfileMenuOpen(false)
  }, [location])

  const toggleDropdown = (dropdownName) => {
    setOpenDropdown((current) => current === dropdownName ? null : dropdownName)
  }

  const handleLogout = async () => {
    if (isAdminAuth) {
      await adminLogout()
    } else if (isClientAuth) {
      await clientLogout()
    }

    setIsMobileMenuOpen(false)
    setIsProfileMenuOpen(false)
    navigate('/')
  }

  const getDashboardLink = () => {
    if (isAdminAuth) return '/dashboard'
    if (isClientAuth) return '/client-dashboard'
    return '/'
  }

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
      ],
    },
    {
      name: 'Corporate',
      hasDropdown: true,
      dropdownType: 'corporate',
      items: [
        { name: 'Structure', path: '/corporate/structure' },
        { name: 'Fees', path: '/corporate/plans' },
      ],
    },
  ]

  // const navLinks = isLoggedIn
  //   ? [...baseNavLinks, { name: 'Dashboard', path: getDashboardLink() }]
  //   : baseNavLinks
  const navLinks = baseNavLinks

  const isActive = (path) => location.pathname === path

  const navLinkClass = (path) =>
    `relative inline-flex items-center gap-1 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] transition-colors duration-200 ${isActive(path) ? 'text-[#4D5324]' : 'text-[#30312B] hover:text-[#4D5324]'
    }`

  const renderProfileMenu = (mobile = false) => (
    <div className={`profile-dropdown relative ${mobile ? 'w-full' : ''}`}>
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation()
          setIsProfileMenuOpen((open) => !open)
        }}
        aria-label="Open account menu"
        aria-expanded={isProfileMenuOpen}
        className={`group flex items-center gap-2.5 rounded-full transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4D5324]/50 ${mobile
          ? 'w-full rounded-xl border border-[#E7E8E0] p-3 text-left hover:bg-[#F7F8F3]'
          : 'p-1 pr-2 hover:bg-[#F4F5EF]'
          }`}
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DCE0CD] bg-[#EEF0E5] text-sm font-semibold text-[#4D5324] shadow-sm">
          {userInitial}
        </span>
        {mobile && (
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold normal-case tracking-normal text-[#20211D]">
              {userInfo?.name || 'Your account'}
            </span>
            <span className="mt-0.5 block text-xs font-medium normal-case tracking-normal text-[#77796F]">
              {userInfo?.role || 'Account'}
            </span>
          </span>
        )}
        <ChevronDown
          size={15}
          className={`text-[#73766A] transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isProfileMenuOpen && (
        <div
          className={`z-[1100] overflow-hidden rounded-2xl border border-[#E8E9E2] bg-white p-2 shadow-[0_18px_50px_rgba(20,24,10,0.14)] ${mobile ? 'relative mt-2 w-full' : 'absolute right-0 top-full mt-3 w-64'
            }`}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-center gap-3 rounded-xl bg-[#F7F8F4] p-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#4D5324] text-sm font-semibold text-white">
              {userInitial}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold normal-case tracking-normal text-[#20211D]">
                {userInfo?.name || 'Your account'}
              </span>
              <span className="mt-0.5 block text-xs normal-case tracking-normal text-[#77796F]">
                {userInfo?.role || 'Account'}
              </span>
            </span>
          </div>

          <Link
            to={getDashboardLink()}
            onClick={() => setIsProfileMenuOpen(false)}
            className="mt-2 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium normal-case tracking-normal text-[#35372E] transition-colors hover:bg-[#F5F6F1] hover:text-[#4D5324] cursor-pointer"
          >
            <UserRound size={16} />
            My dashboard
          </Link>

          <div className="my-1 border-t border-[#EEEEEA]" />

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium normal-case tracking-normal text-[#A43D35] transition-colors hover:bg-[#FFF3F2]"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      )}
    </div>
  )

  return (
    <nav
      className={`fixed left-0 top-0 z-[1000] w-full border-b border-[#E9EAE4] bg-white/95 text-[#20211D] backdrop-blur-xl transition-all duration-300 ${scrolled ? 'shadow-[0_5px_24px_rgba(25,28,16,0.07)]' : 'shadow-none'
        }`}
    >
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:h-[84px] lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4D5324]/50"
          aria-label="Poseidon Wealth Planners home"
        >
          <div className="flex h-10 w-10 items-center justify-center overflow-hidden sm:h-11 sm:w-11">
            <img src="/Logo.png" alt="Poseidon Logo" className="h-full w-full object-contain" />
          </div>
          <div className="leading-tight">
            <span className="block font-serif text-[21px] font-semibold tracking-tight text-[#20211D] sm:text-[23px]">
              Poseidon
            </span>
            <span className="mt-1 block text-[9px] font-semibold uppercase tracking-[0.17em] text-[#4D5324] sm:text-[10px]">
              Wealth Planners
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden items-center gap-6 lg:flex xl:gap-8">
          <div className="flex items-center gap-6 xl:gap-8">
            {navLinks.map((link) => (
              <div key={link.name} className="dropdown-container relative">
                {link.hasDropdown ? (
                  <>
                    <button
                      type="button"
                      onClick={(event) => {
                        event.stopPropagation()
                        toggleDropdown(link.dropdownType)
                      }}
                      aria-expanded={openDropdown === link.dropdownType}
                      className={`${navLinkClass('')} ${openDropdown === link.dropdownType ? 'text-[#4D5324]' : ''
                        }`}
                    >
                      {link.name}
                      <ChevronDown
                        size={14}
                        className={`ml-0.5 transition-transform ${openDropdown === link.dropdownType ? 'rotate-180' : ''
                          }`}
                      />
                    </button>

                    {openDropdown === link.dropdownType && (
                      <div className="absolute left-1/2 top-full z-[1050] mt-3 w-52 -translate-x-1/2 overflow-hidden rounded-2xl border border-[#E8E9E2] bg-white p-1.5 shadow-[0_18px_50px_rgba(20,24,10,0.13)]">
                        {link.items.map((item) => (
                          <Link
                            key={item.name}
                            to={item.path}
                            onClick={() => setOpenDropdown(null)}
                            className={`block rounded-xl px-4 py-3 text-sm font-medium normal-case tracking-normal transition-colors ${isActive(item.path)
                              ? 'bg-[#F2F4EA] text-[#4D5324]'
                              : 'text-[#42443B] hover:bg-[#F7F8F3] hover:text-[#4D5324]'
                              }`}
                          >
                            {item.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <Link to={link.path} className={`${navLinkClass(link.path)} cursor-pointer`}>
                    {link.name}
                  </Link>
                )}
              </div>
            ))}
          </div>

          <div className="ml-1 flex items-center gap-3 border-l border-[#E7E8E1] pl-5">
            {!isLoggedIn ? (
              <>
                <Link
                  to="/try-now"
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#4D5324] px-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#3D431C] hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4D5324]/50 focus-visible:ring-offset-2"
                >
                  Contact Us <ArrowRight size={14} />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex h-10 items-center justify-center rounded-full border border-[#DCDDD3] px-5 text-[11px] font-semibold uppercase tracking-[0.12em] text-[#30312B] transition-all duration-200 hover:border-[#4D5324] hover:bg-[#F6F7F1] hover:text-[#4D5324] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4D5324]/50 focus-visible:ring-offset-2"
                >
                  Login
                </Link>
              </>
            ) : (
              renderProfileMenu(false)
            )}
          </div>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((open) => !open)}
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[#E7E8E1] text-[#30312B] transition-colors hover:bg-[#F6F7F2] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#4D5324]/50 lg:hidden"
          aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={isMobileMenuOpen}
        >
          {isMobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {
        isMobileMenuOpen && (
          <div className="max-h-[calc(100dvh-76px)] overflow-y-auto border-t border-[#ECEDE7] bg-white px-4 pb-6 pt-4 shadow-[0_18px_35px_rgba(25,28,16,0.08)] sm:px-6 lg:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              {navLinks.map((link) => (
                <div key={link.name} className="dropdown-container">
                  {link.hasDropdown ? (
                    <>
                      <button
                        type="button"
                        onClick={() => toggleDropdown(link.dropdownType)}
                        aria-expanded={openDropdown === link.dropdownType}
                        className="flex w-full items-center justify-between rounded-xl px-3 py-3.5 text-left text-xs font-semibold uppercase tracking-[0.12em] text-[#30312B] transition-colors hover:bg-[#F7F8F3] hover:text-[#4D5324]"
                      >
                        {link.name}
                        <ChevronDown
                          size={16}
                          className={`transition-transform ${openDropdown === link.dropdownType ? 'rotate-180' : ''
                            }`}
                        />
                      </button>
                      {openDropdown === link.dropdownType && (
                        <div className="mb-2 ml-3 flex flex-col gap-1 border-l-2 border-[#DDE2CF] py-1 pl-3">
                          {link.items.map((item) => (
                            <Link
                              key={item.name}
                              to={item.path}
                              onClick={() => {
                                setIsMobileMenuOpen(false)
                                setOpenDropdown(null)
                              }}
                              className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${isActive(item.path)
                                ? 'bg-[#F2F4EA] text-[#4D5324]'
                                : 'text-[#55574E] hover:bg-[#F7F8F3] hover:text-[#4D5324]'
                                }`}
                            >
                              {item.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <Link
                      to={link.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`block rounded-xl px-3 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors hover:bg-[#F7F8F3] hover:text-[#4D5324] ${isActive(link.path) ? 'bg-[#F2F4EA] text-[#4D5324]' : 'text-[#30312B]'
                        }`}
                    >
                      {link.name}
                    </Link>
                  )}
                </div>
              ))}

              <div className="my-3 border-t border-[#ECEDE7]" />

              {!isLoggedIn ? (
                <div className="flex flex-col gap-3">
                  <Link
                    to="/try-now"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#4D5324] px-5 text-xs font-semibold uppercase tracking-[0.12em] text-white shadow-sm transition-colors hover:bg-[#3D431C]"
                  >
                    Contact Us <ArrowRight size={15} />
                  </Link>
                  <Link
                    to="/login"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex min-h-12 items-center justify-center rounded-xl border border-[#DCDDD3] px-5 text-xs font-semibold uppercase tracking-[0.12em] text-[#30312B] transition-colors hover:border-[#4D5324] hover:bg-[#F7F8F3] hover:text-[#4D5324]"
                  >
                    Login
                  </Link>
                </div>
              ) : (
                <div className="pt-1">{renderProfileMenu(true)}</div>
              )}
            </div>
          </div>
        )
      }
    </nav >
  )
}

export default Navbar
