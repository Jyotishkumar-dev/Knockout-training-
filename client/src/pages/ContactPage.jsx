import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle2 } from 'lucide-react';
import Button from '../components/Button';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: 'Membership Inquiry',
    message: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (formData.name && formData.email) {
      setSubmitted(true);
    }
  };

  return (
    <div className="w-full flex flex-col">
      {/* Header Banner */}
      <section className="relative w-full overflow-hidden bg-surface-container-lowest py-space-2xl md:py-24 text-center">
        <div className="max-w-3xl mx-auto px-margin-mobile md:px-margin">
          <div className="inline-flex items-center gap-space-xs px-space-sm py-1 rounded bg-surface-container-high mb-space-md border border-surface-container-highest">
            <span className="w-2 h-2 rounded-full bg-primary-container animate-pulse"></span>
            <span className="font-heading text-xs uppercase tracking-widest text-on-surface-variant">
              GET IN TOUCH &bull; VISIT THE FACILITY
            </span>
          </div>

          <h1 className="font-heading text-3xl sm:text-5xl md:text-6xl uppercase tracking-tight text-on-surface font-bold">
            CONTACT THE <span className="text-primary-container">ARENA.</span>
          </h1>
          <p className="font-sans text-sm sm:text-base text-on-surface-variant mt-2 max-w-xl mx-auto">
            Have questions about memberships, combat programs, or personal training? Step forward and speak with our conditioning staff.
          </p>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="w-full bg-background py-space-3xl">
        <div className="w-full max-w-[1440px] mx-auto px-margin-mobile md:px-margin">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-2xl">
            {/* Contact Details & Hours */}
            <div className="lg:col-span-5 flex flex-col gap-space-lg">
              <div>
                <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-semibold">
                  Facility Coordinates
                </span>
                <h2 className="font-heading text-3xl uppercase font-bold text-on-surface mt-1">
                  MAIN HEADQUARTERS
                </h2>
                <p className="font-sans text-sm text-on-surface-variant mt-2">
                  Stop by our front desk for an unguided look at the rings, iron bays, and contrast recovery suites.
                </p>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-4 p-4 rounded-xl bg-surface-container-low border border-surface-container-high">
                  <div className="p-3 rounded bg-surface-container text-primary-container shrink-0">
                    <MapPin className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-heading text-base uppercase text-on-surface font-semibold">
                      Arena Address
                    </h3>
                    <p className="font-sans text-xs text-on-surface-variant mt-1 leading-relaxed">
                      Near SAGE University, Indore, Madhya Pradesh
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-xl bg-surface-container-low border border-surface-container-high">
                  <div className="p-3 rounded bg-surface-container text-primary-container shrink-0">
                    <Phone className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-heading text-base uppercase text-on-surface font-semibold">
                      Telephone
                    </h3>
                    <p className="font-sans text-xs text-on-surface-variant mt-1">
                      +91 98765 43210 / +91 80 2345 6789
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 sm:gap-4 p-4 rounded-xl bg-surface-container-low border border-surface-container-high">
                  <div className="p-2.5 sm:p-3 rounded bg-surface-container text-primary-container shrink-0">
                    <Mail className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-heading text-base uppercase text-on-surface font-semibold">
                      Electronic Mail
                    </h3>
                    <p className="font-sans text-xs text-primary-container mt-1 font-medium break-all sm:break-normal">
                      contact@knockouttraining.com
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 sm:gap-4 p-4 rounded-xl bg-surface-container-low border border-surface-container-high">
                  <div className="p-2.5 sm:p-3 rounded bg-surface-container text-primary-container shrink-0">
                    <Clock className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                  <div className="w-full min-w-0">
                    <h3 className="font-heading text-base uppercase text-on-surface font-semibold">
                      Hours of Operation
                    </h3>
                    <div className="mt-2 space-y-1 text-xs text-on-surface-variant font-sans">
                      <div className="flex justify-between gap-2">
                        <span>Monday - Saturday:</span>
                        <span className="text-on-surface font-semibold shrink-0">05:00 - 23:00</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span>Sunday:</span>
                        <span className="text-on-surface font-semibold shrink-0">06:00 - 21:00</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Interactive Contact Form */}
            <div className="lg:col-span-7 bg-surface-container-low p-5 sm:p-space-xl rounded-2xl border border-surface-container-high shadow-2xl">
              <span className="font-heading text-xs uppercase tracking-widest text-primary-container font-semibold">
                Direct Dispatch
              </span>
              <h2 className="font-heading text-3xl uppercase font-bold text-on-surface mt-1 mb-2">
                SEND A MESSAGE
              </h2>
              <p className="font-sans text-xs text-on-surface-variant mb-6">
                Fill out the form below. Our athletics director responds within 24 hours.
              </p>

              {submitted ? (
                <div className="p-8 rounded-xl bg-surface-container border border-primary-container/40 text-center space-y-4">
                  <CheckCircle2 className="w-12 h-12 text-primary-container mx-auto" />
                  <h3 className="font-heading text-2xl uppercase text-white font-bold">
                    TRANSMISSION RECEIVED
                  </h3>
                  <p className="font-sans text-xs text-on-surface-variant max-w-sm mx-auto">
                    Thank you, {formData.name}. Our arena coordinator will contact you shortly at {formData.email}.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSubmitted(false);
                      setFormData({
                        name: '',
                        email: '',
                        phone: '',
                        subject: 'Membership Inquiry',
                        message: '',
                      });
                    }}
                  >
                    Send Another Transmission
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-heading text-xs uppercase tracking-wider text-on-surface mb-1">
                        Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        placeholder="John Doe"
                        className="w-full h-12 px-4 rounded bg-surface-container border border-surface-container-high text-on-surface text-sm focus:outline-none focus:border-primary-container font-sans"
                      />
                    </div>
                    <div>
                      <label className="block font-heading text-xs uppercase tracking-wider text-on-surface mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="john@example.com"
                        className="w-full h-12 px-4 rounded bg-surface-container border border-surface-container-high text-on-surface text-sm focus:outline-none focus:border-primary-container font-sans"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block font-heading text-xs uppercase tracking-wider text-on-surface mb-1">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        placeholder="+91 98765 43210"
                        className="w-full h-12 px-4 rounded bg-surface-container border border-surface-container-high text-on-surface text-sm focus:outline-none focus:border-primary-container font-sans"
                      />
                    </div>
                    <div>
                      <label className="block font-heading text-xs uppercase tracking-wider text-on-surface mb-1">
                        Subject
                      </label>
                      <select
                        value={formData.subject}
                        onChange={(e) =>
                          setFormData({ ...formData, subject: e.target.value })
                        }
                        className="w-full h-12 px-4 rounded bg-surface-container border border-surface-container-high text-on-surface text-sm focus:outline-none focus:border-primary-container font-sans"
                      >
                        <option value="Membership Inquiry">Membership Inquiry</option>
                        <option value="Arena Walkthrough Tour">Arena Walkthrough Tour</option>
                        <option value="1-on-1 Personal Coaching">1-on-1 Personal Coaching</option>
                        <option value="Corporate / Team Bookings">Corporate / Team Bookings</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-heading text-xs uppercase tracking-wider text-on-surface mb-1">
                      Message *
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      placeholder="Tell us about your fitness targets or any questions..."
                      className="w-full p-4 rounded bg-surface-container border border-surface-container-high text-on-surface text-sm focus:outline-none focus:border-primary-container font-sans"
                    ></textarea>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full flex items-center justify-center gap-2"
                  >
                    <Send className="w-5 h-5" />
                    <span>Dispatch Transmission</span>
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
