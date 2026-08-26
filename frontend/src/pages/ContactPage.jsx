import React, { useState } from 'react'
import AnimatedSection from '../components/UI/AnimatedSection'

// Industry and Sub-Industry data
const industries = {
  'Automotive & Mobility': [
    'Auto Parts & Components', 'Automotive Retail', 'Autonomous Vehicles',
    'Electric Vehicles', 'Mobility Services', 'Vehicle Manufacturing'
  ],
  'Construction & Infrastructure': [
    'Building Materials', 'Commercial Construction', 'Contech',
    'Infrastructure', 'Residential Construction'
  ],
  'Consumer Goods & CPG': [
    'Apparel & Footwear', 'Consumer Electronics', 'Household Products',
    'Personal Care & Beauty'
  ],
  'Education': [
    'Edtech', 'Higher Education', 'K-12 Education', 'Vocational & Skills Training'
  ],
  'Energy & Utilities': [
    'Energy Storage & Cleantech', 'Nuclear Energy', 'Oil & Gas',
    'Renewable Energy', 'Utilities'
  ],
  'Financial Services': [
    'Asset & Wealth Management', 'Banking', 'Capital Markets',
    'Fintech', 'Insurance', 'Payments Infrastructure'
  ],
  'Food, Beverage & Agriculture': [
    'Agriculture-Agtech', 'Beverage', 'Food Processing-CPG Food',
    'Foodtech', 'Livestock & Animal Husbandry', 'Restaurants-Food Service'
  ],
  'Government & Public Sector': [
    'Civic Tech-Govtech', 'Defense & Military', 'Public Administration',
    'Public Safety Tech'
  ],
  'Healthcare & Life Sciences': [
    'Biotechnology', 'Digital Health-Healthtech', 'Health Insurance-Payers',
    'Healthcare IT & Services', 'Healthcare Providers', 'Medical Devices',
    'Pharmaceuticals'
  ],
  'Manufacturing & Industrials': [
    'Aerospace & Defense', 'Chemicals & Materials', 'Electronics Manufacturing',
    'Industrial IoT-Industry 4.0', 'Industrial Machinery & Equipment',
    'Metals & Mining', 'Textiles Manufacturing'
  ],
  'Media, Entertainment & Gaming': [
    'Adtech-Marketing Tech', 'Film & Television', 'Gaming',
    'Music Industry', 'Publishing', 'Streaming Services'
  ],
  'Nonprofit & Social Sector': [
    'Charitable Organizations', 'Foundations', 'NGOs-International Development',
    'Social Enterprises'
  ],
  'Professional & Business Services': [
    'Accounting & Tax', 'Consulting', 'HR Tech',
    'Legal Services-Legaltech', 'Marketing & Advertising Agencies'
  ],
  'Real Estate': [
    'Commercial', 'Proptech', 'REITs', 'Residential'
  ],
  'Retail & E-Commerce': [
    'E-Commerce', 'Fashion & Apparel Retail', 'Retail Tech', 'Traditional Retail'
  ],
  'Technology & IT': [
    'AI & Machine Learning', 'Cloud Computing', 'Cybersecurity',
    'Hardware', 'IT Services & Consulting', 'Internet & Digital Platforms', 'Software'
  ],
  'Telecommunications': [
    '5G-Network Infrastructure', 'Broadband-ISPs', 'Satellite Communications',
    'Telecom Equipment', 'Wireless Carriers'
  ],
  'Transportation & Logistics': [
    'Aviation', 'Freight & Logistics', 'Maritime & Shipping',
    'Rail Transportation', 'Supply Chain Tech'
  ],
  'Travel & Hospitality': [
    'Cruise Lines', 'Hotels & Accommodations', 'Tourism & Attractions', 'Traveltech'
  ]
};

const serviceTypes = ['Private Equity', 'Strategy & Consulting', 'M&A'];

