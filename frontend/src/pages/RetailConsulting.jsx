import React, { useState } from 'react'
import { Mail, Phone, Loader2, CheckCircle2, User, MessageSquare, Briefcase } from 'lucide-react'
import { submitLead } from '../services/api'
import { toast } from 'react-hot-toast'

const RetailConsulting = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    investmentGoal: '',
    message: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    try {
      const response = await submitLead({
        name: formData.name.trim(),
        email: formData.email.toLowerCase(),
        phone: formData.phone,
        preferredContactTime: 'Weekday mornings, 9 AM - 12 PM IST',
      })

      if (response.success) {
        setSubmitted(true)
        toast.success('Your request has been submitted successfully!')
        setFormData({ name: '', email: '', phone: '', investmentGoal: '', message: '' })
      }
    } catch (error) {
      console.error('Error submitting form:', error)
      toast.error(error.response?.data?.message || 'Failed to submit. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  return (
    <div className="pt-[80px] min-h-screen w-full">
      {/* Header - Dark background */}
      <header className="bg-[#191919] text-white text-center py-20 px-6 relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(77,83,36,0.15),transparent_50%)]" />
        <div className="max-w-4xl mx-auto relative z-10">
          <span className="inline-block px-3 py-1 bg-[#4D5324] text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded mb-4">
            Retail Division
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.2] mb-6">
            Request Consulting
          </h1>
          <p className="font-sans text-[#AAA] text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Schedule a consultation with our expert advisors to discuss your wealth management needs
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

          {submitted ? (
            <div className="text-center py-10">
              <div className="w-16 h-16 bg-[#4D5324]/15 text-[#4D5324] rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={36} />
              </div>
              <h3 className="font-serif text-2xl sm:text-3xl text-[#191919] mb-4">Request Received</h3>
              <p className="font-sans text-xs sm:text-sm text-neutral-500 max-w-md mx-auto leading-relaxed mb-8">
                Your request has been securely dispatched. A private advisory coordinator will review your parameters and connect with you within 24 working hours.
              </p>
              <div className="p-4 bg-[#F6F6F2] rounded-xl border border-neutral-200 inline-block font-mono text-[11px] text-neutral-600">
                DISPATCH_STATUS: SECURE_QUEUE_OK
              </div>
            </div>
          ) : (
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
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    disabled={isSubmitting}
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
                    placeholder="name@company.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    disabled={isSubmitting}
                    className="w-full pl-11 pr-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl font-sans text-sm focus:outline-none focus:border-[#4D5324] focus:bg-white transition-all duration-200"
                  />
                </div>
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
                    placeholder="+91 00000 00000"
                    value={formData.phone}
                    onChange={handleChange}
                    required
                    disabled={isSubmitting}
                    className="w-full pl-11 pr-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl font-sans text-sm focus:outline-none focus:border-[#4D5324] focus:bg-white transition-all duration-200"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider">
                  Investment Goal *
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-3.5 text-neutral-400">
                    <Briefcase size={16} />
                  </span>
                  <select
                    name="investmentGoal"
                    value={formData.investmentGoal}
                    onChange={handleChange}
                    required
                    disabled={isSubmitting}
                    className="w-full pl-11 pr-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl font-sans text-sm focus:outline-none focus:border-[#4D5324] focus:bg-white transition-all duration-200 appearance-none cursor-pointer"
                  >
                    <option value="">Select Your Investment Goal</option>
                    <option value="retirement">Retirement Planning</option>
                    <option value="wealth">Wealth Accumulation</option>
                    <option value="education">Education Funding</option>
                    <option value="real-estate">Real Estate Investment</option>
                    <option value="business">Business Investment</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-bold text-neutral-600 uppercase tracking-wider">
                  Additional Message
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-3.5 text-neutral-400">
                    <MessageSquare size={16} />
                  </span>
                  <textarea
                    name="message"
                    placeholder="Tell us more about your financial goals..."
                    value={formData.message}
                    onChange={handleChange}
                    rows="4"
                    disabled={isSubmitting}
                    className="w-full pl-11 pr-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl font-sans text-sm focus:outline-none focus:border-[#4D5324] focus:bg-white transition-all duration-200 resize-none"
                  />
                </div>
              </div>

              <div className="pt-6">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-4 bg-[#4D5324] text-white rounded-xl font-bold tracking-widest text-xs uppercase flex items-center justify-center gap-2 transition-all hover:bg-opacity-90 shadow-md cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Dispatching over SSL...
                    </>
                  ) : (
                    'Request Consultation →'
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
        
        <p className="text-[10px] text-center text-neutral-400 mt-8 leading-relaxed uppercase tracking-wider">
          All connection packets are logged for absolute audit integrity. <br />
          Protected under 256-bit SSL protocols.
        </p>
      </section>
    </div>
  )
}

export default RetailConsulting