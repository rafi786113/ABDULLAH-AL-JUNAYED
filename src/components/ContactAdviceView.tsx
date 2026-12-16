/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  MessageSquare,
  Mail,
  User,
  Send,
  CheckCircle2,
  ExternalLink,
  Heart,
  Copy,
  Check,
} from 'lucide-react';
import { ExplanationLanguage } from '../types/grammar';
import { DynamicIdeaIcon } from './DynamicIdeaIcon';
import { copyTextToClipboard } from '../utils/clipboard';

interface ContactAdviceViewProps {
  language: ExplanationLanguage;
}

export const ContactAdviceView: React.FC<ContactAdviceViewProps> = ({ language }) => {
  const isEn = language === 'en';
  const isAr = language === 'ar';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState<'general' | 'quran_hadith' | 'grammar' | 'ui'>('general');
  const [adviceText, setAdviceText] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const RECIPIENT_EMAIL = 'rafi786113@gmail.com';

  const buildMailtoUrl = () => {
    const subject = encodeURIComponent(`[Noor App Advice] from ${name.trim()} (${category})`);
    const body = encodeURIComponent(
      `Name: ${name.trim()}\nEmail: ${email.trim() || 'Not provided'}\nCategory: ${category}\n\nAdvice & Feedback:\n${adviceText.trim()}\n\nSent from Noor App (${RECIPIENT_EMAIL})`
    );
    return `mailto:${RECIPIENT_EMAIL}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !adviceText.trim()) return;

    const mailtoUrl = buildMailtoUrl();
    setSubmitted(true);

    // Trigger mailto via temporary anchor so iframe/WebView sandboxes never crash navigation
    try {
      const a = document.createElement('a');
      a.href = mailtoUrl;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.style.display = 'none';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } catch {
      // Fallback copy button & explicit email link remain available in submitted view
    }
  };

  const handleCopyAdvice = () => {
    const text = `To: ${RECIPIENT_EMAIL}\nName: ${name}\nEmail: ${email}\nCategory: ${category}\nAdvice:\n${adviceText}`;
    void copyTextToClipboard(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 pb-24 space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex p-3 rounded-2xl bg-[#0F3D34]/10 border border-[#0F3D34]/20 text-[#0F3D34] mb-1">
          <MessageSquare className="w-6 h-6" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#14241F]">
          {isEn ? 'Advices & Contact Us' : isAr ? 'النصائح والملاحظات والتواصل' : 'পরামর্শ ও যোগাযোগ'}
        </h1>
        <p className="text-xs sm:text-sm text-[#5B6862] max-w-lg mx-auto">
          {isEn
            ? 'We deeply appreciate your valuable advice and recommendations to improve Noor. Your message directly reaches our team.'
            : isAr
            ? 'نرحب بنصائحكم واقتراحاتكم الكريمة لتطوير المنصة. تصل رسائلكم مباشرة إلى المشرفين.'
            : 'নূর অ্যাপকে আরও উন্নত ও সমৃদ্ধ করতে আপনার মূল্যবান পরামর্শ ও উপদেশ আমাদের টিমকে সরাসরি জানাতে পারেন।'}
        </p>

        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FAF3E3] border border-[#E6DAC0] text-xs text-[#0F3D34] font-mono font-semibold mt-1">
          <Mail className="w-3.5 h-3.5 text-[#0F3D34]" />
          <span>{RECIPIENT_EMAIL}</span>
        </div>
      </div>

      {submitted ? (
        <div className="p-8 rounded-3xl bg-[#FAF3E3] border border-[#0F3D34]/30 text-center space-y-4 shadow-sm">
          <CheckCircle2 className="w-14 h-14 text-[#0F3D34] mx-auto animate-bounce" />
          <h2 className="text-xl font-bold text-[#14241F]">
            {isEn ? 'JazakAllahu Khairan for your advice!' : isAr ? 'جزاكم الله خيراً على نصائحكم القيمة!' : 'জাযাকাল্লাহু খাইরান! আপনার পরামর্শের জন্য ধন্যবাদ!'}
          </h2>
          <p className="text-xs sm:text-sm text-[#4F5D57] max-w-md mx-auto">
            {isEn
              ? `Your email client has been prepared to deliver your message to ${RECIPIENT_EMAIL}. If your mail client did not open automatically, use Open Email App or copy your message below.`
              : isAr
              ? `تم تجهيز رسالتك لإرسالها مباشرة إلى ${RECIPIENT_EMAIL}. يمكنك فتح تطبيق البريد أو نسخ محتوى النصيحة أدناه.`
              : `আপনার ইমেইল ক্লায়েন্টে বার্তাটি পাঠানো হয়েছে (${RECIPIENT_EMAIL})। যদি ইমেইল স্বয়ংক্রিয়ভাবে চালু না হয়, নিচের বাটনে ক্লিক করে ইমেইল অ্যাপ খুলুন বা মেসেজ কপি করুন।`}
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <a
              href={buildMailtoUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FDF3DC] hover:bg-[#F4E3B4] border border-[#DFC075] text-[#8C5D0F] text-xs font-bold transition-all"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>{isEn ? 'Open Email App' : isAr ? 'فتح تطبيق البريد' : 'ইমেইল অ্যাপ খুলুন'}</span>
            </a>

            <button
              type="button"
              onClick={handleCopyAdvice}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FFFDF8] hover:bg-[#F4EBD4] border border-[#E6DAC0] text-[#14241F] text-xs font-semibold transition-all cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 text-[#0F3D34]" /> : <Copy className="w-4 h-4" />}
              <span>
                {copied
                  ? isEn
                    ? 'Copied!'
                    : isAr
                    ? 'تم النسخ!'
                    : 'কপি হয়েছে!'
                  : isEn
                  ? 'Copy Message'
                  : isAr
                  ? 'نسخ الرسالة'
                  : 'মেসেজ কপি করুন'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="px-4 py-2 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white text-xs font-bold transition-all cursor-pointer shadow-sm"
            >
              {isEn ? 'Send Another Advice' : isAr ? 'إرسال نصيحة أخرى' : 'আরেকটি পরামর্শ পাঠান'}
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="p-6 sm:p-8 rounded-3xl bg-[#FAF3E3] border border-[#E6DAC0] shadow-sm space-y-5"
        >
          {/* Name Field */}
          <div>
            <label className="block text-xs font-bold text-[#14241F] mb-1.5">
              <span className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#0F3D34]" />
                <span>{isEn ? 'Your Name' : isAr ? 'الاسم الكريم' : 'আপনার নাম'}</span>
                <span className="text-rose-600">*</span>
              </span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isEn ? 'e.g. Abdullah / Fatimah' : isAr ? 'مثال: عبد الله' : 'উদা: মোঃ আব্দুল্লাহ'}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] text-[#14241F] placeholder-[#8A948E] text-sm focus:outline-none focus:border-[#0F3D34]"
            />
          </div>

          {/* Email Field */}
          <div>
            <label className="block text-xs font-bold text-[#14241F] mb-1.5">
              <span className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#0F3D34]" />
                <span>{isEn ? 'Your Email Address' : isAr ? 'البريد الإلكتروني' : 'আপনার ইমেইল ঠিকানা'}</span>
                <span className="text-[#6B7872] text-[11px] font-normal">
                  ({isEn ? 'Optional, for reply' : isAr ? 'اختياري' : 'ঐচ্ছিক'})
                </span>
              </span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="yourname@gmail.com"
              className="w-full px-4 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] text-[#14241F] placeholder-[#8A948E] text-sm focus:outline-none focus:border-[#0F3D34]"
            />
          </div>

          {/* Advice Category */}
          <div>
            <label className="block text-xs font-bold text-[#14241F] mb-1.5">
              <span className="flex items-center gap-1.5">
                <DynamicIdeaIcon className="w-3.5 h-3.5" />
                <span>{isEn ? 'Advice Category' : isAr ? 'مجال النصيحة' : 'পরামর্শের বিষয়'}</span>
              </span>
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { id: 'general', en: 'General Advice', bn: 'সাধারণ পরামর্শ', ar: 'نصيحة عامة' },
                { id: 'quran_hadith', en: 'Quran / Hadith', bn: 'কুরআন ও হাদিস', ar: 'القرآن والحديث' },
                { id: 'grammar', en: 'Arabic Grammar', bn: 'নাহু ও সরফ', ar: 'النحو والصرف' },
                { id: 'ui', en: 'Design & Feature', bn: 'ডিজাইন ও ফিচার', ar: 'المظهر والميزات' },
              ].map((cat) => (
                <button
                  type="button"
                  key={cat.id}
                  onClick={() => setCategory(cat.id as any)}
                  className={`p-2.5 rounded-xl text-xs font-semibold border text-center transition-all cursor-pointer ${
                    category === cat.id
                      ? 'bg-[#0F3D34] text-white border-[#0F3D34] shadow-xs'
                      : 'bg-[#FFFDF8] text-[#5B6862] border-[#E6DAC0] hover:border-[#C9B997] hover:text-[#14241F]'
                  }`}
                >
                  {isEn ? cat.en : isAr ? cat.ar : cat.bn}
                </button>
              ))}
            </div>
          </div>

          {/* Advice Textarea */}
          <div>
            <label className="block text-xs font-bold text-[#14241F] mb-1.5">
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-[#0F3D34]" />
                <span>
                  {isEn
                    ? 'What advices or recommendations do you have for us?'
                    : isAr
                    ? 'ما هي نصائحكم وملاحظاتكم القيمة لنا؟'
                    : 'আমাদের জন্য আপনার কী কী উপদেশ বা পরামর্শ রয়েছে?'}
                </span>
                <span className="text-rose-600">*</span>
              </span>
            </label>
            <textarea
              required
              rows={5}
              value={adviceText}
              onChange={(e) => setAdviceText(e.target.value)}
              placeholder={
                isEn
                  ? 'Write your suggestions, corrections, or ideas here...'
                  : isAr
                  ? 'اكتب اقتراحاتك، أو تصويباتك، أو أفكارك التطويرية هنا...'
                  : 'এখানে আপনার মূল্যবান উপদেশ, পরামর্শ বা সংশোধনী লিখুন...'
              }
              className="w-full px-4 py-3 rounded-xl bg-[#FFFDF8] border border-[#E6DAC0] text-[#14241F] placeholder-[#8A948E] text-sm focus:outline-none focus:border-[#0F3D34]"
            />
          </div>

          {/* Submit Button */}
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-[11px] text-[#5B6862] flex items-center gap-1">
              <Heart className="w-3 h-3 text-rose-600 fill-rose-600" />
              <span>
                {isEn ? 'Delivered directly to rafi786113@gmail.com' : isAr ? 'تصل مباشرة إلى rafi786113@gmail.com' : 'সরাসরি rafi786113@gmail.com এ পৌঁছাবে'}
              </span>
            </span>

            <button
              type="submit"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#0F3D34] hover:bg-[#165347] text-white text-sm font-bold shadow-sm transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{isEn ? 'Submit Advice' : isAr ? 'إرسال النصيحة' : 'পরামর্শ জমা দিন'}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
};