const ContactPage = () => {
  const [activeTab, setActiveTab] = useState('retail');
  
  // Retail form state
  const [retailForm, setRetailForm] = useState({
    name: '', email: '', phone: '', message: ''
  });

  // Corporate form state
  const [corporateForm, setCorporateForm] = useState({
    companyName: '',
    officialMail: '',
    officialNumber: '',
    ceoName: '',
    duns: '',
    tan: '',
    cin: '',
    industry: '',
    subIndustry: '',
    serviceType: ''
  });

  const handleRetailSubmit = (e) => {
    e.preventDefault();
    console.log('Retail form submitted:', retailForm);
    alert('Thank you for your inquiry! We will contact you soon.');
    setRetailForm({ name: '', email: '', phone: '', message: '' });
  };

  const handleCorporateSubmit = (e) => {
    e.preventDefault();
    console.log('Corporate form submitted:', corporateForm);
    alert('Thank you for your inquiry! We will contact you soon.');
    setCorporateForm({
      companyName: '', officialMail: '', officialNumber: '', ceoName: '',
      duns: '', tan: '', cin: '', industry: '', subIndustry: '', serviceType: ''
    });
  };

  const handleRetailChange = (e) => {
    setRetailForm({ ...retailForm, [e.target.name]: e.target.value });
  };

  const handleCorporateChange = (e) => {
    const { name, value } = e.target;
    setCorporateForm(prev => {
      const updated = { ...prev, [name]: value };
      // Reset subIndustry when industry changes
      if (name === 'industry') {
        updated.subIndustry = '';
      }
      return updated;
    });
  };

  return (
    <div className="pt-[80px]">
      <section className="section-pad bg-primary-dark text-white">
        <div className="container-custom text-center">
          <AnimatedSection>
            <div className="inline-flex px-4 py-1.5 rounded-full bg-primary-light text-primary-dark text-[0.75rem] font-bold uppercase tracking-wide mb-6">
              Get in Touch
            </div>
            <h1 className="text-[3.5rem] font-extrabold mb-6">Start Your Financial Journey</h1>
            <p className="text-xl text-gray-300 max-w-3xl mx-auto">
              Ready to secure your financial future? Let's discuss how we can help you achieve your goals.
            </p>
          </AnimatedSection>
        </div>
      </section>

      <section className="section-pad bg-white">
        <div className="container-custom">
          {/* Toggle */}
          <div className="flex justify-center mb-12">
            <div className="bg-gray-100 rounded-full p-1.5 flex gap-2">
              <button
                onClick={() => setActiveTab('retail')}
                className={`px-8 py-3 rounded-full font-semibold text-sm transition-all ${
                  activeTab === 'retail'
                    ? 'bg-primary-dark text-white shadow-lg'
                    : 'text-gray-600 hover:text-primary-dark'
                }`}
              >
                Retail
              </button>
              <button
                onClick={() => setActiveTab('corporate')}
                className={`px-8 py-3 rounded-full font-semibold text-sm transition-all ${
                  activeTab === 'corporate'
                    ? 'bg-primary-dark text-white shadow-lg'
                    : 'text-gray-600 hover:text-primary-dark'
                }`}
              >
                Corporate
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            <AnimatedSection animation="fade-right">
              <div>
                <h2 className="text-3xl font-extrabold text-primary-dark mb-6">Contact Information</h2>
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-primary-dark mb-2">Email</h3>
                    <p className="text-text-muted">planpotentia@gmail.com</p>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-primary-dark mb-2">Phone</h3>
                    <p className="text-text-muted">+91 88550 47265</p>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-primary-dark mb-2">Location</h3>
                    <p className="text-text-muted">India | Serving Global Clients</p>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-primary-dark mb-2">Office Hours</h3>
                    <p className="text-text-muted">Monday - Friday: 10:00 AM - 7:00 PM IST</p>
                    <p className="text-text-muted">Saturday: By Appointment Only</p>
                  </div>
                </div>
              </div>
            </AnimatedSection>

            <AnimatedSection animation="fade-left">
              <div className="bg-gray-50 p-8 rounded-2xl">
                <h2 className="text-2xl font-extrabold text-primary-dark mb-6">
                  {activeTab === 'retail' ? 'Send us a Message' : 'Corporate Inquiry'}
                </h2>

                {/* ============ RETAIL FORM ============ */}
                {activeTab === 'retail' && (
                  <form onSubmit={handleRetailSubmit} className="space-y-4">
                    <div>
                      <input
                        type="text"
                        name="name"
                        placeholder="Full Name"
                        value={retailForm.name}
                        onChange={handleRetailChange}
                        required
                        className="w-full p-4 border border-gray-200 rounded-lg focus:border-primary-light focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <input
                        type="email"
                        name="email"
                        placeholder="Email Address"
                        value={retailForm.email}
                        onChange={handleRetailChange}
                        required
                        className="w-full p-4 border border-gray-200 rounded-lg focus:border-primary-light focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <input
                        type="tel"
                        name="phone"
                        placeholder="Phone Number"
                        value={retailForm.phone}
                        onChange={handleRetailChange}
                        className="w-full p-4 border border-gray-200 rounded-lg focus:border-primary-light focus:outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <textarea
                        name="message"
                        placeholder="Your Message / Investment Goals"
                        value={retailForm.message}
                        onChange={handleRetailChange}
                        required
                        rows="4"
                        className="w-full p-4 border border-gray-200 rounded-lg focus:border-primary-light focus:outline-none transition-colors resize-none"
                      ></textarea>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-4 bg-primary-dark text-white rounded-lg font-semibold hover:bg-black transition-colors cursor-pointer"
                    >
                      Send Message ↗
                    </button>
                  </form>
                )}

                {/* ============ CORPORATE FORM ============ */}
                {activeTab === 'corporate' && (
                  <form onSubmit={handleCorporateSubmit} className="space-y-4">
                    {/* 1. Name of Company */}
                    <div>
                      <input
                        type="text"
                        name="companyName"
                        placeholder="Name of Company *"
                        value={corporateForm.companyName}
                        onChange={handleCorporateChange}
                        required
                        className="w-full p-4 border border-gray-200 rounded-lg focus:border-primary-light focus:outline-none transition-colors"
                      />
                    </div>
                    {/* 2. Official Mail Id */}
                    <div>
                      <input
                        type="email"
                        name="officialMail"
                        placeholder="Official Mail Id *"
                        value={corporateForm.officialMail}
                        onChange={handleCorporateChange}
                        required
                        className="w-full p-4 border border-gray-200 rounded-lg focus:border-primary-light focus:outline-none transition-colors"
                      />
                    </div>
                    {/* 3. Official Number */}
                    <div>
                      <input
                        type="tel"
                        name="officialNumber"
                        placeholder="Official Number *"
                        value={corporateForm.officialNumber}
                        onChange={handleCorporateChange}
                        required
                        className="w-full p-4 border border-gray-200 rounded-lg focus:border-primary-light focus:outline-none transition-colors"
                      />
                    </div>
                    {/* 4. Name of CEO */}
                    <div>
                      <input
                        type="text"
                        name="ceoName"
                        placeholder="Name of CEO *"
                        value={corporateForm.ceoName}
                        onChange={handleCorporateChange}
                        required
                        className="w-full p-4 border border-gray-200 rounded-lg focus:border-primary-light focus:outline-none transition-colors"
                      />
                    </div>
                    {/* 5. DUNS (If Applicable) */}
                    <div>
                      <input
                        type="text"
                        name="duns"
                        placeholder="DUNS (If Applicable)"
                        value={corporateForm.duns}
                        onChange={handleCorporateChange}
                        className="w-full p-4 border border-gray-200 rounded-lg focus:border-primary-light focus:outline-none transition-colors"
                      />
                    </div>
                    {/* 6. TAN (If Applicable) */}
                    <div>
                      <input
                        type="text"
                        name="tan"
                        placeholder="TAN (If Applicable)"
                        value={corporateForm.tan}
                        onChange={handleCorporateChange}
                        className="w-full p-4 border border-gray-200 rounded-lg focus:border-primary-light focus:outline-none transition-colors"
                      />
                    </div>
                    {/* 8. Company Identification Number (CIN) - optional alternative to DUNS */}
                    <div>
                      <input
                        type="text"
                        name="cin"
                        placeholder="Company Identification Number (CIN) (If Applicable)"
                        value={corporateForm.cin}
                        onChange={handleCorporateChange}
                        className="w-full p-4 border border-gray-200 rounded-lg focus:border-primary-light focus:outline-none transition-colors"
                      />
                    </div>
                    <p className="text-xs text-gray-400 -mt-2">
                      * Either DUNS or CIN is required
                    </p>
                    {/* 10. Industry Dropdown */}
                    <div>
                      <select
                        name="industry"
                        value={corporateForm.industry}
                        onChange={handleCorporateChange}
                        required
                        className="w-full p-4 border border-gray-200 rounded-lg focus:border-primary-light focus:outline-none transition-colors bg-white"
                      >
                        <option value="">Select Industry *</option>
                        {Object.keys(industries).map(ind => (
                          <option key={ind} value={ind}>{ind}</option>
                        ))}
                      </select>
                    </div>
                    {/* 10. Sub-Industry Dropdown (changes based on Industry) */}
                    <div>
                      <select
                        name="subIndustry"
                        value={corporateForm.subIndustry}
                        onChange={handleCorporateChange}
                        required
                        disabled={!corporateForm.industry}
                        className="w-full p-4 border border-gray-200 rounded-lg focus:border-primary-light focus:outline-none transition-colors bg-white disabled:bg-gray-100 disabled:text-gray-400"
                      >
                        <option value="">
                          {corporateForm.industry ? 'Select Sub-Industry *' : 'Select Industry First *'}
                        </option>
                        {corporateForm.industry && industries[corporateForm.industry]?.map(sub => (
                          <option key={sub} value={sub}>{sub}</option>
                        ))}
                      </select>
                    </div>
                    {/* 11. Type of Service */}
                    <div>
                      <select
                        name="serviceType"
                        value={corporateForm.serviceType}
                        onChange={handleCorporateChange}
                        required
                        className="w-full p-4 border border-gray-200 rounded-lg focus:border-primary-light focus:outline-none transition-colors bg-white"
                      >
                        <option value="">Type of Service *</option>
                        {serviceTypes.map(service => (
                          <option key={service} value={service}>{service}</option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="submit"
                      className="w-full py-4 bg-primary-dark text-white rounded-lg font-semibold hover:bg-black transition-colors cursor-pointer"
                    >
                      Submit Corporate Inquiry ↗
                    </button>
                  </form>
                )}
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>
    </div>
  )
}

export default ContactPage