import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { User, Mail, Phone, Calendar, Loader2, CheckCircle2, ShieldCheck } from 'lucide-react'
import { submitLead } from '../services/api'

const ClientOnboarding = () => {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    preferredContactTime: '',
  })

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      preferredContactTime: '',
    })
  }

  const validate = () => {
    if (!formData.name || !formData.name.trim()) {
      toast.error('Please enter the client\'s full name')
      return false
    }
    if (!formData.email || !/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(formData.email)) {
      toast.error('Please enter a valid email address')
      return false
    }
    if (!formData.phone || !/^[0-9]{10}$/.test(formData.phone)) {
      toast.error('Please enter a valid 10-digit phone number')
      return false
    }
    return true
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    try {
      const response = await submitLead({
        name: formData.name.trim(),
        email: formData.email.toLowerCase(),
        phone: formData.phone,
        preferredContactTime: formData.preferredContactTime || null,
      })

      if (response.success) {
        toast.success('Lead added successfully! The client will receive an approval email.')
        resetForm()
        navigate('/dashboard')
      }
    } catch (error) {
      console.error('Error submitting lead:', error)
      if (error.response?.data?.alreadySubmitted) {
        toast.error('A lead with this email or phone already exists.')
      } else if (error.response?.data?.message) {
        toast.error(error.response.data.message)
      } else {
        toast.error('Failed to add lead. Please try again.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="pt-[80px] min-h-screen w-full bg-[#F6F6F2]">
      {/* Header - Dark background */}
      <header className="bg-[#191919] text-white text-center py-20 px-6 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(77,83,36,0.15),transparent_50%)]" />
        <div className="max-w-4xl mx-auto relative z-10">
          <span className="inline-block px-3 py-1 bg-[#4D5324] text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded mb-4">
            Add Lead
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.2] mb-6">
            Add New Client Lead
          </h1>
          <p className="font-sans text-[#AAA] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Enter the client's contact details. They will receive a registration link after approval.
          </p>
        </div>
      </header>

      {/* Form Section */}
      <section className="max-w-2xl mx-auto px-6 py-20">
        <div className="bg-white rounded-2xl border border-neutral-200 p-8 sm:p-12 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-[#4D5324]" />

          <div className="flex flex-wrap justify-center gap-3 mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#4D5324]/10 text-[#4D5324] rounded-md text-[10px] font-semibold uppercase tracking-wider">
              🔒 256-bit SSL Encrypted
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#4D5324]/10 text-[#4D5324] rounded-md text-[10px] font-semibold uppercase tracking-wider">
              🛡️ Data Protection Active
            </span>
          </div>

          <div className="bg-[#4D5324]/5 border border-[#4D5324]/15 rounded-xl p-4 mb-6">
            <p className="text-xs sm:text-sm text-neutral-600 flex items-center gap-2">
              <ShieldCheck size={16} className="text-[#4D5324] shrink-0" />
              <span>This is a lightweight lead form. The client will complete their full financial profile after registration.</span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider">
                Full Name Identity *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-neutral-400">
                  <User size={16} />
                </span>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  disabled={submitting}
                  placeholder="Enter client's full name"
                  className="w-full pl-11 pr-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl font-sans text-sm focus:outline-none focus:border-[#4D5324] focus:bg-white transition-all duration-200"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider">
                Secure Email Route *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-neutral-400">
                  <Mail size={16} />
                </span>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  disabled={submitting}
                  placeholder="client@email.com"
                  className="w-full pl-11 pr-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl font-sans text-sm focus:outline-none focus:border-[#4D5324] focus:bg-white transition-all duration-200"
                />
              </div>
              <p className="text-[10px] text-neutral-400 mt-1">
                The client will use this email to register after approval
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider">
                Active Telephone Number *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-neutral-400">
                  <Phone size={16} />
                </span>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                  maxLength="10"
                  disabled={submitting}
                  placeholder="9876543210"
                  className="w-full pl-11 pr-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl font-sans text-sm focus:outline-none focus:border-[#4D5324] focus:bg-white transition-all duration-200"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider">
                Preferred Contact Target Window
                <span className="text-neutral-400 text-[10px] ml-1">(Optional)</span>
              </label>
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-neutral-400">
                  <Calendar size={16} />
                </span>
                <input
                  type="text"
                  name="preferredContactTime"
                  value={formData.preferredContactTime}
                  onChange={handleChange}
                  disabled={submitting}
                  placeholder="e.g., Weekday evenings, Weekend mornings"
                  className="w-full pl-11 pr-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl font-sans text-sm focus:outline-none focus:border-[#4D5324] focus:bg-white transition-all duration-200"
                />
              </div>
            </div>

            <div className="pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-[#4D5324] text-white rounded-xl font-bold tracking-widest text-xs uppercase flex items-center justify-center gap-2 transition-all hover:bg-opacity-90 shadow-md disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Adding...
                  </>
                ) : (
                  'Add Lead →'
                )}
              </button>
              <button
                type="button"
                onClick={resetForm}
                disabled={submitting}
                className="w-full py-4 bg-[#F6F6F2] hover:bg-neutral-200 text-neutral-600 rounded-xl font-bold tracking-widest text-xs uppercase transition-colors cursor-pointer text-center disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Clear Fields
              </button>
            </div>

            <div className="text-center border-t border-neutral-100 pt-4">
              <p className="text-[10px] text-neutral-400">
                Lead will be created with status: <span className="font-medium text-[#4D5324]">Pending</span>
              </p>
              <p className="text-[10px] text-neutral-400 mt-1">
                After approval, the client can register and complete their profile
              </p>
            </div>
          </form>
        </div>

        <p className="text-[10px] text-center text-neutral-400 mt-8 leading-relaxed uppercase tracking-wider">
          All connection packets are logged for absolute audit integrity. <br />
          Protected under 256-bit SSL protocols.
        </p>
      </section>
    </div>
  )
}

export default ClientOnboarding